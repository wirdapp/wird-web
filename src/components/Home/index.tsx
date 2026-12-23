import type React from "react";
import { useInsights } from "../../services/insights/queries";
import type { InsightsMembersResponse, InsightsOverview } from "../../types";
import { AnimatedPage } from "../../ui/animated-page";
import { useDashboardData } from "../../util/routes-data";
import { getFullName } from "../../util/user-utils";
import { ContestDetailsBox } from "../Competition/contest-details-box";
import HomeBanner from "./HomeBanner";
import TopRanks from "./TopRanks";

function Home(): React.ReactElement {
	const { currentUser, currentContest } = useDashboardData();

	// Same numbers as the Insights page: the participants count and the ranking come from there.
	const { data: overview, isLoading: overviewLoading } = useInsights<InsightsOverview>("overview");
	const { data: membersData, isLoading: topMembersLoading } = useInsights<InsightsMembersResponse>(
		"members",
		{ ordering: "-total_points", page_size: 3 },
	);

	// Members without points have no rank and are not part of the top 3
	const topMembers = membersData?.results.filter((member) => member.rank !== null) ?? [];

	return (
		<AnimatedPage className="flex flex-col justify-center items-start gap-4 min-[900px]:gap-8">
			<HomeBanner name={getFullName(currentUser)} />
			{currentContest && <ContestDetailsBox />}
			<TopRanks
				participantsCount={overview?.members.total_participants}
				participantsLoading={overviewLoading}
				topMembers={topMembers}
				topMembersLoading={topMembersLoading}
			/>
		</AnimatedPage>
	);
}

export default Home;
