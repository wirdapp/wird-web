import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Result } from "@/components/ui/result";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { useAIMessages, useAIUsage, useSendAIMessage } from "../../services/ai/queries";
import { AnimatedPage } from "../../ui/animated-page";
import { isAtLeastSuperAdmin } from "../../util/roles";
import { useDashboardData } from "../../util/routes-data";
import { ChatNotice, isNotConfigured, isQuotaExhausted } from "./chat-notice";
import { Composer } from "./composer";
import { EmptyState } from "./empty-state";
import { MessageBubble, PendingBubbles } from "./message-bubble";
import { UsageBadge } from "./usage-badge";

const ChatView: React.FC = () => {
	const { t } = useTranslation();
	const usage = useAIUsage().data;
	const messagesQuery = useAIMessages();
	const send = useSendAIMessage();
	const [draft, setDraft] = useState("");
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const listRef = useRef<HTMLDivElement>(null);
	const hasScrolled = useRef(false);
	const { currentUser } = useDashboardData();

	const messages = messagesQuery.data?.results ?? [];
	// While the request runs, the text being sent is shown with a "thinking" bubble
	const pendingText = send.isPending ? send.variables : undefined;
	// Older pending proposals are superseded: only the newest one can be applied or dismissed
	const latestPendingId = [...messages].reverse().find((m) => m.proposal?.status === "pending")?.id;
	const blocked = isNotConfigured(usage, send.error) || isQuotaExhausted(usage);

	// Jump to the newest message when the chat opens, then scroll smoothly as messages arrive
	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll again whenever the thread changes
	useEffect(() => {
		const list = listRef.current;
		if (!list || messagesQuery.isPending) return;
		list.scrollTo({ top: list.scrollHeight, behavior: hasScrolled.current ? "smooth" : "auto" });
		hasScrolled.current = true;
	}, [messagesQuery.isPending, messages.length, pendingText]);

	const handleSend = (): void => {
		const text = draft.trim();
		if (!text || send.isPending || blocked) return;
		setDraft("");
		send.mutate(text, {
			// Give the text back so the user can resend it
			onError: () => setDraft((current) => current || text),
		});
	};

	const handlePickExample = (question: string): void => {
		setDraft(question);
		textareaRef.current?.focus();
	};

	let content: React.ReactNode;
	if (messagesQuery.isPending) {
		content = (
			<div className="flex flex-col gap-4">
				<Skeleton className="h-12 w-2/3 self-end rounded-2xl" />
				<Skeleton className="h-24 w-4/5 rounded-2xl" />
			</div>
		);
	} else if (messagesQuery.isError) {
		content = (
			<Result
				status="error"
				title={t("ai-chat-load-error-title")}
				subTitle={t("ai-chat-load-error-generic")}
				extra={
					<Button variant="outline" onClick={() => messagesQuery.refetch()}>
						{t("ai-chat-retry")}
					</Button>
				}
			/>
		);
	} else if (messages.length === 0 && !pendingText) {
		content = <EmptyState disabled={blocked} onPick={handlePickExample} />;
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
		<AnimatedPage
			className={cn(
				"flex min-h-[26rem] flex-col gap-3",
				// Leave room for the "email not verified" alert above the page
				currentUser?.email_verified ? "h-[calc(100dvh-13rem)]" : "h-[calc(100dvh-20rem)]",
			)}
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<p className="max-w-2xl text-sm text-muted-foreground">{t("ai-chat-subtitle")}</p>
				<UsageBadge className="hidden sm:inline-flex" />
			</div>
			<div
				ref={listRef}
				role="log"
				aria-label={t("ai-chat-messages-label")}
				className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl border bg-wheat-light p-3 sm:p-4"
			>
				{content}
			</div>
			<ChatNotice usage={usage} error={send.error} />
			<Composer
				value={draft}
				onChange={setDraft}
				onSend={handleSend}
				sending={send.isPending}
				blocked={blocked}
				textareaRef={textareaRef}
			/>
		</AnimatedPage>
	);
};

export const AIChat: React.FC = () => {
	const { t } = useTranslation();
	const { currentUser } = useDashboardData();

	// Only the owner and super admins may chat: the other roles never mount the chat, so no
	// request is sent for them.
	if (!isAtLeastSuperAdmin(currentUser?.role)) {
		return <Result status="error" title={t("forbidden")} subTitle={t("notSuperAdmin")} />;
	}

	return <ChatView />;
};
