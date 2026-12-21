import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import type { InsightsDateRange } from "../../types";

/** The date filter lives in the URL (?start_date=...&end_date=...) so every tab shares it. */
export function useInsightsRange() {
	const [searchParams, setSearchParams] = useSearchParams();
	const startDate = searchParams.get("start_date") ?? undefined;
	const endDate = searchParams.get("end_date") ?? undefined;

	const range = useMemo<InsightsDateRange>(() => ({ startDate, endDate }), [startDate, endDate]);

	const setRange = useCallback(
		(next: InsightsDateRange) => {
			setSearchParams(
				(prev) => {
					const params = new URLSearchParams(prev);
					if (next.startDate) params.set("start_date", next.startDate);
					else params.delete("start_date");
					if (next.endDate) params.set("end_date", next.endDate);
					else params.delete("end_date");
					return params;
				},
				{ replace: true },
			);
		},
		[setSearchParams],
	);

	return { range, setRange };
}
