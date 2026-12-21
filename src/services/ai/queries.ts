import { type QueryClient, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type {
	AIChatResponse,
	AIErrorBody,
	AIMessagesResponse,
	AIProposalResponse,
	AIUsage,
} from "../../types";
import { contestCriteriaKeys } from "../contest-criteria/queries";
import { getCurrentContestId } from "../contests/utils";
import { AIService } from "./ai.service";

export const aiKeys = {
	all: ["ai"] as const,
	usage: (contestId: string | undefined) => [...aiKeys.all, "usage", { contestId }] as const,
	messages: (contestId: string | undefined) => [...aiKeys.all, "messages", { contestId }] as const,
};

// Do not retry client errors (400/403/404/429): the chat is rate limited.
const retry = (failureCount: number, error: Error) =>
	!(isAxiosError(error) && error.response && error.response.status < 500) && failureCount < 1;

interface AIQueryOptions {
	/** Pass false to skip the request, e.g. for users who are not owner or super admin */
	enabled?: boolean;
	contestId?: string;
}

export function useAIUsage({ enabled = true, contestId }: AIQueryOptions = {}) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: aiKeys.usage(cid),
		queryFn: () => AIService.getUsage(cid),
		enabled: enabled && !!cid,
		// The quota changes at UTC midnight and when other admins chat, so refresh it often
		staleTime: 1000 * 30,
		refetchOnWindowFocus: true,
		retry,
	});
}

export function useAIMessages({ enabled = true, contestId }: AIQueryOptions = {}) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: aiKeys.messages(cid),
		queryFn: () => AIService.getMessages(cid),
		enabled: enabled && !!cid,
		// The thread is shared with the other admins, so always show the latest messages
		staleTime: 0,
		refetchOnWindowFocus: true,
		retry,
	});
}

export function useSendAIMessage() {
	const queryClient = useQueryClient();
	const contestId = getCurrentContestId();

	return useMutation<AIChatResponse, Error, string>({
		mutationFn: (message) => AIService.sendMessage({ message, contestId }),
		onSuccess: ({ user_message, assistant_message, usage }) => {
			queryClient.setQueryData<AIUsage>(aiKeys.usage(contestId), usage);
			const hasMessages = queryClient.getQueryData(aiKeys.messages(contestId));
			if (hasMessages) {
				queryClient.setQueryData<AIMessagesResponse>(aiKeys.messages(contestId), (old) => ({
					results: [...(old?.results ?? []), user_message, assistant_message],
				}));
			} else {
				queryClient.invalidateQueries({ queryKey: aiKeys.messages(contestId) });
			}
		},
		onError: (error) => {
			// A quota error carries the fresh usage, so the badge and composer stay in sync
			const usage = isAxiosError<AIErrorBody>(error) ? error.response?.data?.usage : undefined;
			if (usage) {
				queryClient.setQueryData<AIUsage>(aiKeys.usage(contestId), usage);
			}
		},
	});
}

/** Puts the proposal returned by the server into its message of the cached thread */
function setMessageProposal(
	queryClient: QueryClient,
	contestId: string | undefined,
	messageId: string,
	proposal: AIProposalResponse["proposal"],
) {
	queryClient.setQueryData<AIMessagesResponse>(aiKeys.messages(contestId), (old) =>
		old
			? {
					results: old.results.map((message) =>
						message.id === messageId ? { ...message, proposal } : message,
					),
				}
			: old,
	);
}

/** The proposal was changed by someone else (409) or is gone (404): show the real thread again */
function refreshMessagesOnConflict(
	queryClient: QueryClient,
	contestId: string | undefined,
	error: Error,
) {
	const status = isAxiosError(error) ? error.response?.status : undefined;
	if (status === 409 || status === 404) {
		queryClient.invalidateQueries({ queryKey: aiKeys.messages(contestId) });
	}
}

// Applying and dismissing a proposal costs no AI message, so the usage is left alone.
export function useApplyAIProposal() {
	const queryClient = useQueryClient();
	const contestId = getCurrentContestId();

	return useMutation<AIProposalResponse, Error, string>({
		mutationFn: (messageId) => AIService.applyProposal({ messageId, contestId }),
		onSuccess: ({ proposal }, messageId) => {
			setMessageProposal(queryClient, contestId, messageId, proposal);
			// The criteria page shows the new sections and criteria
			queryClient.invalidateQueries({ queryKey: contestCriteriaKeys.sectionsList(contestId) });
			queryClient.invalidateQueries({ queryKey: contestCriteriaKeys.criteriaList(contestId) });
		},
		onError: (error) => refreshMessagesOnConflict(queryClient, contestId, error),
	});
}

export function useDismissAIProposal() {
	const queryClient = useQueryClient();
	const contestId = getCurrentContestId();

	return useMutation<AIProposalResponse, Error, string>({
		mutationFn: (messageId) => AIService.dismissProposal({ messageId, contestId }),
		onSuccess: ({ proposal }, messageId) => {
			setMessageProposal(queryClient, contestId, messageId, proposal);
		},
		onError: (error) => refreshMessagesOnConflict(queryClient, contestId, error),
	});
}
