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

/** Turns a failed request into the translated message of the server */
export function useErrorMessage() {
	const { t } = useTranslation();
	return (error: Error) =>
		(isAxiosError<{ detail?: string }>(error) && error.response?.data?.detail) ||
		t("something-went-wrong");
}

export function useSendAIMessage() {
	const queryClient = useQueryClient();
	const errorMessage = useErrorMessage();

	return useMutation({
		mutationFn: (message: string) => AIService.sendMessage(message),
		onError: (error) => toast.error(errorMessage(error)),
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
		onSettled: () => queryClient.invalidateQueries({ queryKey: aiKeys.messages(contestId) }),
	});
}
