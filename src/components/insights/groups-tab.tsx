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
import { useInsightsGroups } from "../../services/insights/queries";
import type { InsightsDateRange } from "../../types";
import { InsightsBarChart } from "./bar-chart";
import { InsightsError, InsightsSkeleton } from "./insights-states";
import { useFormatters } from "./use-formatters";

export const GroupsTab: React.FC<{ range: InsightsDateRange }> = ({ range }) => {
	const { t } = useTranslation();
	const { formatNumber } = useFormatters();
	const { data, isLoading, isError, error, refetch } = useInsightsGroups(range);

	if (isLoading) return <InsightsSkeleton />;
	if (isError) return <InsightsError error={error} onRetry={refetch} />;
	if (!data || data.length === 0)
		return <Empty description={t("insights-empty")} className="py-20" />;

	return (
		<div className="flex flex-col gap-6">
			<Card>
				<CardHeader>
					<CardTitle className="text-base">{t("insights-groups-chart")}</CardTitle>
				</CardHeader>
				<CardContent>
					<InsightsBarChart
						data={data.map((g) => ({ name: g.name, value: g.total_points }))}
						label={t("insights-col-points")}
					/>
				</CardContent>
			</Card>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t("insights-col-rank")}</TableHead>
						<TableHead>{t("insights-col-group")}</TableHead>
						<TableHead>{t("insights-col-members")}</TableHead>
						<TableHead>{t("insights-col-points")}</TableHead>
						<TableHead>{t("insights-col-average-per-member")}</TableHead>
						<TableHead>{t("insights-col-submissions")}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{data.map((group) => (
						<TableRow key={group.id}>
							<TableCell>{formatNumber(group.rank)}</TableCell>
							<TableCell className="font-medium">{group.name}</TableCell>
							<TableCell>{formatNumber(group.members_count)}</TableCell>
							<TableCell className="font-semibold">{formatNumber(group.total_points)}</TableCell>
							<TableCell>{formatNumber(group.average_points_per_member)}</TableCell>
							<TableCell>{formatNumber(group.submissions_count)}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
};
