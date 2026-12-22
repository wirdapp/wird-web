import type { UUID } from "./api.types";

// Types for the contest AI assistant endpoints: /admin_panel/<contest_id>/ai/...

/** Daily message quota of the contest (only owner and super admins can read it) */
export interface AIUsage {
	used: number;
	/** Server setting, never hardcode it */
	limit: number;
	remaining: number;
	/** Next UTC midnight (ISO 8601, always ends with Z) */
	resets_at: string;
	/** False when the server has no API key: the chat answers 503 */
	enabled: boolean;
}

export interface AIMessageAuthor {
	person_id: UUID;
	username: string;
	first_name: string;
	last_name: string;
}

export type AIMessageRole = "user" | "assistant";

export type AIProposalStatus = "pending" | "applied" | "dismissed";

export interface AIProposalOption {
	id: UUID;
	label: string;
	/** `points > 0`. Proposals stored before per-option points only have this */
	is_correct: boolean;
	/** Points of this option (whole number, may be negative). Missing in legacy proposals */
	points?: number;
}

interface AIProposalCriterionBase {
	label: string;
	description: string;
	points: number;
}

// The criterion fields use the backend names (lower_bound, options, ...), which differ from the
// criteria types of api.types.ts. `resourcetype` is the CamelCase serializer name.
export interface AIProposalNumberCriterion extends AIProposalCriterionBase {
	resourcetype: "NumberCriterion";
	lower_bound: number;
	upper_bound: number;
}

export interface AIProposalCheckboxCriterion extends AIProposalCriterionBase {
	resourcetype: "CheckboxCriterion";
	/** Left out by the server when blank: show "Yes" and "No" instead */
	checked_label?: string;
	unchecked_label?: string;
}

export interface AIProposalRadioCriterion extends AIProposalCriterionBase {
	resourcetype: "RadioCriterion";
	options: AIProposalOption[];
}

export interface AIProposalMultiCheckboxCriterion extends AIProposalCriterionBase {
	resourcetype: "MultiCheckboxCriterion";
	options: AIProposalOption[];
	/** Legacy: the server stores `false` now and ignores it */
	partial_points?: boolean;
}

export interface AIProposalUserInputCriterion extends AIProposalCriterionBase {
	resourcetype: "UserInputCriterion";
	allow_multiline: boolean;
}

export type AIProposalCriterion =
	| AIProposalNumberCriterion
	| AIProposalCheckboxCriterion
	| AIProposalRadioCriterion
	| AIProposalMultiCheckboxCriterion
	| AIProposalUserInputCriterion;

/** A section as the proposal shows it. `id` is null when the section does not exist yet: applying the proposal creates it */
export interface AIProposalSection {
	id: UUID | null;
	label: string;
}

/** A new criterion. Proposals stored before editing existed have no `action`: they are creates */
export interface AIProposalCreateItem {
	action?: "create";
	section: AIProposalSection;
	criterion: AIProposalCriterion;
}

/** The fields of a criterion an edit can change, all optional (only the changed ones are sent) */
interface AIProposalCriterionFields {
	label: string;
	description: string;
	points: number;
	visible: boolean;
	active: boolean;
	/** `YYYY-MM-DD` */
	activate_on_dates: string[];
	deactivate_on_dates: string[];
	lower_bound: number;
	upper_bound: number;
	checked_label: string;
	unchecked_label: string;
	allow_multiline: boolean;
	/** The FULL new list, the ids of the options that stay are kept */
	options: AIProposalOption[];
}

/** The new values of ONLY the fields that change, the type itself never changes */
export type AIProposalCriterionChanges = Partial<AIProposalCriterionFields> & {
	resourcetype: AIProposalCriterion["resourcetype"];
};

/** The previous values of exactly the fields in `criterion`, plus the old section when it moves */
export type AIProposalCriterionBefore = Partial<AIProposalCriterionFields> & {
	section?: AIProposalSection;
};

/** An edit of an existing criterion of the contest */
export interface AIProposalUpdateItem {
	action: "update";
	criterion_id: UUID;
	/** The CURRENT label: the title of the card (the new one, if any, is in `criterion.label`) */
	label: string;
	/** Where the criterion is after the edit */
	section: AIProposalSection;
	criterion: AIProposalCriterionChanges;
	before: AIProposalCriterionBefore;
}

export type AIProposalItem = AIProposalCreateItem | AIProposalUpdateItem;

export interface AIProposalResult {
	/** One entry per item, `created[i]` belongs to `items[i]` (edits included) */
	created: {
		criterion_id: UUID;
		section_id: UUID;
		/** The new label for an edit */
		label: string;
		resourcetype: string;
		/** Missing in results stored before editing existed: a create */
		action?: "create" | "update";
	}[];
	sections_created: { id: UUID; label: string }[];
	/** ISO 8601 */
	applied_at: string;
	/** Username of the admin who applied it */
	applied_by: string;
}

export interface AIProposal {
	status: AIProposalStatus;
	/** Plain text */
	summary: string;
	/** In the order of the card */
	items: AIProposalItem[];
	/** Only set once the proposal is applied */
	result: AIProposalResult | null;
}

export interface AIProposalResponse {
	proposal: AIProposal;
}

export interface AIMessage {
	id: UUID;
	role: AIMessageRole;
	/** Plain text for user messages, markdown for assistant messages */
	content: string;
	created_at: string;
	/** Null for the assistant. The thread is shared, so user messages show who wrote them */
	author: AIMessageAuthor | null;
	/** Only assistant messages can carry a proposal of criteria */
	proposal: AIProposal | null;
}

export interface AIMessagesResponse {
	/** Oldest first */
	results: AIMessage[];
}

export interface AIChatResponse {
	user_message: AIMessage;
	assistant_message: AIMessage;
	usage: AIUsage;
}

/** Error body of the chat endpoint (`code` is missing on the generic throttle 429) */
export interface AIErrorBody {
	detail?: string;
	code?: "ai_quota_exceeded" | "ai_unavailable" | "ai_not_configured";
	usage?: AIUsage;
}

/** Error body of the apply and dismiss endpoints */
export interface AIProposalErrorBody {
	detail?: string;
	/** 409 when the proposal is already dismissed (apply) or applied (dismiss) */
	code?: "proposal_dismissed" | "proposal_applied";
	/** 400 when the contest changed since the proposal: nothing was created. `index` is 0-based */
	errors?: { index: number; errors: unknown }[];
}
