import type { AIChatResponse, AIMessagesResponse, AIProposalResponse, AIUsage } from "../../types";
import { BaseService } from "../base.service";

const MESSAGES_LIMIT = 50;

class AIServiceClass extends BaseService {
	async getUsage(contestId?: string): Promise<AIUsage> {
		const cid = this.getContestId(contestId);
		const res = await this.axios.get<AIUsage>(`/admin_panel/${cid}/ai/usage/`);
		return res.data;
	}

	/** Latest messages of the shared contest thread, oldest first */
	async getMessages(contestId?: string): Promise<AIMessagesResponse> {
		const cid = this.getContestId(contestId);
		const res = await this.axios.get<AIMessagesResponse>(`/admin_panel/${cid}/ai/messages/`, {
			params: { limit: MESSAGES_LIMIT },
		});
		return res.data;
	}

	async sendMessage(params: { message: string; contestId?: string }): Promise<AIChatResponse> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.post<AIChatResponse>(`/admin_panel/${cid}/ai/chat/`, {
			message: params.message,
		});
		return res.data;
	}

	/** Creates the criteria (and their new sections) of the proposal on the assistant message */
	async applyProposal(params: {
		messageId: string;
		contestId?: string;
	}): Promise<AIProposalResponse> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.post<AIProposalResponse>(
			`/admin_panel/${cid}/ai/messages/${params.messageId}/proposal/apply/`,
		);
		return res.data;
	}

	async dismissProposal(params: {
		messageId: string;
		contestId?: string;
	}): Promise<AIProposalResponse> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.post<AIProposalResponse>(
			`/admin_panel/${cid}/ai/messages/${params.messageId}/proposal/dismiss/`,
		);
		return res.data;
	}
}

export const AIService = new AIServiceClass();
export { AIServiceClass };
