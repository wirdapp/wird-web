import type React from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useLocation, useNavigate, useParams } from "react-router";
import { Result } from "@/components/ui/result";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatedPage } from "../../ui/animated-page";
import { isAtLeastAdmin } from "../../util/roles";
import { useDashboardData } from "../../util/routes-data";
import { CountriesTab } from "./countries-tab";
import { CriteriaTab } from "./criteria-tab";
import { DateRangeFilter } from "./date-range-filter";
import { GroupsTab } from "./groups-tab";
import { MembersTab } from "./members-tab";
import { OverviewTab } from "./overview-tab";
import { useInsightsRange } from "./use-insights-range";

const TABS = ["overview", "members", "criteria", "groups", "countries"] as const;

export const Insights: React.FC = () => {
	const { t } = useTranslation();
	const { tab } = useParams<{ tab: string }>();
	const navigate = useNavigate();
	const location = useLocation();
	const { currentUser } = useDashboardData();
	const { range, setRange } = useInsightsRange();

	if (!isAtLeastAdmin(currentUser?.role)) {
		return <Result status="error" title={t("forbidden")} subTitle={t("notAdmin")} />;
	}

	if (!TABS.includes(tab as (typeof TABS)[number])) {
		return (
			<Navigate
				to={{ pathname: "/dashboard/insights/overview", search: location.search }}
				replace
			/>
		);
	}

	// Keep the date filter (query string) when switching tabs
	const onTabChange = (value: string): void => {
		navigate({ pathname: `/dashboard/insights/${value}`, search: location.search });
	};

	return (
		<AnimatedPage className="h-full flex flex-col gap-6">
			<div className="flex flex-col gap-2">
				<DateRangeFilter range={range} onChange={setRange} />
				<p className="text-xs text-muted-foreground">{t("insights-range-hint")}</p>
			</div>
			<Tabs value={tab} onValueChange={onTabChange} className="flex flex-col">
				<TabsList>
					{TABS.map((name) => (
						<TabsTrigger key={name} value={name}>
							{t(`insights-tab-${name}`)}
						</TabsTrigger>
					))}
				</TabsList>
				{/* Only the active tab is mounted, so each tab fetches its own data when opened */}
				<TabsContent value="overview">
					<OverviewTab range={range} />
				</TabsContent>
				<TabsContent value="members">
					<MembersTab range={range} />
				</TabsContent>
				<TabsContent value="criteria">
					<CriteriaTab range={range} />
				</TabsContent>
				<TabsContent value="groups">
					<GroupsTab range={range} />
				</TabsContent>
				<TabsContent value="countries">
					<CountriesTab range={range} />
				</TabsContent>
			</Tabs>
		</AnimatedPage>
	);
};
