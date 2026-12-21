import { useMemo } from "react";
import { useTranslation } from "react-i18next";

/** Date formatters for the active language, in the user's own time zone. */
export function useAIFormatters() {
	const { i18n } = useTranslation();
	const lang = i18n.language;

	return useMemo(() => {
		const dateTime = new Intl.DateTimeFormat(lang, { dateStyle: "medium", timeStyle: "short" });
		const time = new Intl.DateTimeFormat(lang, { timeStyle: "short" });

		return {
			formatDateTime: (value: string) => dateTime.format(new Date(value)),
			formatTime: (value: string) => time.format(new Date(value)),
		};
	}, [lang]);
}
