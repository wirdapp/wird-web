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

export interface AIMessage {
	id: UUID;
	role: AIMessageRole;
	/** Plain text for user messages, markdown for assistant messages */
	content: string;
	created_at: string;
	/** Null for the assistant. The thread is shared, so user messages show who wrote them */
	author: AIMessageAuthor | null;
	/** Always null for now (a later feature adds proposal cards) */
	proposal: unknown | null;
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
