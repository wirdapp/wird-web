import type { Role, UUID } from "./api.types";

// The parts of the GET /admin_panel/<contest_id>/stats/... responses that the app reads.

/** Optional date filter shared by every stats endpoint (YYYY-MM-DD, inclusive) */
export interface InsightsDateRange {
	start_date?: string;
	end_date?: string;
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
	submissions: { total: number };
	points: { total: number; average_per_participant: number };
	daily: { date: string; submissions: number; active_members: number }[];
}

export interface InsightsMember {
	/** ContestPerson id */
	id: UUID;
	username: string;
	first_name: string;
	last_name: string;
	/** ISO alpha-2 code, null when unknown */
	country: string | null;
	total_points: number;
	/** null for members without points in the range */
	rank: number | null;
	submissions_count: number;
	active_days: number;
	last_submission_date: string | null;
	groups: { id: UUID; name: string }[];
}

export interface InsightsMembersResponse {
	count: number;
	results: InsightsMember[];
}

export interface InsightsMemberDetail {
	member: InsightsMember;
	per_criterion: {
		criterion_id: UUID;
		label: string;
		section_label: string;
		submissions: number;
		total_points: number;
		max_points: number;
	}[];
	daily: { date: string; points: number }[];
}

export interface InsightsCriterion {
	id: UUID;
	label: string;
	section_id: UUID;
	section_label: string;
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
