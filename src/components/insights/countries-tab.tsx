import type React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useInsightsCountries } from "../../services/insights/queries";
import type { InsightsDateRange } from "../../types";
import { getCountryName } from "../../util/countries";
import { InsightsBarChart } from "./bar-chart";
import { CountryLabel } from "./country-label";
import { InsightsError, InsightsSkeleton } from "./insights-states";
import { useFormatters } from "./use-formatters";

export const CountriesTab: React.FC<{ range: InsightsDateRange }> = ({ range }) => {
	const { t, i18n } = useTranslation();
	const { formatNumber } = useFormatters();
	const { data, isLoading, isError, error, refetch } = useInsightsCountries(range);

	if (isLoading) return <InsightsSkeleton />;
	if (isError) return <InsightsError error={error} onRetry={refetch} />;
	if (!data || data.length === 0)
		return <Empty description={t("insights-empty")} className="py-20" />;

	return (
		<div className="flex flex-col gap-6">
			<Card>
				<CardHeader>
					<CardTitle className="text-base">{t("insights-countries-chart")}</CardTitle>
				</CardHeader>
				<CardContent>
					<InsightsBarChart
						data={data.map((c) => ({
							name: c.country
								? getCountryName(c.country, i18n.language)
								: t("insights-unknown-country"),
							value: c.members_count,
						}))}
						label={t("insights-col-members")}
					/>
				</CardContent>
			</Card>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t("insights-col-country")}</TableHead>
						<TableHead>{t("insights-col-members")}</TableHead>
						<TableHead>{t("insights-col-points")}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{data.map((row) => (
						<TableRow key={row.country ?? "unknown"}>
							<TableCell>
								<CountryLabel code={row.country} fallback={t("insights-unknown-country")} />
							</TableCell>
							<TableCell>{formatNumber(row.members_count)}</TableCell>
							<TableCell className="font-semibold">{formatNumber(row.total_points)}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
};
