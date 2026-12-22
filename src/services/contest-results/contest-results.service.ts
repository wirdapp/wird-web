import type {
	CreateExportJobData,
	ExportJob,
	PointRecord,
	PointRecordCreateData,
	PointRecordUpdateData,
} from "../../types";
import { BaseService } from "../base.service";

class ContestResultsServiceClass extends BaseService {
	async getMemberDaySubmissions(params: {
		userId: string;
		date: string;
		contestId?: string;
	}): Promise<PointRecord[]> {
		const { userId, date, contestId } = params;
		const cid = this.getContestId(contestId);
		const res = await this.axios.get<PointRecord[]>(
			`/admin_panel/${cid}/point_records/${userId}/${date}/`,
		);
		return res.data;
	}

	async createPointRecord(params: {
		userId: string;
		date: string;
		contestId?: string;
		data: PointRecordCreateData;
	}): Promise<PointRecord> {
		const { userId, date, contestId, data } = params;
		const cid = this.getContestId(contestId);
		const res = await this.axios.post<PointRecord>(
			`/admin_panel/${cid}/point_records/${userId}/${date}/`,
			data,
		);
		return res.data;
	}

	async updatePointRecord(params: {
		recordId: string;
		userId: string;
		date: string;
		contestId?: string;
		data: PointRecordUpdateData;
	}): Promise<PointRecord> {
		const { recordId, userId, date, contestId, data } = params;
		const cid = this.getContestId(contestId);
		const res = await this.axios.patch<PointRecord>(
			`/admin_panel/${cid}/point_records/${userId}/${date}/${recordId}/`,
			data,
		);
		return res.data;
	}

	async listExportJobs(params: { contestId?: string } = {}): Promise<ExportJob[]> {
		const cid = this.getContestId(params.contestId);
		const res = await this.axios.get<ExportJob[]>(`/admin_panel/${cid}/export_results/`);
		return res.data;
	}

	async createExportJob(params: {
		data: CreateExportJobData;
		contestId?: string;
	}): Promise<{ message?: string; data: ExportJob }> {
		const { data, contestId } = params;
		const cid = this.getContestId(contestId);
		const res = await this.axios.post(`/admin_panel/${cid}/export_results/`, data);
		return { message: res.data.message, data: res.data.data };
	}

	async getExportJob(params: { jobId: string; contestId?: string }): Promise<ExportJob> {
		const { jobId, contestId } = params;
		const cid = this.getContestId(contestId);
		const res = await this.axios.get<ExportJob>(`/admin_panel/${cid}/export_results/${jobId}/`);
		return res.data;
	}

	async deleteExportJob(params: { jobId: string; contestId?: string }): Promise<void> {
		const { jobId, contestId } = params;
		const cid = this.getContestId(contestId);
		await this.axios.delete(`/admin_panel/${cid}/export_results/${jobId}/`);
	}
}

export const ContestResultsService = new ContestResultsServiceClass();
export { ContestResultsServiceClass };
