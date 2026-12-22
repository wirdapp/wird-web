import type React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from "@/components/ui/sheet";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useInsightsMember } from "../../services/insights/queries";
import { colors } from "../../styles";
import type { InsightsDateRange } from "../../types";
import { getFullName } from "../../util/user-utils";
import { CountryLabel } from "./country-label";
import { DailyChart } from "./daily-chart";
import { InsightsError, InsightsSkeleton } from "./insights-states";
import { useFormatters } from "./use-formatters";

interface MemberDetailSheetProps {
	memberId: string | undefined;
	range: InsightsDateRange;
	onClose: () => void;
}

const Stat: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
	<div className="flex flex-col rounded-lg bg-muted/50 p-3">
		<span className="text-xs text-muted-foreground">{label}</span>
		<span className="font-semibold">{value}</span>
	</div>
);

export const MemberDetailSheet: React.FC<MemberDetailSheetProps> = ({
	memberId,
	range,
	onClose,
}) => {
	const { t, i18n } = useTranslation();
	const { formatNumber, formatDate } = useFormatters();
	const { data, isLoading, isError, error, refetch } = useInsightsMember(memberId, range);

	return (
		<Sheet open={!!memberId} onOpenChange={(open) => !open && onClose()}>
			<SheetContent
				// Open from the end side of the screen (left in Arabic, right in English)
				side={i18n.dir() === "rtl" ? "left" : "right"}
				className="w-full sm:max-w-2xl"
			>
				<SheetHeader className="text-start pe-12">
					<SheetTitle>{data ? getFullName(data.member) : t("insights-member-details")}</SheetTitle>
					<SheetDescription>
						{data ? data.member.username : t("insights-member-details")}
					</SheetDescription>
				</SheetHeader>
				<div className="flex flex-1 flex-col gap-6 overflow-y-auto p-6">
					{isLoading ? (
						<InsightsSkeleton />
					) : isError ? (
						<InsightsError error={error} onRetry={refetch} />
					) : (
						data && (
							<>
								<div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
									<Stat
										label={t("insights-col-rank")}
										value={data.member.rank === null ? "—" : formatNumber(data.member.rank)}
									/>
									<Stat
										label={t("insights-col-points")}
										value={formatNumber(data.member.total_points)}
									/>
									<Stat
										label={t("insights-col-submissions")}
										value={formatNumber(data.member.submissions_count)}
									/>
									<Stat
										label={t("insights-col-active-days")}
										value={formatNumber(data.member.active_days)}
									/>
									<Stat
										label={t("insights-col-last-submission")}
										value={
											data.member.last_submission_date
												? formatDate(data.member.last_submission_date)
												: "—"
										}
									/>
									<Stat
										label={t("insights-col-country")}
										value={<CountryLabel code={data.member.country} fallback="—" />}
									/>
								</div>
								<div className="flex flex-wrap gap-1">
									{data.member.groups.length === 0 ? (
										<span className="text-sm text-muted-foreground">{t("insights-no-groups")}</span>
									) : (
										data.member.groups.map((g) => (
											<Badge key={g.id} variant="secondary">
												{g.name}
											</Badge>
										))
									)}
								</div>
								<Link
									to={`/dashboard/results/members?userId=${data.member.id}`}
									className={cn(buttonVariants({ variant: "outline" }), "self-start")}
								>
									{t("insights-edit-daily-points")}
								</Link>
								<div className="flex flex-col gap-2">
									<h3 className="font-semibold">{t("insights-daily-points")}</h3>
									<DailyChart
										data={data.daily}
										series={[
											{ key: "points", label: t("insights-col-points"), color: colors.orange },
										]}
										height={200}
									/>
								</div>
								<div className="flex flex-col gap-2">
									<h3 className="font-semibold">{t("insights-per-criterion")}</h3>
									<Table>
										<TableHeader>
											<TableRow>
												<TableHead>{t("insights-col-criterion")}</TableHead>
												<TableHead>{t("insights-col-submissions")}</TableHead>
												<TableHead>{t("insights-col-points")}</TableHead>
												<TableHead>{t("insights-col-max-points")}</TableHead>
											</TableRow>
										</TableHeader>
										<TableBody>
											{data.per_criterion.map((c) => (
												<TableRow key={c.criterion_id}>
													<TableCell>
														<div className="flex flex-col">
															<span>{c.label}</span>
															<span className="text-xs text-muted-foreground">
																{c.section_label}
															</span>
														</div>
													</TableCell>
													<TableCell>{formatNumber(c.submissions)}</TableCell>
													<TableCell className="font-semibold">
														{formatNumber(c.total_points)}
													</TableCell>
													<TableCell>{formatNumber(c.max_points)}</TableCell>
												</TableRow>
											))}
										</TableBody>
									</Table>
								</div>
							</>
						)
					)}
				</div>
			</SheetContent>
		</Sheet>
	);
};
