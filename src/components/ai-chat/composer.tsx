import { SendHorizontal } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { UsageBadge } from "./usage-badge";

export const MAX_MESSAGE_LENGTH = 2000;
/** Show the character counter from this length on */
const COUNTER_FROM = 1800;

interface ComposerProps {
	value: string;
	onChange: (value: string) => void;
	onSend: () => void;
	/** True while a request runs: the send button is disabled */
	sending: boolean;
	/** True when nobody can send (quota used up or assistant not configured) */
	blocked: boolean;
	textareaRef: React.RefObject<HTMLTextAreaElement | null>;
}

export const Composer: React.FC<ComposerProps> = ({
	value,
	onChange,
	onSend,
	sending,
	blocked,
	textareaRef,
}) => {
	const { t } = useTranslation();
	const canSend = !sending && !blocked && value.trim().length > 0;

	const onKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>): void => {
		// Enter sends, Shift+Enter adds a new line (ignore Enter that confirms an IME composition)
		if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
			event.preventDefault();
			if (canSend) onSend();
		}
	};

	return (
		<div className="flex flex-col gap-2">
			<div className="flex items-end gap-2">
				<Textarea
					ref={textareaRef}
					value={value}
					onChange={(event) => onChange(event.target.value)}
					onKeyDown={onKeyDown}
					maxLength={MAX_MESSAGE_LENGTH}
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
					onClick={onSend}
					disabled={!canSend}
					aria-label={t("ai-chat-send")}
					title={t("ai-chat-send")}
				>
					<SendHorizontal className="rtl:-scale-x-100" aria-hidden="true" />
				</Button>
			</div>
			<div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
				<span className="hidden sm:inline">{t("ai-chat-input-hint")}</span>
				<div className="flex items-center gap-2 sm:ms-auto">
					{value.length >= COUNTER_FROM && (
						<span
							className={cn(value.length >= MAX_MESSAGE_LENGTH && "font-medium text-destructive")}
						>
							{t("ai-chat-counter", { length: value.length, max: MAX_MESSAGE_LENGTH })}
						</span>
					)}
					<UsageBadge />
				</div>
			</div>
		</div>
	);
};
