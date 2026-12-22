import dayjs from "dayjs";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty } from "@/components/ui/empty";
import { useInsights } from "../../services/insights/queries";
import { colors } from "../../styles";
import type { InsightsDateRange, InsightsOverview } from "../../types";
import { DailyChart } from "./charts";
import { InsightsStatus } from "./insights-status";

const KpiCard: React.FC<{ label: string; value: number }> = ({ label, value }) => (
	<Card>
		<CardContent className="flex flex-col gap-1 p-4">
			<span className="text-sm text-muted-foreground">{label}</span>
			<span className="text-2xl font-bold">{value}</span>
		</CardContent>
	</Card>
);

export const OverviewTab: React.FC<{ range: InsightsDateRange }> = ({ range }) => {
	const { t, i18n } = useTranslation();
	const { data, error, refetch } = useInsights<InsightsOverview>("overview", range);

	if (!data) return <InsightsStatus error={error} refetch={refetch} />;
	const { members, submissions, points } = data;
	if (members.total_participants === 0 && submissions.total === 0) {
		return <Empty description={t("insights-empty")} className="py-20" />;
	}
	const formatDate = (date: string) => dayjs(date).locale(i18n.language).format("D MMM YYYY");

	return (
		<div className="flex flex-col gap-6">
			<p className="text-sm text-muted-foreground">
				{t("insights-range-note", {
					start: formatDate(data.range.start_date),
					end: formatDate(data.range.end_date),
				})}
			</p>
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
				<KpiCard label={t("participants")} value={members.total_participants} />
				<KpiCard label={t("insights-col-submissions")} value={submissions.total} />
				<KpiCard label={t("totalPoints")} value={points.total} />
				<KpiCard label={t("insights-average-points")} value={points.average_per_participant} />
				<KpiCard label={t("insights-active-7-days")} value={members.active_last_7_days} />
				<KpiCard label={t("insights-active-30-days")} value={members.active_last_30_days} />
				<KpiCard label={t("insights-pending-members")} value={members.pending} />
			</div>
			<div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
				<Card className="lg:col-span-2">
					<CardHeader>
						<CardTitle className="text-base">{t("insights-daily-activity")}</CardTitle>
					</CardHeader>
					<CardContent>
						<DailyChart
							data={data.daily}
							series={[
								{
									key: "submissions",
									label: t("insights-col-submissions"),
									color: colors.orange,
								},
								{
									key: "active_members",
									label: t("insights-series-active-members"),
									color: colors.purple,
								},
							]}
						/>
					</CardContent>
				</Card>
				<Card>
					<CardHeader>
						<CardTitle className="text-base">{t("insights-roles-breakdown")}</CardTitle>
					</CardHeader>
					<CardContent>
						<ul className="flex flex-col divide-y">
							{members.by_role.map(({ role, count }) => (
								<li key={role} className="flex items-center justify-between py-2 text-sm">
									<span>{t(`role.${role}`)}</span>
									<span className="font-semibold">{count}</span>
								</li>
							))}
						</ul>
					</CardContent>
				</Card>
			</div>
		</div>
	);
};
