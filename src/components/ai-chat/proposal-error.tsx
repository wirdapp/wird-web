import { isAxiosError } from "axios";
import { AlertTriangle } from "lucide-react";
import type React from "react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import type { AIProposalErrorBody, AIProposalItem } from "../../types";

/** Collects the messages of a serializer error, e.g. `{ section: ["does not exist"] }` */
function collectMessages(value: unknown): string[] {
	if (typeof value === "string") return [value];
	if (Array.isArray(value)) return value.flatMap(collectMessages);
	if (value && typeof value === "object") return Object.values(value).flatMap(collectMessages);
	return [];
}

/** Known messages of the server for an edit that can not be applied any more, shown in our language */
const STALE_MESSAGES: Record<string, string> = {
	"criterion not found in this contest": "ai-chat-proposal-error-missing",
	"the criterion changed since the proposal was made": "ai-chat-proposal-error-changed",
};

/** The label of the criterion an error belongs to: the current one for an edit */
function itemLabel(item: AIProposalItem | undefined): string {
	if (!item) return "";
	return item.action === "update" ? item.label : item.criterion.label;
}

interface ProposalErrorProps {
	/** The error of the failed apply or dismiss request */
	error: unknown;
	/** To tell which criterion an error belongs to */
	items: AIProposalItem[];
	onRetry: () => void;
}

/** Explains why applying or dismissing a proposal failed. */
export const ProposalError: React.FC<ProposalErrorProps> = ({ error, items, onRetry }) => {
	const { t } = useTranslation();
	const alertRef = useRef<HTMLDivElement>(null);

	// The card can end below the visible part of the chat: make sure the error is seen
	useEffect(() => {
		alertRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
	}, []);

	const status = isAxiosError(error) ? error.response?.status : undefined;
	const body = isAxiosError<AIProposalErrorBody>(error) ? error.response?.data : undefined;
	const itemErrors = status === 400 ? (body?.errors ?? []) : [];

	let message: string;
	let canRetry = false;
	if (status === 400) {
		// The contest changed after the proposal was made: nothing was created
		message =
			body?.detail && itemErrors.length === 0 ? body.detail : t("ai-chat-proposal-error-stale");
	} else if (status === 409 || status === 404) {
		message = t("ai-chat-proposal-error-conflict");
	} else if (status === 403) {
		message = t("ai-chat-error-forbidden");
	} else if (!isAxiosError(error) || !error.response) {
		message = t("ai-chat-proposal-error-network");
		canRetry = true;
	} else {
		message = t("ai-chat-proposal-error-generic");
		canRetry = true;
	}

	return (
		<Alert ref={alertRef} variant="warning" className="flex items-start gap-2">
			<AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
			<AlertDescription className="min-w-0 flex-1 wrap-anywhere">
				<p>{message}</p>
				{itemErrors.length > 0 && (
					<ul className="mt-1 list-disc ps-5">
						{itemErrors.map((itemError) => (
							<li key={itemError.index} dir="auto">
								{t("ai-chat-proposal-error-item", {
									number: itemError.index + 1,
									label: itemLabel(items[itemError.index]),
									message: collectMessages(itemError.errors)
										.map((text) => (STALE_MESSAGES[text] ? t(STALE_MESSAGES[text]) : text))
										.join(" "),
								})}
							</li>
						))}
					</ul>
				)}
				{canRetry && (
					<Button variant="outline" size="sm" className="mt-2" onClick={onRetry}>
						{t("ai-chat-retry")}
					</Button>
				)}
			</AlertDescription>
		</Alert>
	);
};
