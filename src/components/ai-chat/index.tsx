import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Result } from "@/components/ui/result";
import { cn } from "@/lib/utils";
import { useAIUsage, useSendAIMessage } from "../../services/ai/queries";
import { AnimatedPage } from "../../ui/animated-page";
import { isAtLeastSuperAdmin } from "../../util/roles";
import { useDashboardData } from "../../util/routes-data";
import { Composer } from "./composer";
import { MessageList } from "./message-list";

const ChatView: React.FC = () => {
	const { t } = useTranslation();
	const { currentUser } = useDashboardData();
	const usage = useAIUsage().data;
	const send = useSendAIMessage();
	const [draft, setDraft] = useState("");

	const exhausted = !!usage?.enabled && usage.remaining <= 0;
	const blocked = exhausted || usage?.enabled === false;

	const handleSend = (text: string): void => {
		setDraft("");
		// Give the text back on failure so that the user can resend it
		send.mutate(text, { onError: () => setDraft((current) => current || text) });
	};

	return (
		<AnimatedPage
			className={cn(
				"flex min-h-[26rem] flex-col gap-3",
				// Leave room for the "email not verified" alert above the page
				currentUser?.email_verified ? "h-[calc(100dvh-13rem)]" : "h-[calc(100dvh-20rem)]",
			)}
		>
			<p className="max-w-2xl text-sm text-muted-foreground">{t("ai-chat-subtitle")}</p>
			<MessageList
				pendingText={send.isPending ? send.variables : undefined}
				blocked={blocked}
				onPickExample={setDraft}
			/>
			<Composer
				value={draft}
				onChange={setDraft}
				onSend={handleSend}
				sending={send.isPending}
				blocked={blocked}
				usage={usage}
			/>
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
