import type React from "react";
import { useTranslation } from "react-i18next";
import { Navigate, useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AnimatedPage } from "../../ui/animated-page";
import { CountriesTab } from "./countries-tab";
import { CriteriaTab } from "./criteria-tab";
import { DateRangeFilter } from "./date-range-filter";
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
	// The date filter lives in the URL so every tab shares it.
	const [searchParams] = useSearchParams();
	const range = {
		start_date: searchParams.get("start_date") ?? undefined,
		end_date: searchParams.get("end_date") ?? undefined,
	};

	if (!Object.keys(TABS).includes(tab)) {
		return <Navigate to={{ pathname: "/dashboard/insights/overview", search }} replace />;
	}
	const Tab = TABS[tab as keyof typeof TABS];

	return (
		<AnimatedPage className="h-full flex flex-col gap-6">
			<DateRangeFilter range={range} />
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
