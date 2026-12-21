import type React from "react";
import { useTranslation } from "react-i18next";
import { getCountryFlagElement, getCountryName } from "../../util/countries";

interface CountryLabelProps {
	/** ISO alpha-2 code, null when unknown */
	code: string | null;
	/** Shown when the code is null */
	fallback: string;
}

export const CountryLabel: React.FC<CountryLabelProps> = ({ code, fallback }) => {
	const { i18n } = useTranslation();

	if (!code) return <span className="text-muted-foreground">{fallback}</span>;

	const Flag = getCountryFlagElement(code, i18n.language, 16);
	return (
		<span className="inline-flex items-center gap-2">
			<Flag aria-hidden="true" alt="" className="h-4 w-4 object-contain" />
			{getCountryName(code, i18n.language)}
		</span>
	);
};
