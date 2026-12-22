import type React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useAIUsage } from "../../services/ai/queries";

/**
 * "N of {limit} messages left today". Only render it for owner and super admins: the usage
 * endpoint answers 403 to everyone else.
 */
export const UsageBadge: React.FC<{ linkTo?: string }> = ({ linkTo }) => {
	const { t } = useTranslation();
	const { data: usage } = useAIUsage();

	if (!usage?.enabled) return null;

	const badge = (
		<Badge
			variant="outline"
			className={cn(
				"whitespace-nowrap font-medium",
				usage.remaining <= 0 && "border-destructive/30 bg-destructive/10 text-destructive",
			)}
		>
			{t("ai-chat-usage-left", { remaining: usage.remaining, limit: usage.limit })}
		</Badge>
	);

	if (!linkTo) return badge;

	return (
		<Link to={linkTo} aria-label={t("ai-chat-usage-link")} className="rounded-md">
			{badge}
		</Link>
	);
};
