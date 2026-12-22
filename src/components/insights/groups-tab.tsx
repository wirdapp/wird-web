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
import type { InsightsDateRange, InsightsGroup } from "../../types";
import { InsightsBarChart } from "./charts";
import { InsightsStatus } from "./insights-status";

export const GroupsTab: React.FC<{ range: InsightsDateRange }> = ({ range }) => {
	const { t } = useTranslation();
	const { data, error, refetch } = useInsights<InsightsGroup[]>("groups", range);

	if (!data) return <InsightsStatus error={error} refetch={refetch} />;
	if (data.length === 0) return <Empty description={t("insights-empty")} className="py-20" />;

	return (
		<div className="flex flex-col gap-6">
			<Card>
				<CardHeader>
					<CardTitle className="text-base">{t("insights-groups-chart")}</CardTitle>
				</CardHeader>
				<CardContent>
					<InsightsBarChart
						data={data.map((g) => ({ name: g.name, value: g.total_points }))}
						label={t("points")}
					/>
				</CardContent>
			</Card>
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>{t("insights-col-rank")}</TableHead>
						<TableHead>{t("insights-group")}</TableHead>
						<TableHead>{t("members")}</TableHead>
						<TableHead>{t("points")}</TableHead>
						<TableHead>{t("insights-col-average-per-member")}</TableHead>
						<TableHead>{t("insights-col-submissions")}</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{data.map((group) => (
						<TableRow key={group.id}>
							<TableCell>{group.rank}</TableCell>
							<TableCell className="font-medium">{group.name}</TableCell>
							<TableCell>{group.members_count}</TableCell>
							<TableCell className="font-semibold">{group.total_points}</TableCell>
							<TableCell>{group.average_points_per_member}</TableCell>
							<TableCell>{group.submissions_count}</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
};
