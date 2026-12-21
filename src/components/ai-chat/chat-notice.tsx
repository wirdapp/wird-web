import { isAxiosError } from "axios";
import { AlertTriangle } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { AIErrorBody, AIUsage } from "../../types";
import { useAIFormatters } from "./use-ai-formatters";

/** True when the chat can't be used at all because the server has no API key. */
export function isNotConfigured(usage: AIUsage | undefined, error: unknown): boolean {
	const code = isAxiosError<AIErrorBody>(error) ? error.response?.data?.code : undefined;
	return usage?.enabled === false || code === "ai_not_configured";
}

/** True when today's messages are all used. */
export function isQuotaExhausted(usage: AIUsage | undefined): boolean {
	return !!usage?.enabled && usage.remaining <= 0;
}

interface ChatNoticeProps {
	usage: AIUsage | undefined;
	/** The error of the last send, if it failed */
	error: unknown;
}

/** Explains why the last message was not sent, or why sending is blocked. Null when all is fine. */
export const ChatNotice: React.FC<ChatNoticeProps> = ({ usage, error }) => {
	const { t } = useTranslation();
	const { formatDateTime } = useAIFormatters();

	const status = isAxiosError(error) ? error.response?.status : undefined;
	const body = isAxiosError<AIErrorBody>(error) ? error.response?.data : undefined;

	let message: string | null = null;
	if (isNotConfigured(usage, error)) {
		message = t("ai-chat-error-not-configured");
	} else if (isQuotaExhausted(usage) && usage) {
		message = t("ai-chat-error-quota", {
			limit: usage.limit,
			time: formatDateTime(usage.resets_at),
		});
	} else if (error) {
		if (status === 429) message = t("ai-chat-error-throttle");
		else if (body?.code === "ai_unavailable") message = t("ai-chat-error-unavailable");
		else if (status === 403) message = t("ai-chat-error-forbidden");
		// Validation errors (400) come with a translated message from the backend
		else if (status === 400 && body?.detail) message = body.detail;
		else message = t("ai-chat-error-generic");
	}

	if (!message) return null;

	return (
		<Alert variant="warning" className="flex items-start gap-2">
			<AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
			<AlertDescription>{message}</AlertDescription>
		</Alert>
	);
};
