import countries from "i18n-iso-countries";
import arLocale from "i18n-iso-countries/langs/ar.json";
import enLocale from "i18n-iso-countries/langs/en.json";
import type React from "react";
import { useTranslation } from "react-i18next";

countries.registerLocale(enLocale);
countries.registerLocale(arLocale);

export const allCountries = (lang = "en") =>
	Object.keys(countries.getAlpha2Codes())
		.map(
			(code) =>
				code.toUpperCase() !== "IL" && {
					code,
					name: countries.getName(code, lang),
				},
		)
		.filter(Boolean);

export const getCountryName = (code: string, lang = "en") => countries.getName(code, lang) || code;

export const getCountryFlagElement = (code: string, lang = "en", size = 40) => {
	function Flag(props: React.ImgHTMLAttributes<HTMLImageElement>) {
		return (
			<img
				{...props}
				width={size}
				height={size}
				alt={getCountryName(code, lang) || code}
				src={`https://purecatamphetamine.github.io/country-flag-icons/3x2/${code.toUpperCase()}.svg`}
			/>
		);
	}

	return Flag;
};

export const CountryLabel = ({ code, className }: { code: string | null; className?: string }) => {
	const { i18n } = useTranslation();
	if (!code) return "—";

	const Flag = getCountryFlagElement(code, i18n.language, 16);
	return (
		<span className={`inline-flex items-center gap-1 ${className ?? ""}`}>
			<Flag aria-hidden="true" className="h-4 w-4 object-contain" />
			{getCountryName(code, i18n.language)}
		</span>
	);
};
