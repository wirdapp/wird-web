import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { contestCriteriaKeys } from "../contest-criteria/queries";
import { getCurrentContestId } from "../contests/utils";
import { AIService } from "./ai.service";

export const aiKeys = {
	all: ["ai"] as const,
	usage: (contestId: string | undefined) => [...aiKeys.all, "usage", { contestId }] as const,
	messages: (contestId: string | undefined) => [...aiKeys.all, "messages", { contestId }] as const,
};

// The quota and the thread are shared with the other admins: refresh them often
export function useAIUsage() {
	return useQuery({
		queryKey: aiKeys.usage(getCurrentContestId()),
		queryFn: () => AIService.getUsage(),
		staleTime: 1000 * 30,
		refetchOnWindowFocus: true,
	});
}

export function useAIMessages() {
	return useQuery({
		queryKey: aiKeys.messages(getCurrentContestId()),
		queryFn: () => AIService.getMessages(),
		staleTime: 0,
		refetchOnWindowFocus: true,
	});
}

/** Shows the translated message of the server when a request fails */
function useErrorToast() {
	const { t } = useTranslation();
	return (error: Error) => {
		const detail = isAxiosError<{ detail?: string }>(error) && error.response?.data?.detail;
		toast.error(detail || t("something-went-wrong"));
	};
}

export function useSendAIMessage() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (message: string) => AIService.sendMessage(message),
		onError: useErrorToast(),
		// Returned so that the request stays pending until the new messages are shown
		onSettled: () => queryClient.invalidateQueries({ queryKey: aiKeys.all }),
	});
}

export function useResolveAIProposal(messageId: string) {
	const queryClient = useQueryClient();
	const contestId = getCurrentContestId();

	return useMutation({
		mutationFn: (action: "apply" | "dismiss") => AIService.resolveProposal(messageId, action),
		onSuccess: (_, action) => {
			if (action !== "apply") return;
			queryClient.invalidateQueries({ queryKey: contestCriteriaKeys.sectionsList(contestId) });
			queryClient.invalidateQueries({ queryKey: contestCriteriaKeys.criteriaList(contestId) });
		},
		onError: useErrorToast(),
		onSettled: () => queryClient.invalidateQueries({ queryKey: aiKeys.messages(contestId) }),
	});
}
