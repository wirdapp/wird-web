import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { AIChatResponse, AIErrorBody, AIMessagesResponse, AIUsage } from "../../types";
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
