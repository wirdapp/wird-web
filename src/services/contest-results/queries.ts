import { type UseQueryOptions, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
	CreateExportJobData,
	PointRecord,
	PointRecordCreateData,
	PointRecordUpdateData,
} from "../../types";
import { getCurrentContestId } from "../contests/utils";
import { insightsKeys } from "../insights/queries";
import { ContestResultsService } from "./contest-results.service";

export const contestResultsKeys = {
	all: ["contestResults"] as const,
	memberDaySubmissions: (contestId: string | undefined, userId: string, date: string) =>
		[...contestResultsKeys.all, "memberDaySubmissions", { contestId, userId, date }] as const,
	exportJobs: (contestId: string | undefined) =>
		[...contestResultsKeys.all, "exportJobs", { contestId }] as const,
	exportJob: (contestId: string | undefined, jobId: string) =>
		[...contestResultsKeys.all, "exportJob", { contestId, jobId }] as const,
};

export function useMemberDaySubmissions(
	userId: string | undefined,
	date: string | undefined,
	contestId?: string,
	options: Omit<UseQueryOptions<PointRecord[], Error>, "queryKey" | "queryFn" | "enabled"> = {},
) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: contestResultsKeys.memberDaySubmissions(cid, userId ?? "", date ?? ""),
		queryFn: () =>
			ContestResultsService.getMemberDaySubmissions({
				userId: userId!,
				date: date!,
				contestId: cid,
			}),
		enabled: !!cid && !!userId && !!date,
		...options,
	});
}

export function useCreatePointRecord() {
	const queryClient = useQueryClient();
	const contestId = getCurrentContestId();

	return useMutation({
		mutationFn: ({
			userId,
			date,
			data,
		}: {
			userId: string;
			date: string;
			data: PointRecordCreateData;
		}) =>
			ContestResultsService.createPointRecord({
				userId,
				date,
				contestId,
				data,
			}),
		onSuccess: (_, { userId, date }) => {
			queryClient.invalidateQueries({
				queryKey: contestResultsKeys.memberDaySubmissions(contestId, userId, date),
			});
			// Insights shows these points too: refresh it
			queryClient.invalidateQueries({ queryKey: insightsKeys.all });
		},
	});
}

export function useUpdatePointRecord() {
	const queryClient = useQueryClient();
	const contestId = getCurrentContestId();

	return useMutation({
		mutationFn: ({
			recordId,
			userId,
			date,
			data,
		}: {
			recordId: string;
			userId: string;
			date: string;
			data: PointRecordUpdateData;
		}) =>
			ContestResultsService.updatePointRecord({
				recordId,
				userId,
				date,
				contestId,
				data,
			}),
		onSuccess: (_, { userId, date }) => {
			queryClient.invalidateQueries({
				queryKey: contestResultsKeys.memberDaySubmissions(contestId, userId, date),
			});
			// Insights shows these points too: refresh it
			queryClient.invalidateQueries({ queryKey: insightsKeys.all });
		},
	});
}

export function useExportJobs(contestId?: string) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: contestResultsKeys.exportJobs(cid),
		queryFn: () => ContestResultsService.listExportJobs({ contestId: cid }),
		enabled: !!cid,
	});
}

export function useExportJob(jobId: string | null, contestId?: string) {
	const cid = contestId ? String(contestId) : getCurrentContestId();
	return useQuery({
		queryKey: contestResultsKeys.exportJob(cid, jobId ?? ""),
		queryFn: () => ContestResultsService.getExportJob({ jobId: jobId!, contestId: cid }),
		enabled: !!cid && !!jobId,
		refetchInterval: (query) => {
			const status = query.state.data?.status;
			if (status === "pending" || status === "processing") return 2000;
			return false;
		},
	});
}

export function useDeleteExportJob() {
	const queryClient = useQueryClient();
	const contestId = getCurrentContestId();

	return useMutation({
		mutationFn: (jobId: string) => ContestResultsService.deleteExportJob({ jobId, contestId }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: contestResultsKeys.exportJobs(contestId),
			});
		},
	});
}

export function useCreateExportJob() {
	const queryClient = useQueryClient();
	const contestId = getCurrentContestId();

	return useMutation({
		mutationFn: (data: CreateExportJobData) =>
			ContestResultsService.createExportJob({ data, contestId }),
		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: contestResultsKeys.exportJobs(contestId),
			});
		},
	});
}
