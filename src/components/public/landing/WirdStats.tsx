import { StatCard } from "components/public/landing/StatsCard";
import { Globe, LayoutGrid, PenSquare, Users } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useGeneralStats } from "services/contests/queries";
import { getCountryFlagElement, getCountryName } from "util/countries";

export function WirdStats() {
	const { data: stats } = useGeneralStats();
	const { t, i18n } = useTranslation();
	const locale = i18n.language as "ar" | "en";

	if (!stats) {
		return null;
	}

	const sortedCountries = stats.countries
		.filter((c) => c.country)
		.sort((a, b) => b.country_count - a.country_count);

	return (
		<div className="text-gray-500 px-6 lg:px-8 bg-[#fbf9f7] relative overflow-hidden">
			<img
				src="/assets/wirdLogo.svg"
				alt="Wird Logo"
				className="h-[170%] w-auto absolute block-end-0 inline-end-0 opacity-10"
			/>
			<div className="max-w-5xl mx-auto w-full flex flex-col items-center justify-center py-8 relative">
				<div className="text-2xl font-bold my-4 text-gray-500">{t("wirdStats.title")}</div>
				<div className="flex flex-col md:flex-row gap-6 md:gap-8 text-center py-4 w-full">
					<StatCard
						title={t("wirdStats.registeredMembers")}
						value={stats.members_count}
						icon={<Users className="h-10 text-rose-600" />}
					/>
					<StatCard
						title={t("wirdStats.createdContests")}
						value={stats.contest_count}
						icon={<LayoutGrid className="h-10 text-rose-600" />}
					/>
					<StatCard
						title={t("wirdStats.submissions")}
						value={stats.submission_count}
						icon={<PenSquare className="h-10 text-rose-600" />}
					/>
				</div>
				{sortedCountries.length > 0 && (
					<div className="flex flex-col items-center gap-2 py-4 w-full">
						<div className="flex items-center gap-3">
							<Globe className="h-10 text-rose-600" />
							<div className="text-lg font-bold text-gray-600">
								{t("wirdStats.membersPerCountry")}
							</div>
						</div>
						<div className="flex flex-wrap justify-center w-full">
							{sortedCountries.map((country) => {
								const Flag = getCountryFlagElement(country.country, locale, 30);
								return (
									<StatCard
										small
										ghost
										key={country.country}
										title={getCountryName(country.country, locale)}
										value={country.country_count}
										icon={<Flag className="h-10" />}
										classNames={{
											root: "p-3 flex-none w-1/2 sm:w-1/3 md:w-48",
										}}
									/>
								);
							})}
						</div>
					</div>
				)}
			</div>
		</div>
	);
}
