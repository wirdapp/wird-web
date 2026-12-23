import type { AIMessagesResponse, AIUsage } from "../../types";
import { BaseService } from "../base.service";

class AIServiceClass extends BaseService {
	private url(path: string): string {
		return `/admin_panel/${this.getContestId()}/ai/${path}`;
	}

	async getUsage(): Promise<AIUsage> {
		return (await this.axios.get<AIUsage>(this.url("usage/"))).data;
	}

	async getMessages(): Promise<AIMessagesResponse> {
		return (await this.axios.get<AIMessagesResponse>(this.url("messages/"))).data;
	}

	async sendMessage(message: string): Promise<void> {
		await this.axios.post(this.url("chat/"), { message });
	}

	/** Apply creates and edits the criteria of the proposal on an assistant message */
	async resolveProposal(messageId: string, action: "apply" | "dismiss"): Promise<void> {
		await this.axios.post(this.url(`messages/${messageId}/proposal/${action}/`));
	}
}

export const AIService = new AIServiceClass();
export { AIServiceClass };
