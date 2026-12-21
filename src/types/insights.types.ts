import type { Role, UUID } from "./api.types";

// Types for the contest "Insights" (stats) endpoints: GET /admin_panel/<contest_id>/stats/...

/** Optional date filter shared by every stats endpoint (YYYY-MM-DD, inclusive) */
export interface InsightsDateRange {
	startDate?: string;
	endDate?: string;
}

export interface InsightsDailyPoint {
	date: string;
	submissions: number;
	points: number;
	active_members: number;
}

export interface InsightsOverview {
	range: { start_date: string; end_date: string };
	members: {
		total_participants: number;
		by_role: { role: Role; count: number }[];
		pending: number;
		active_last_7_days: number;
		active_last_30_days: number;
	};
	submissions: { total: number; last_7_days: number };
	points: { total: number; average_per_participant: number };
	daily: InsightsDailyPoint[];
}

export interface InsightsMemberGroup {
	id: UUID;
	name: string;
}

export interface InsightsMember {
	/** ContestPerson id */
	id: UUID;
	person_id: UUID;
	username: string;
	first_name: string;
	last_name: string;
	/** ISO alpha-2 code, null when unknown */
	country: string | null;
	role: Role;
	total_points: number;
	/** null for members without points in the range */
	rank: number | null;
	submissions_count: number;
	active_days: number;
	last_submission_date: string | null;
	groups: InsightsMemberGroup[];
}

export type InsightsMembersOrdering =
	| "total_points"
	| "-total_points"
	| "username"
	| "-username"
	| "submissions_count"
	| "-submissions_count"
	| "last_submission_date"
	| "-last_submission_date";

export interface InsightsMembersQuery extends InsightsDateRange {
	search?: string;
	ordering?: InsightsMembersOrdering;
	group?: UUID;
	page?: number;
	pageSize?: number;
}

export interface InsightsMembersResponse {
	count: number;
	page: number;
	page_size: number;
	results: InsightsMember[];
}

export interface InsightsMemberCriterion {
	criterion_id: UUID;
	label: string;
	section_label: string;
	resourcetype: string;
	submissions: number;
	total_points: number;
	max_points: number;
}

export interface InsightsMemberDetail {
	member: InsightsMember;
	per_criterion: InsightsMemberCriterion[];
	daily: { date: string; points: number; submissions: number }[];
}

export interface InsightsCriterion {
	id: UUID;
	label: string;
	section_id: UUID;
	section_label: string;
	resourcetype: string;
	max_points: number;
	submissions_count: number;
	participants_count: number;
	/** 0..1 */
	completion_rate: number;
	total_points: number;
	average_points_per_submission: number;
}

export interface InsightsGroup {
	id: UUID;
	name: string;
	members_count: number;
	total_points: number;
	average_points_per_member: number;
	submissions_count: number;
	rank: number;
}

export interface InsightsCountry {
	/** ISO alpha-2 code, null = unknown */
	country: string | null;
	members_count: number;
	total_points: number;
}
