import dayjs, { type Dayjs } from "dayjs";
import type { TFunction } from "i18next";
import * as z from "zod";

interface ContestLike {
	start_date: string | Dayjs;
	end_date: string | Dayjs;
}

export function* getContestDays(contest: ContestLike): Generator<Dayjs> {
	const startDate = dayjs(contest.start_date).startOf("day");
	const endDate = dayjs(contest.end_date).endOf("day");
	let currentDate = startDate;
	while (currentDate.isBefore(endDate)) {
		yield currentDate;
		currentDate = currentDate.add(1, "day");
	}
}

/** Validation of a new contest's join code */
export const contestCodeSchema = (t: TFunction) =>
	z.string().min(1, t("contest-code-required-error")).min(6, t("contest-code-invalid-error"));
