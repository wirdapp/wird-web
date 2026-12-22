import dayjs from "dayjs";
import { X } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatedPage } from "../../ui/animated-page";
import { useDashboardData } from "../../util/routes-data";
import { CountriesTab } from "./countries-tab";
import { CriteriaTab } from "./criteria-tab";
import { GroupsTab } from "./groups-tab";
import { MembersTab } from "./members-tab";
import { OverviewTab } from "./overview-tab";

const TABS = {
	overview: OverviewTab,
	members: MembersTab,
	criteria: CriteriaTab,
	groups: GroupsTab,
	countries: CountriesTab,
};

export const Insights: React.FC = () => {
	const { t } = useTranslation();
	const { tab = "" } = useParams<{ tab: string }>();
	const navigate = useNavigate();
	const { search } = useLocation();
	const { currentContest } = useDashboardData();
	// The date filter lives in the URL so every tab shares it.
	const [searchParams, setSearchParams] = useSearchParams();
	const range = {
		start_date: searchParams.get("start_date") ?? undefined,
		end_date: searchParams.get("end_date") ?? undefined,
	};

	if (!Object.keys(TABS).includes(tab)) {
		return <Navigate to={{ pathname: "/dashboard/insights/overview", search }} replace />;
	}
	const Tab = TABS[tab as keyof typeof TABS];

	const setDates = (dates: Record<string, Date | undefined>) => {
		setSearchParams(
			(params) => {
				for (const [key, date] of Object.entries(dates)) {
					if (date) params.set(key, dayjs(date).format("YYYY-MM-DD"));
					else params.delete(key);
				}
				return params;
			},
			{ replace: true },
		);
	};

	const start = range.start_date ? dayjs(range.start_date).toDate() : undefined;
	const end = range.end_date ? dayjs(range.end_date).toDate() : undefined;
	// Dates can only be picked inside the contest period
	const contestStart = currentContest?.start_date.toDate();
	const contestEnd = currentContest?.end_date.toDate();
	const pickers = [
		{
			key: "start_date",
			label: "insights-start-date",
			value: start,
			from: contestStart,
			to: end ?? contestEnd,
		},
		{
			key: "end_date",
			label: "insights-end-date",
			value: end,
			from: start ?? contestStart,
			to: contestEnd,
		},
	];

	return (
		<AnimatedPage className="h-full flex flex-col gap-6">
			<div className="flex flex-col gap-2">
				<div className="flex flex-wrap items-end gap-3">
					{pickers.map(({ key, label, value, from, to }) => (
						<div key={key} className="flex flex-col gap-1 w-full sm:w-52">
							<span className="text-sm text-muted-foreground">{t(label)}</span>
							<DatePicker
								value={value}
								onChange={(date) => setDates({ [key]: date })}
								placeholder={t("insights-pick-date")}
								dateFormat="yyyy-MM-dd"
								fromDate={from}
								toDate={to}
							/>
						</div>
					))}
					{(start || end) && (
						<Button
							variant="ghost"
							onClick={() => setDates({ start_date: undefined, end_date: undefined })}
						>
							<X className="h-4 w-4" />
							{t("insights-clear-dates")}
						</Button>
					)}
				</div>
				<p className="text-xs text-muted-foreground">{t("insights-range-hint")}</p>
			</div>
			<Tabs
				value={tab}
				// Keep the date filter (query string) when switching tabs
				onValueChange={(value) => navigate({ pathname: `/dashboard/insights/${value}`, search })}
				className="flex flex-col"
			>
				<TabsList>
					{Object.keys(TABS).map((name) => (
						<TabsTrigger key={name} value={name}>
							{t(`insights-tab-${name}`)}
						</TabsTrigger>
					))}
				</TabsList>
				{/* Only the active tab is mounted, so each tab fetches its own data when opened */}
				<TabsContent value={tab}>
					<Tab range={range} />
				</TabsContent>
			</Tabs>
		</AnimatedPage>
	);
};
