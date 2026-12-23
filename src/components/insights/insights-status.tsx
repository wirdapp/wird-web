import { isAxiosError } from "axios";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Result } from "@/components/ui/result";
import { Skeleton } from "@/components/ui/skeleton";

/** What a tab shows while it has no data: the loading placeholder, or the error with a retry. */
export const InsightsStatus: React.FC<{ error: Error | null; refetch: () => void }> = ({
	error,
	refetch,
}) => {
	const { t } = useTranslation();
	if (!error) return <Skeleton className="h-64 w-full rounded-xl" />;

	// The backend sends a translated message for bad dates, permissions and throttling; its 404
	// text is technical.
	const response = isAxiosError(error) ? error.response : undefined;
	const detail = response?.status === 404 ? undefined : response?.data?.detail;
	return (
		<Result
			status="error"
			title={t("insights-error-title")}
			subTitle={detail ?? t("insights-error-generic")}
			extra={
				<Button variant="outline" onClick={() => refetch()}>
					{t("insights-retry")}
				</Button>
			}
		/>
	);
};
