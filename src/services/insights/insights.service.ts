import type {
	InsightsCountry,
	InsightsCriterion,
	InsightsDateRange,
	InsightsGroup,
	InsightsMemberDetail,
	InsightsMembersQuery,
	InsightsMembersResponse,
	InsightsOverview,
} from "../../types";
import { BaseService } from "../base.service";

type RangeParams = InsightsDateRange & { contestId?: string };

class InsightsServiceClass extends BaseService {
	private rangeParams({ startDate, endDate }: InsightsDateRange) {
		return { start_date: startDate || undefined, end_date: endDate || undefined };
	}

	async getOverview(params: RangeParams = {}): Promise<InsightsOverview> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.get<InsightsOverview>(`/admin_panel/${cid}/stats/overview/`, {
			params: this.rangeParams(params),
		});
		return res.data;
	}

	async getMembers(
		params: InsightsMembersQuery & { contestId?: string } = {},
	): Promise<InsightsMembersResponse> {
		const { contestId, search, ordering, group, page, pageSize } = params;
		const cid = this.getContestId(contestId);
		const res = await this.axios.get<InsightsMembersResponse>(
			`/admin_panel/${cid}/stats/members/`,
			{
				params: {
					...this.rangeParams(params),
					search: search || undefined,
					ordering,
					group,
					page,
					page_size: pageSize,
				},
			},
		);
		return res.data;
	}

	async getMember(params: RangeParams & { memberId: string }): Promise<InsightsMemberDetail> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.get<InsightsMemberDetail>(
			`/admin_panel/${cid}/stats/members/${params.memberId}/`,
			{ params: this.rangeParams(params) },
		);
		return res.data;
	}

	async getCriteria(params: RangeParams = {}): Promise<InsightsCriterion[]> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.get<InsightsCriterion[]>(`/admin_panel/${cid}/stats/criteria/`, {
			params: this.rangeParams(params),
		});
		return res.data;
	}

	async getGroups(params: RangeParams = {}): Promise<InsightsGroup[]> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.get<InsightsGroup[]>(`/admin_panel/${cid}/stats/groups/`, {
			params: this.rangeParams(params),
		});
		return res.data;
	}

	async getCountries(params: RangeParams = {}): Promise<InsightsCountry[]> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.get<InsightsCountry[]>(`/admin_panel/${cid}/stats/countries/`, {
			params: this.rangeParams(params),
		});
		return res.data;
	}
}

export const InsightsService = new InsightsServiceClass();
export { InsightsServiceClass };
