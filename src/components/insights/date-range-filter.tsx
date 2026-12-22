import dayjs from "dayjs";
import { X } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import type { InsightsDateRange } from "../../types";
import { useDashboardData } from "../../util/routes-data";

/** The two date pickers. They write the range to the URL, so every tab shares it. */
export const DateRangeFilter: React.FC<{ range: InsightsDateRange }> = ({ range }) => {
	const { t } = useTranslation();
	const { currentContest } = useDashboardData();
	const [, setSearchParams] = useSearchParams();

	const setDates = (dates: Record<string, Date | undefined>) => {
		setSearchParams(
			(params) => {
				for (const [key, date] of Object.entries(dates)) {
					if (date) params.set(key, dayjs(date).format("YYYY-MM-DD"));
					else params.delete(key);
				}
				return params;
			},
			{ replace: true },
		);
	};

	const start = range.start_date ? dayjs(range.start_date).toDate() : undefined;
	const end = range.end_date ? dayjs(range.end_date).toDate() : undefined;
	// Dates can only be picked inside the contest period
	const contestStart = currentContest?.start_date.toDate();
	const contestEnd = currentContest?.end_date.toDate();
	const pickers = [
		{
			key: "start_date",
			label: "insights-start-date",
			value: start,
			from: contestStart,
			to: end ?? contestEnd,
		},
		{
			key: "end_date",
			label: "insights-end-date",
			value: end,
			from: start ?? contestStart,
			to: contestEnd,
		},
	];

	return (
		<div className="flex flex-col gap-2">
			<div className="flex flex-wrap items-end gap-3">
				{pickers.map(({ key, label, value, from, to }) => (
					<div key={key} className="flex flex-col gap-1 w-full sm:w-52">
						<span className="text-sm text-muted-foreground">{t(label)}</span>
						<DatePicker
							value={value}
							onChange={(date) => setDates({ [key]: date })}
							placeholder={t("insights-pick-date")}
							dateFormat="yyyy-MM-dd"
							fromDate={from}
							toDate={to}
						/>
					</div>
				))}
				{(start || end) && (
					<Button
						variant="ghost"
						onClick={() => setDates({ start_date: undefined, end_date: undefined })}
					>
						<X className="h-4 w-4" />
						{t("insights-clear-dates")}
					</Button>
				)}
			</div>
			<p className="text-xs text-muted-foreground">{t("insights-range-hint")}</p>
		</div>
	);
};
