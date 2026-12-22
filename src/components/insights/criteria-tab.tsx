import type React from "react";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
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
import type { InsightsCriterion, InsightsDateRange } from "../../types";
import { InsightsStatus } from "./insights-status";

export const CriteriaTab: React.FC<{ range: InsightsDateRange }> = ({ range }) => {
	const { t } = useTranslation();
	const { data, error, refetch } = useInsights<InsightsCriterion[]>("criteria", range);

	if (!data) return <InsightsStatus error={error} refetch={refetch} />;
	if (data.length === 0) return <Empty description={t("insights-empty")} className="py-20" />;

	return (
		<Table>
			<TableHeader>
				<TableRow>
					<TableHead>{t("criterion")}</TableHead>
					<TableHead>{t("insights-col-submissions")}</TableHead>
					<TableHead>{t("participants")}</TableHead>
					<TableHead className="min-w-40">{t("insights-col-completion")}</TableHead>
					<TableHead>{t("points")}</TableHead>
					<TableHead>{t("insights-col-average-points")}</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{data.map((criterion, index) => (
					<Fragment key={criterion.id}>
						{/* The API returns criteria in display order, so a section is a run of equal ids */}
						{criterion.section_id !== data[index - 1]?.section_id && (
							<TableRow className="bg-muted/50 hover:bg-muted/50">
								<TableCell colSpan={6} className="font-semibold">
									{criterion.section_label}
								</TableCell>
							</TableRow>
						)}
						<TableRow>
							<TableCell>{criterion.label}</TableCell>
							<TableCell>{criterion.submissions_count}</TableCell>
							<TableCell>{criterion.participants_count}</TableCell>
							<TableCell>
								<div className="flex items-center gap-2">
									<div className="h-1.5 w-20 overflow-hidden rounded-full bg-muted">
										<div
											className="h-full rounded-full bg-primary"
											style={{ width: `${Math.min(100, criterion.completion_rate * 100)}%` }}
										/>
									</div>
									<span className="text-sm">{`${Math.round(criterion.completion_rate * 1000) / 10}%`}</span>
								</div>
							</TableCell>
							<TableCell className="font-semibold">{criterion.total_points}</TableCell>
							<TableCell>{criterion.average_points_per_submission}</TableCell>
						</TableRow>
					</Fragment>
				))}
			</TableBody>
		</Table>
	);
};
