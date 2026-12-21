const aiI18nEn = {
	"ai-chat-title": "AI assistant",
	"ai-chat-subtitle":
		"Ask questions about your contest data. The assistant only reads your statistics and can't change anything.",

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
};

export default aiI18nEn;
