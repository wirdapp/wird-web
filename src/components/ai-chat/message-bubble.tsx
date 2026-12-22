import type React from "react";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import type { AIMessage } from "../../types";
import { MarkdownMessage } from "./markdown-message";
import { ProposalCard } from "./proposal-card";

const USER_BUBBLE =
	"max-w-[85%] self-end whitespace-pre-wrap wrap-anywhere rounded-2xl bg-primary px-4 py-3 text-primary-foreground";

export const MessageBubble: React.FC<{ message: AIMessage; isLatestPending: boolean }> = ({
	message,
	isLatestPending,
}) => {
	const { t, i18n } = useTranslation();
	const { author, proposal } = message;
	const name = author
		? `${author.first_name} ${author.last_name}`.trim() || author.username
		: t("ai-chat-assistant");
	const time = new Date(message.created_at).toLocaleTimeString(i18n.language, {
		timeStyle: "short",
	});

	return (
		<>
			<span
				className={cn("-mb-3 text-xs text-muted-foreground", author ? "self-end" : "self-start")}
			>
				{name} · {time}
			</span>
			{message.role === "user" ? (
				<p dir="auto" className={USER_BUBBLE}>
					{message.content}
				</p>
			) : (
				<div className="max-w-[92%] self-start rounded-2xl bg-muted px-4 py-3">
					<MarkdownMessage content={message.content} />
				</div>
			)}
			{proposal && (
				<div className="w-full self-start sm:max-w-2xl">
					<ProposalCard
						messageId={message.id}
						proposal={proposal}
						isLatestPending={isLatestPending}
					/>
				</div>
			)}
		</>
	);
};

/** The text being sent, shown right away, with a "thinking" bubble */
export const PendingBubbles: React.FC<{ text: string }> = ({ text }) => {
	const { t } = useTranslation();

	return (
		<>
			<p dir="auto" className={USER_BUBBLE}>
				{text}
			</p>
			<output className="animate-pulse self-start rounded-2xl bg-muted px-4 py-3 text-muted-foreground">
				{t("ai-chat-thinking")}
			</output>
		</>
	);
};
