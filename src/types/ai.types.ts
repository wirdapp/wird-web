import type { UUID } from "./api.types";

// Types of the contest AI assistant endpoints: /admin_panel/<contest_id>/ai/...

/** Daily message quota of the contest */
export interface AIUsage {
	used: number;
	limit: number;
	remaining: number;
	/** Next UTC midnight (ISO 8601) */
	resets_at: string;
	/** False when the server has no API key */
	enabled: boolean;
}

export interface AIProposalSection {
	/** Null when applying the proposal creates the section */
	id: UUID | null;
	label: string;
}

export interface AIProposalOption {
	id: string;
	label: string;
	points: number;
}

/** A criterion with the field names of the criteria endpoints (lower_bound, options, ...) */
export interface AIProposalCriterion {
	resourcetype: string;
	label?: string;
	options?: AIProposalOption[];
	[field: string]: unknown;
}

export interface AIProposalItem {
	action: "create" | "update";
	section: AIProposalSection;
	/** A new criterion, or only the changed fields of an edit */
	criterion: AIProposalCriterion;
	/** Edits only: the current label of the criterion */
	label?: string;
	/** Edits only: the previous values of the changed fields, `section` when the criterion moves */
	before?: Record<string, unknown> & { section?: AIProposalSection };
}

export interface AIProposal {
	status: "pending" | "applied" | "dismissed";
	items: AIProposalItem[];
}

export interface AIMessage {
	id: UUID;
	role: "user" | "assistant";
	/** Plain text for user messages, markdown for assistant messages */
	content: string;
	created_at: string;
	/** Null for the assistant. The thread is shared by the admins of the contest */
	author: { username: string; first_name: string; last_name: string } | null;
	proposal: AIProposal | null;
}

export interface AIMessagesResponse {
	/** Oldest first */
	results: AIMessage[];
}
