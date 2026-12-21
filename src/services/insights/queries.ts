import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import type { InsightsDateRange, InsightsMembersQuery } from "../../types";
import { getCurrentContestId } from "../contests/utils";
import { InsightsService } from "./insights.service";

export const insightsKeys = {
	all: ["insights"] as const,
	overview: (contestId: string | undefined, range: InsightsDateRange) =>
		[...insightsKeys.all, "overview", { contestId, ...range }] as const,
	members: (contestId: string | undefined, query: InsightsMembersQuery) =>
		[...insightsKeys.all, "members", { contestId, ...query }] as const,
	member: (contestId: string | undefined, memberId: string, range: InsightsDateRange) =>
		[...insightsKeys.all, "member", { contestId, memberId, ...range }] as const,
	criteria: (contestId: string | undefined, range: InsightsDateRange) =>
		[...insightsKeys.all, "criteria", { contestId, ...range }] as const,
	groups: (contestId: string | undefined, range: InsightsDateRange) =>
		[...insightsKeys.all, "groups", { contestId, ...range }] as const,
	countries: (contestId: string | undefined, range: InsightsDateRange) =>
		[...insightsKeys.all, "countries", { contestId, ...range }] as const,
};

// Do not retry client errors (400/403/404/429): the backend throttles stats requests.
const retry = (failureCount: number, error: Error) =>
	!(isAxiosError(error) && error.response && error.response.status < 500) && failureCount < 1;

export function useInsightsOverview(range: InsightsDateRange, contestId?: string) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: insightsKeys.overview(cid, range),
		queryFn: () => InsightsService.getOverview({ ...range, contestId: cid }),
		enabled: !!cid,
		retry,
	});
}

export function useInsightsMembers(query: InsightsMembersQuery, contestId?: string) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: insightsKeys.members(cid, query),
		queryFn: () => InsightsService.getMembers({ ...query, contestId: cid }),
		enabled: !!cid,
		placeholderData: keepPreviousData,
		retry,
	});
}

export function useInsightsMember(
	memberId: string | undefined,
	range: InsightsDateRange,
	contestId?: string,
) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: insightsKeys.member(cid, memberId ?? "", range),
		queryFn: () => InsightsService.getMember({ ...range, memberId: memberId!, contestId: cid }),
		enabled: !!cid && !!memberId,
		retry,
	});
}

export function useInsightsCriteria(range: InsightsDateRange, contestId?: string) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: insightsKeys.criteria(cid, range),
		queryFn: () => InsightsService.getCriteria({ ...range, contestId: cid }),
		enabled: !!cid,
		retry,
	});
}

export function useInsightsGroups(range: InsightsDateRange, contestId?: string) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: insightsKeys.groups(cid, range),
		queryFn: () => InsightsService.getGroups({ ...range, contestId: cid }),
		enabled: !!cid,
		retry,
	});
}

export function useInsightsCountries(range: InsightsDateRange, contestId?: string) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: insightsKeys.countries(cid, range),
		queryFn: () => InsightsService.getCountries({ ...range, contestId: cid }),
		enabled: !!cid,
		retry,
	});
}
