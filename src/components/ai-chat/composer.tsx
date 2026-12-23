import { SendHorizontal } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import type { AIUsage } from "../../types";
import { UsageBadge } from "./usage-badge";

const MAX_LENGTH = 2000;

interface ComposerProps {
	value: string;
	onChange: (value: string) => void;
	/** Called with the trimmed text, only when it can be sent */
	onSend: (text: string) => void;
	sending: boolean;
	/** True when nobody can send: quota used up or assistant not configured */
	blocked: boolean;
	usage: AIUsage | undefined;
}

export const Composer: React.FC<ComposerProps> = ({
	value,
	onChange,
	onSend,
	sending,
	blocked,
	usage,
}) => {
	const { t, i18n } = useTranslation();
	// Too long a text is kept and counted, not cut: a `maxLength` would silently drop pasted text
	const { length } = value.trim();
	const canSend = !blocked && !sending && length > 0 && length <= MAX_LENGTH;

	const handleSend = (): void => {
		if (canSend) onSend(value.trim());
	};

	return (
		<>
			{blocked && (
				<p role="alert" className="text-sm text-destructive">
					{usage?.enabled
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
					value={value}
					onChange={(event) => onChange(event.target.value)}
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
		</>
	);
};
