import dayjs from "dayjs";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import type React from "react";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Input } from "@/components/ui/input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useGroups } from "../../services/groups/queries";
import { useInsights } from "../../services/insights/queries";
import type { InsightsDateRange, InsightsMembersResponse } from "../../types";
import { CountryLabel } from "../../util/countries";
import { getFullName } from "../../util/user-utils";
import { debounce } from "../../util/utils";
import { InsightsStatus } from "./insights-status";
import { MemberDetailSheet } from "./member-detail-sheet";

const PAGE_SIZE = 20;
const ALL_GROUPS = "all";

export const MembersTab: React.FC<{ range: InsightsDateRange }> = ({ range }) => {
	const { t, i18n } = useTranslation();
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [ordering, setOrdering] = useState("-total_points");
	const [group, setGroup] = useState(ALL_GROUPS);
	// The open member sheet lives in the URL (?member=<id>) so other pages can link straight to it.
	const [searchParams, setSearchParams] = useSearchParams();
	const selectedId = searchParams.get("member") ?? undefined;
	const setSelectedId = (id: string | undefined) =>
		setSearchParams((params) => {
			if (id) params.set("member", id);
			else params.delete("member");
			return params;
		});

	// The page belongs to one set of filters: changing the dates, search, sort or group starts
	// again from page 1.
	const filtersKey = JSON.stringify([range, search, ordering, group]);
	const [pageState, setPageState] = useState({ page: 1, filtersKey });
	const page = pageState.filtersKey === filtersKey ? pageState.page : 1;
	const setPage = (value: number) => setPageState({ page: value, filtersKey });

	const { data: groups = [] } = useGroups();
	const { data, error, refetch, isPlaceholderData } = useInsights<InsightsMembersResponse>(
		"members",
		{
			...range,
			search: search || undefined,
			ordering,
			group: group === ALL_GROUPS ? undefined : group,
			page,
			page_size: PAGE_SIZE,
		},
		true,
	);

	// Wait 300ms after the last keystroke so typing does not fire one request per letter.
	const applySearch = useMemo(() => debounce((value: string) => setSearch(value.trim()), 300), []);

	const renderSortableHead = (field: string, label: string) => {
		const Icon = ordering === field ? ArrowUp : ordering === `-${field}` ? ArrowDown : ArrowUpDown;
		const sort =
			ordering === field ? "ascending" : ordering === `-${field}` ? "descending" : "none";
		return (
			<TableHead aria-sort={sort}>
				<button
					type="button"
					className="inline-flex items-center gap-1 hover:text-foreground"
					onClick={() => setOrdering(ordering === field ? `-${field}` : field)}
					title={t("insights-sort-by", { column: label })}
				>
					{label}
					<Icon className="h-3.5 w-3.5" />
				</button>
			</TableHead>
		);
	};

	const groupItems = [
		{ value: ALL_GROUPS, label: t("insights-all-groups") },
		...groups.map((g) => ({ value: g.id, label: g.name })),
	];
	const totalPages = Math.max(1, Math.ceil((data?.count ?? 0) / PAGE_SIZE));

	return (
		<div className="flex flex-col gap-4">
			<div className="flex flex-col sm:flex-row gap-3">
				<Input
					value={searchInput}
					onChange={(e) => {
						setSearchInput(e.target.value);
						applySearch(e.target.value);
					}}
					placeholder={t("insights-search-members")}
					aria-label={t("insights-search-members")}
					className="sm:max-w-sm"
				/>
				<Select
					value={group}
					onValueChange={(value) => setGroup(value as string)}
					items={groupItems}
				>
					<SelectTrigger className="sm:max-w-xs" aria-label={t("insights-group")}>
						<SelectValue />
					</SelectTrigger>
					<SelectContent title={t("insights-group")}>
						{groupItems.map((item) => (
							<SelectItem key={item.value} value={item.value}>
								{item.label}
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			{!data ? (
				<InsightsStatus error={error} refetch={refetch} />
			) : data.results.length === 0 ? (
				<Empty
					description={
						search || group !== ALL_GROUPS ? t("insights-empty-search") : t("insights-empty")
					}
					className="py-20"
				/>
			) : (
				<>
					<div className={isPlaceholderData ? "opacity-60 transition-opacity" : undefined}>
						<Table>
							<TableHeader>
								<TableRow>
									<TableHead>{t("insights-col-rank")}</TableHead>
									{renderSortableHead("username", t("member"))}
									<TableHead>{t("country")}</TableHead>
									{renderSortableHead("total_points", t("points"))}
									{renderSortableHead("submissions_count", t("insights-col-submissions"))}
									<TableHead>{t("insights-col-active-days")}</TableHead>
									{renderSortableHead("last_submission_date", t("insights-col-last-submission"))}
									<TableHead>{t("groups")}</TableHead>
								</TableRow>
							</TableHeader>
							<TableBody>
								{data.results.map((member) => (
									<TableRow
										key={member.id}
										className="cursor-pointer"
										tabIndex={0}
										onClick={() => setSelectedId(member.id)}
										onKeyDown={(e) => e.key === "Enter" && setSelectedId(member.id)}
									>
										<TableCell>{member.rank ?? "—"}</TableCell>
										<TableCell>
											<div className="flex flex-col">
												<span className="font-medium">{getFullName(member)}</span>
												<span className="text-xs text-muted-foreground">{member.username}</span>
											</div>
										</TableCell>
										<TableCell>
											<CountryLabel code={member.country} />
										</TableCell>
										<TableCell className="font-semibold">{member.total_points}</TableCell>
										<TableCell>{member.submissions_count}</TableCell>
										<TableCell>{member.active_days}</TableCell>
										<TableCell className="whitespace-nowrap">
											{member.last_submission_date
												? dayjs(member.last_submission_date)
														.locale(i18n.language)
														.format("D MMM YYYY")
												: "—"}
										</TableCell>
										<TableCell>
											<div className="flex flex-wrap gap-1">
												{member.groups.map((g) => (
													<Badge key={g.id} variant="secondary">
														{g.name}
													</Badge>
												))}
											</div>
										</TableCell>
									</TableRow>
								))}
							</TableBody>
						</Table>
					</div>
					<div className="flex items-center justify-between gap-2">
						<span className="text-sm text-muted-foreground">
							{t("insights-members-count", { total: data.count })}
						</span>
						<div className="flex items-center gap-2">
							<Button
								variant="outline"
								size="sm"
								disabled={page <= 1}
								onClick={() => setPage(page - 1)}
							>
								<ChevronLeft className="h-4 w-4 rtl:rotate-180" />
								{t("insights-previous")}
							</Button>
							<span className="text-sm">{t("insights-page-of", { page, total: totalPages })}</span>
							<Button
								variant="outline"
								size="sm"
								disabled={page >= totalPages}
								onClick={() => setPage(page + 1)}
							>
								{t("insights-next")}
								<ChevronRight className="h-4 w-4 rtl:rotate-180" />
							</Button>
						</div>
					</div>
				</>
			)}

			<MemberDetailSheet
				memberId={selectedId}
				range={range}
				onClose={() => setSelectedId(undefined)}
			/>
		</div>
	);
};
