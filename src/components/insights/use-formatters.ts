import { useMemo } from "react";
import { useTranslation } from "react-i18next";

/** Parse a YYYY-MM-DD string as a local date (avoids the UTC shift of `new Date(str)`). */
export function parseIsoDate(value: string): Date {
	const [year, month, day] = value.split("-").map(Number);
	return new Date(year, month - 1, day);
}

/** Number and date formatters for the active language. */
export function useFormatters() {
	const { i18n } = useTranslation();
	const lang = i18n.language;

	return useMemo(() => {
		const number = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
		const percent = new Intl.NumberFormat(lang, { style: "percent", maximumFractionDigits: 1 });
		const date = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short", year: "numeric" });
		const shortDate = new Intl.DateTimeFormat(lang, { day: "numeric", month: "short" });

		return {
			formatNumber: (value: number) => number.format(value),
			formatPercent: (value: number) => percent.format(value),
			formatDate: (value: string) => date.format(parseIsoDate(value)),
			formatShortDate: (value: string) => shortDate.format(parseIsoDate(value)),
		};
	}, [lang]);
}
