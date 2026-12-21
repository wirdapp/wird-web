import { Sparkles } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";

const EXAMPLE_KEYS = [
	"ai-chat-example-leader",
	"ai-chat-example-criterion",
	"ai-chat-example-countries",
	"ai-chat-example-groups",
	"ai-chat-example-propose",
] as const;

interface EmptyStateProps {
	disabled: boolean;
	/** Called with the example question: the page puts it in the input so the user can edit it */
	onPick: (question: string) => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ disabled, onPick }) => {
	const { t } = useTranslation();

	return (
		<div className="m-auto flex w-full max-w-xl flex-col items-center gap-4 py-6 text-center">
			<div className="flex size-14 items-center justify-center rounded-full bg-primary/10">
				<Sparkles className="size-7 text-primary" aria-hidden="true" />
			</div>
			<div className="flex flex-col gap-1">
				<h2 className="text-xl font-semibold">{t("ai-chat-empty-title")}</h2>
				<p className="text-muted-foreground">{t("ai-chat-empty-hint")}</p>
			</div>
			<div className="flex w-full flex-col gap-2">
				{EXAMPLE_KEYS.map((key) => (
					<button
						key={key}
						type="button"
						disabled={disabled}
						onClick={() => onPick(t(key))}
						className="rounded-xl border bg-white px-4 py-3 text-start transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
					>
						{t(key)}
					</button>
				))}
			</div>
		</div>
	);
};
