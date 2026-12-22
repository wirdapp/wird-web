import { SendHorizontal } from "lucide-react";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Result } from "@/components/ui/result";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useAIMessages, useAIUsage, useSendAIMessage } from "../../services/ai/queries";
import type { AIMessage } from "../../types";
import { AnimatedPage } from "../../ui/animated-page";
import { isAtLeastSuperAdmin } from "../../util/roles";
import { useDashboardData } from "../../util/routes-data";
import { MarkdownMessage } from "./markdown-message";
import { ProposalCard } from "./proposal-card";
import { UsageBadge } from "./usage-badge";

const MAX_LENGTH = 2000;

const EXAMPLES = ["leader", "criterion", "countries", "groups", "propose"];

const USER_BUBBLE =
	"max-w-[85%] self-end whitespace-pre-wrap wrap-anywhere rounded-2xl bg-primary px-4 py-3 text-primary-foreground";

const MessageBubble: React.FC<{ message: AIMessage; isLatestPending: boolean }> = ({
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

const ChatView: React.FC = () => {
	const { t, i18n } = useTranslation();
	const { currentUser } = useDashboardData();
	const usage = useAIUsage().data;
	const messagesQuery = useAIMessages();
	const send = useSendAIMessage();
	const [draft, setDraft] = useState("");
	const listRef = useRef<HTMLDivElement>(null);

	const messages = messagesQuery.data?.results ?? [];
	// The text being sent is shown right away, with a "thinking" bubble
	const pendingText = send.isPending ? send.variables : undefined;
	const latestPendingId = [...messages].reverse().find((m) => m.proposal?.status === "pending")?.id;
	const exhausted = !!usage?.enabled && usage.remaining <= 0;
	const blocked = exhausted || usage?.enabled === false;
	// Too long a text is kept and counted, not cut: a `maxLength` would silently drop pasted text
	const { length } = draft.trim();
	const canSend = !blocked && !send.isPending && length > 0 && length <= MAX_LENGTH;

	// biome-ignore lint/correctness/useExhaustiveDependencies: scroll down when the thread changes
	useEffect(() => {
		listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
	}, [messages.length, pendingText]);

	const handleSend = (): void => {
		if (!canSend) return;
		const text = draft.trim();
		setDraft("");
		// Give the text back on failure so that the user can resend it
		send.mutate(text, { onError: () => setDraft((current) => current || text) });
	};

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
						onClick={() => setDraft(t(`ai-chat-example-${example}`))}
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
				{pendingText && (
					<>
						<p dir="auto" className={USER_BUBBLE}>
							{pendingText}
						</p>
						<output className="animate-pulse self-start rounded-2xl bg-muted px-4 py-3 text-muted-foreground">
							{t("ai-chat-thinking")}
						</output>
					</>
				)}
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
			<p className="max-w-2xl text-sm text-muted-foreground">{t("ai-chat-subtitle")}</p>
			<div
				ref={listRef}
				role="log"
				aria-label={t("ai-chat-messages-label")}
				className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto rounded-2xl border bg-wheat-light p-3 sm:p-4"
			>
				{content}
			</div>
			{blocked && (
				<p role="alert" className="text-sm text-destructive">
					{exhausted
						? t("ai-chat-error-quota", {
								limit: usage.limit,
								time: new Date(usage.resets_at).toLocaleString(i18n.language, {
									dateStyle: "medium",
									timeStyle: "short",
								}),
							})
						: t("ai-chat-error-not-configured")}
				</p>
			)}
			<div className="flex items-end gap-2">
				<Textarea
					value={draft}
					onChange={(event) => setDraft(event.target.value)}
					onKeyDown={(event) => {
						// Enter sends, Shift+Enter adds a line (not the Enter that confirms an IME composition)
						if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
							event.preventDefault();
							handleSend();
						}
					}}
					aria-invalid={length > MAX_LENGTH}
					disabled={blocked}
					rows={1}
					dir="auto"
					aria-label={t("ai-chat-input-label")}
					placeholder={t("ai-chat-input-placeholder")}
					className="max-h-40 min-h-11 w-0 min-w-0 flex-1 resize-none py-2.5"
				/>
				<Button
					type="button"
					size="icon"
					onClick={handleSend}
					disabled={!canSend}
					aria-label={t("ai-chat-send")}
				>
					<SendHorizontal className="rtl:-scale-x-100" aria-hidden="true" />
				</Button>
			</div>
			<div className="flex items-center justify-end gap-2">
				{length > MAX_LENGTH * 0.9 && (
					<bdi
						dir="ltr"
						className={cn(
							"text-xs text-muted-foreground",
							length > MAX_LENGTH && "font-medium text-destructive",
						)}
					>
						{length} / {MAX_LENGTH}
					</bdi>
				)}
				<UsageBadge />
			</div>
		</AnimatedPage>
	);
};

export const AIChat: React.FC = () => {
	const { t } = useTranslation();
	const { currentUser } = useDashboardData();

	// Other roles never mount the chat, so no request is sent for them
	if (!isAtLeastSuperAdmin(currentUser?.role)) {
		return <Result status="error" title={t("forbidden")} subTitle={t("notSuperAdmin")} />;
	}

	return <ChatView />;
};
