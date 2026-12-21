import type React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAIUsage } from "../../services/ai/queries";
import type { AIUsage } from "../../types";
import { useAIFormatters } from "./use-ai-formatters";

/** Warn when this many messages (or fewer) are left today */
const LOW_REMAINING = 2;

interface UsageBadgeViewProps {
	usage: AIUsage;
	className?: string;
}

/** The "N of {limit} messages left today" pill: warning when few are left, red at 0. */
export const UsageBadgeView: React.FC<UsageBadgeViewProps> = ({ usage, className }) => {
	const { t } = useTranslation();
	const { formatDateTime } = useAIFormatters();
	const exhausted = usage.remaining <= 0;
	const low = !exhausted && usage.remaining <= LOW_REMAINING;

	return (
		<Badge
			variant="outline"
			title={t("ai-chat-usage-resets", { time: formatDateTime(usage.resets_at) })}
			className={cn(
				"whitespace-nowrap font-medium",
				low && "border-yellow-300 bg-yellow-50 text-yellow-800",
				exhausted && "border-destructive/30 bg-destructive/10 text-destructive",
				className,
			)}
		>
			{t("ai-chat-usage-left", { remaining: usage.remaining, limit: usage.limit })}
		</Badge>
	);
};

interface UsageBadgeProps {
	/** When set, the badge links to the chat page */
	linkTo?: string;
	className?: string;
}

/**
 * Loads the usage and shows the badge. Only render it for owner and super admins:
 * the usage endpoint answers 403 to everyone else.
 */
export const UsageBadge: React.FC<UsageBadgeProps> = ({ linkTo, className }) => {
	const { t } = useTranslation();
	const { data: usage } = useAIUsage();

	if (!usage?.enabled) return null;

	const badge = <UsageBadgeView usage={usage} className={className} />;
	if (!linkTo) return badge;

	return (
		<Link to={linkTo} aria-label={t("ai-chat-usage-link")} className="rounded-md">
			{badge}
		</Link>
	);
};
