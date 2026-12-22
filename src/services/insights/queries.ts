import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import axios from "../../util/axios";
import { getCurrentContestId } from "../contests/utils";

/** Invalidate this after points change. */
export const insightsKey = ["insights"];

/** GET /admin_panel/<contest_id>/stats/<path>/ for the current contest. Without a path nothing is fetched. */
export function useInsights<T>(path: string | undefined, params?: object, keepPrevious = false) {
	const contestId = getCurrentContestId();
	return useQuery({
		queryKey: [...insightsKey, contestId, path, params],
		queryFn: async () =>
			(await axios.get<T>(`/admin_panel/${contestId}/stats/${path}/`, { params })).data,
		enabled: !!contestId && !!path,
		placeholderData: keepPrevious ? keepPreviousData : undefined,
		// Client errors (403, 404, 429) do not go away by asking again, and stats requests are throttled
		retry: (failures, error) =>
			failures < 1 && !(isAxiosError(error) && error.response && error.response.status < 500),
	});
}
