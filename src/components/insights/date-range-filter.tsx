import { format } from "date-fns";
import { X } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import type { InsightsDateRange } from "../../types";
import { parseIsoDate } from "./use-formatters";

interface DateRangeFilterProps {
	range: InsightsDateRange;
	onChange: (range: InsightsDateRange) => void;
}

const toIso = (date: Date | undefined) => (date ? format(date, "yyyy-MM-dd") : undefined);

export const DateRangeFilter: React.FC<DateRangeFilterProps> = ({ range, onChange }) => {
	const { t } = useTranslation();
	const start = range.startDate ? parseIsoDate(range.startDate) : undefined;
	const end = range.endDate ? parseIsoDate(range.endDate) : undefined;

	return (
		<div className="flex flex-wrap items-end gap-3">
			<div className="flex flex-col gap-1 w-full sm:w-52">
				<span className="text-sm text-muted-foreground">{t("insights-start-date")}</span>
				<DatePicker
					value={start}
					onChange={(date) => onChange({ ...range, startDate: toIso(date) })}
					placeholder={t("insights-pick-date")}
					dateFormat="yyyy-MM-dd"
					toDate={end}
				/>
			</div>
			<div className="flex flex-col gap-1 w-full sm:w-52">
				<span className="text-sm text-muted-foreground">{t("insights-end-date")}</span>
				<DatePicker
					value={end}
					onChange={(date) => onChange({ ...range, endDate: toIso(date) })}
					placeholder={t("insights-pick-date")}
					dateFormat="yyyy-MM-dd"
					fromDate={start}
				/>
			</div>
			{(start || end) && (
				<Button variant="ghost" onClick={() => onChange({})}>
					<X className="h-4 w-4" />
					{t("insights-clear-dates")}
				</Button>
			)}
		</div>
	);
};
