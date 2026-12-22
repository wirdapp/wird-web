const aiI18nEn = {
	"ai-chat-title": "AI assistant",
	"ai-chat-subtitle":
		"Ask questions about your contest data, or ask for new criteria. The assistant never changes anything by itself: you review its proposals and apply them.",

	// Daily message limit
	"ai-chat-usage-left": "{{remaining}} of {{limit}} messages left today",
	"ai-chat-usage-resets": "The limit resets on {{time}}",
	"ai-chat-usage-link": "Open the AI assistant",

	// Empty state
	"ai-chat-empty-title": "Ask the assistant about your contest",
	"ai-chat-empty-hint": "Pick an example question or write your own.",
	"ai-chat-example-leader": "Who is leading the contest?",
	"ai-chat-example-criterion": "Which criterion has the lowest completion rate?",
	"ai-chat-example-countries": "How many members per country?",
	"ai-chat-example-groups": "Which group has the highest average points?",
	"ai-chat-example-propose": "Add a criterion for reading Quran pages",

	// Messages
	"ai-chat-assistant": "AI assistant",
	"ai-chat-thinking": "Thinking...",
	"ai-chat-messages-label": "Conversation",

	// Composer
	"ai-chat-input-label": "Your message",
	"ai-chat-input-placeholder": "Ask about members, groups, criteria or points...",
	"ai-chat-input-hint": "Press Enter to send, Shift+Enter for a new line.",
	"ai-chat-send": "Send",
	"ai-chat-counter": "{{length}} / {{max}}",

	// Loading and error states
	"ai-chat-load-error-title": "Could not load the conversation",
	"ai-chat-load-error-generic": "Something went wrong while loading the conversation.",
	"ai-chat-retry": "Try again",
	"ai-chat-error-quota":
		"All {{limit}} messages for today have been used. You can ask again after {{time}}.",
	"ai-chat-error-throttle": "You are sending messages too fast. Wait a moment and try again.",
	"ai-chat-error-unavailable":
		"The assistant is unavailable right now. Your message wasn't counted, so you can try again.",
	"ai-chat-error-not-configured": "The AI assistant isn't set up on this server yet.",
	"ai-chat-error-forbidden": "You don't have permission to use the AI assistant.",
	"ai-chat-error-generic": "Something went wrong. Your message wasn't sent, please try again.",

	// Criteria proposals (cards under the assistant's answers)
	"ai-chat-proposal-title": "Proposed criteria",
	"ai-chat-proposal-status-pending": "Pending",
	"ai-chat-proposal-status-applied": "Applied",
	"ai-chat-proposal-status-dismissed": "Dismissed",
	"ai-chat-proposal-points": "Points: {{points}}",
	"ai-chat-proposal-new-section": "New section",
	"ai-chat-proposal-detail-number": "Number from {{min}} to {{max}}",
	"ai-chat-proposal-detail-checkbox": "Checked: {{checked}} / Unchecked: {{unchecked}}",
	"ai-chat-proposal-detail-multiline": "Multi-line answer",
	"ai-chat-proposal-detail-singleline": "Single-line answer",
	"ai-chat-proposal-detail-radio": "Choose one option",
	"ai-chat-proposal-detail-multi": "Choose any options",
	"ai-chat-proposal-detail-partial": "Partial points allowed",
	"ai-chat-proposal-detail-radio-points": "Pick one option, you get its points",
	"ai-chat-proposal-detail-multi-points": "Pick several options, their points are added up",
	"ai-chat-proposal-correct": "Correct answer",
	"ai-chat-proposal-apply_one": "Apply 1 criterion",
	"ai-chat-proposal-apply_other": "Apply {{count}} criteria",
	"ai-chat-proposal-applying": "Applying...",
	"ai-chat-proposal-dismiss": "Dismiss",
	"ai-chat-proposal-superseded": "Superseded by a newer proposal.",
	"ai-chat-proposal-created_one": "1 criterion created",
	"ai-chat-proposal-created_other": "{{count}} criteria created",
	"ai-chat-proposal-apply-edits_one": "Apply 1 edit",
	"ai-chat-proposal-apply-edits_other": "Apply {{count}} edits",
	"ai-chat-proposal-apply-mixed": "Apply ({{created}} new, {{edited}} edited)",
	"ai-chat-proposal-edited_one": "1 criterion edited",
	"ai-chat-proposal-edited_other": "{{count}} criteria edited",
	"ai-chat-proposal-applied-mixed": "{{created}} new, {{edited}} edited",
	"ai-chat-proposal-badge-new": "New",
	"ai-chat-proposal-badge-edit": "Edit",
	"ai-chat-proposal-changed-to": "changed to",
	"ai-chat-proposal-value-none": "None",
	"ai-chat-proposal-field-label": "Name",
	"ai-chat-proposal-field-description": "Description",
	"ai-chat-proposal-field-points": "Points",
	"ai-chat-proposal-field-lower-bound": "Lowest value",
	"ai-chat-proposal-field-upper-bound": "Highest value",
	"ai-chat-proposal-field-checked": "Checked label",
	"ai-chat-proposal-field-unchecked": "Unchecked label",
	"ai-chat-proposal-field-answer": "Answer",
	"ai-chat-proposal-field-visible": "Visible",
	"ai-chat-proposal-field-active": "Active",
	"ai-chat-proposal-field-activate-dates": "Activation dates",
	"ai-chat-proposal-field-deactivate-dates": "Deactivation dates",
	"ai-chat-proposal-field-section": "Section",
	"ai-chat-proposal-field-options": "Options",
	"ai-chat-proposal-option-added": "New",
	"ai-chat-proposal-option-changed": "Changed",
	"ai-chat-proposal-option-removed": "Removed",
	"ai-chat-proposal-edit-hint":
		"Only future submissions are affected. Scores already saved don't change.",
	"ai-chat-proposal-applied-by": "Applied by {{name}} on {{time}}",
	"ai-chat-proposal-open-criteria": "Open the criteria page",
	"ai-chat-proposal-dismissed-note": "This proposal was dismissed.",
	"ai-chat-proposal-show-items": "Show the criteria",
	"ai-chat-proposal-error-stale":
		"The contest changed after this proposal was made, so nothing was applied. Ask the assistant to propose again.",
	"ai-chat-proposal-error-item": "Criterion {{number}} ({{label}}): {{message}}",
	"ai-chat-proposal-error-missing": "this criterion no longer exists in the contest",
	"ai-chat-proposal-error-changed": "this criterion changed after the proposal was made",
	"ai-chat-proposal-error-conflict":
		"Someone else already changed this proposal. The conversation was refreshed.",
	"ai-chat-proposal-error-network":
		"Could not reach the server. Check your connection and try again.",
	"ai-chat-proposal-error-generic": "Something went wrong, please try again.",
};

export default aiI18nEn;
