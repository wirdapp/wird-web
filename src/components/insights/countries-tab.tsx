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
import { useInsights } from "../../services/insights/queries";
import type { InsightsCountry, InsightsDateRange } from "../../types";
import { CountryLabel, getCountryName } from "../../util/countries";
import { InsightsBarChart } from "./charts";
import { InsightsStatus } from "./insights-status";

export const CountriesTab: React.FC<{ range: InsightsDateRange }> = ({ range }) => {
	const { t, i18n } = useTranslation();
	const { data, error, refetch } = useInsights<InsightsCountry[]>("countries", range);

	if (!data) return <InsightsStatus error={error} refetch={refetch} />;
	if (data.length === 0) return <Empty description={t("insights-empty")} className="py-20" />;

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
						label={t("members")}
					/>
				</CardContent>
			</Card>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t("country")}</TableHead>
						<TableHead>{t("members")}</TableHead>
						<TableHead>{t("points")}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{data.map((row) => (
						<TableRow key={row.country ?? "unknown"}>
							<TableCell>
								{row.country ? <CountryLabel code={row.country} /> : t("insights-unknown-country")}
							</TableCell>
							<TableCell>{row.members_count}</TableCell>
							<TableCell className="font-semibold">{row.total_points}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
};
