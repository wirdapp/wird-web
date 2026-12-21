import { Sparkles } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import type { AIMessage } from "../../types";
import { MarkdownMessage } from "./markdown-message";
import { useAIFormatters } from "./use-ai-formatters";

function authorName(message: AIMessage): string {
	const { author } = message;
	if (!author) return "";
	return `${author.first_name} ${author.last_name}`.trim() || author.username;
}

interface MessageBubbleProps {
	message: AIMessage;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
	const { t } = useTranslation();
	const { formatTime } = useAIFormatters();

	if (message.role === "assistant") {
		return (
			<div className="flex max-w-[92%] flex-col items-start gap-1 self-start">
				<span className="flex items-center gap-1 text-xs text-muted-foreground">
					<Sparkles className="size-3.5 text-primary" aria-hidden="true" />
					{t("ai-chat-assistant")} · {formatTime(message.created_at)}
				</span>
				<div className="max-w-full rounded-2xl rounded-ss-sm bg-muted px-4 py-3">
					<MarkdownMessage content={message.content} />
				</div>
			</div>
		);
	}

	return (
		<div className="flex max-w-[85%] flex-col items-end gap-1 self-end">
			<span className="text-xs text-muted-foreground">
				{authorName(message)} · {formatTime(message.created_at)}
			</span>
			<p
				dir="auto"
				className="max-w-full whitespace-pre-wrap wrap-anywhere rounded-2xl rounded-ee-sm bg-primary px-4 py-3 text-primary-foreground"
			>
				{message.content}
			</p>
		</div>
	);
};

interface PendingBubblesProps {
	/** The text being sent: shown right away, before the server answers */
	text: string;
}

/** The user's message plus a "thinking" bubble while the assistant answers (up to ~25 seconds). */
export const PendingBubbles: React.FC<PendingBubblesProps> = ({ text }) => {
	const { t } = useTranslation();

	return (
		<>
			<div className="flex max-w-[85%] flex-col items-end gap-1 self-end">
				<p
					dir="auto"
					className="max-w-full whitespace-pre-wrap wrap-anywhere rounded-2xl rounded-ee-sm bg-primary/80 px-4 py-3 text-primary-foreground"
				>
					{text}
				</p>
			</div>
			<output className="flex flex-col items-start gap-1 self-start">
				<span className="flex items-center gap-1 text-xs text-muted-foreground">
					<Sparkles className="size-3.5 text-primary" aria-hidden="true" />
					{t("ai-chat-assistant")}
				</span>
				<div className="flex items-center gap-2 rounded-2xl rounded-ss-sm bg-muted px-4 py-3 text-muted-foreground">
					<span className="flex gap-1" aria-hidden="true">
						{[0, 150, 300].map((delay) => (
							<span
								key={delay}
								className="size-2 animate-bounce rounded-full bg-current"
								style={{ animationDelay: `${delay}ms` }}
							/>
						))}
					</span>
					<span className="text-sm">{t("ai-chat-thinking")}</span>
				</div>
			</output>
		</>
	);
};
