import { isAxiosError } from "axios";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Result } from "@/components/ui/result";
import { Skeleton } from "@/components/ui/skeleton";

interface InsightsSkeletonProps {
	cards?: boolean;
}

export const InsightsSkeleton: React.FC<InsightsSkeletonProps> = ({ cards }) => (
	<div className="flex flex-col gap-6">
		{cards && (
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
				{[...Array(4).keys()].map((i) => (
					<Skeleton key={i} className="h-24 w-full rounded-xl" />
				))}
			</div>
		)}
		<Skeleton className="h-[220px] w-full rounded-xl" />
		<div className="flex flex-col gap-3">
			{[...Array(4).keys()].map((i) => (
				<Skeleton key={i} className="h-12 w-full rounded-xl" />
			))}
		</div>
	</div>
);

interface InsightsErrorProps {
	error: unknown;
	onRetry: () => void;
}

export const InsightsError: React.FC<InsightsErrorProps> = ({ error, onRetry }) => {
	const { t } = useTranslation();
	const status = isAxiosError(error) ? error.response?.status : undefined;
	// The backend sends a translated message for bad dates and similar 400 errors.
	const detail = isAxiosError(error) && status === 400 ? error.response?.data?.detail : undefined;

	let message = t("insights-error-generic");
	if (status === 429) message = t("insights-error-throttled");
	else if (status === 403) message = t("insights-error-forbidden");
	else if (typeof detail === "string") message = detail;

	return (
		<Result
			status="error"
			title={t("insights-error-title")}
			subTitle={message}
			extra={
				<Button variant="outline" onClick={onRetry}>
					{t("insights-retry")}
				</Button>
			}
		/>
	);
};
