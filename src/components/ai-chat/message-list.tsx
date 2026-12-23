import type React from "react";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Result } from "@/components/ui/result";
import { Skeleton } from "@/components/ui/skeleton";
import { useAIMessages } from "../../services/ai/queries";
import { MessageBubble, PendingBubbles } from "./message-bubble";

const EXAMPLES = ["leader", "criterion", "countries", "groups", "propose"];

interface MessageListProps {
	/** The text being sent, if any */
	pendingText: string | undefined;
	/** True when nobody can send */
	blocked: boolean;
	onPickExample: (question: string) => void;
}

/** The scrolling thread, with its loading, error and empty states */
export const MessageList: React.FC<MessageListProps> = ({
	pendingText,
	blocked,
	onPickExample,
}) => {
	const { t } = useTranslation();
	const messagesQuery = useAIMessages();
	const listRef = useRef<HTMLDivElement>(null);

	const messages = messagesQuery.data?.results ?? [];
	const latestPendingId = [...messages].reverse().find((m) => m.proposal?.status === "pending")?.id;

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll down when the thread changes
	useEffect(() => {
		listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
	}, [messages.length, pendingText]);

	let content: React.ReactNode;
	if (messagesQuery.isPending) {
		content = <Skeleton className="h-24 w-4/5 rounded-2xl" />;
	} else if (messagesQuery.isError) {
		content = (
			<Result
				status="error"
				title={t("ai-chat-load-error-title")}
				extra={
					<Button variant="outline" onClick={() => messagesQuery.refetch()}>
						{t("ai-chat-retry")}
					</Button>
				}
			/>
		);
	} else if (messages.length === 0 && !pendingText) {
		content = (
			<div className="m-auto flex w-full max-w-xl flex-col gap-2 text-center">
				<h2 className="text-xl font-semibold">{t("ai-chat-empty-title")}</h2>
				<p className="text-muted-foreground">{t("ai-chat-empty-hint")}</p>
				{EXAMPLES.map((example) => (
					<Button
						key={example}
						variant="outline"
						className="h-auto whitespace-normal py-3"
						disabled={blocked}
						onClick={() => onPickExample(t(`ai-chat-example-${example}`))}
					>
						{t(`ai-chat-example-${example}`)}
					</Button>
				))}
			</div>
		);
	} else {
		content = (
			<>
				{messages.map((message) => (
					<MessageBubble
						key={message.id}
						message={message}
						isLatestPending={message.id === latestPendingId}
					/>
				))}
				{pendingText && <PendingBubbles text={pendingText} />}
			</>
		);
	}

	return (
		<div
			ref={listRef}
			role="log"
			aria-label={t("ai-chat-messages-label")}
			// Contained: a long code line must scroll inside its block, not widen the page
			className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl border bg-wheat-light p-3 [contain:inline-size] sm:p-4"
		>
			{content}
		</div>
	);
};
