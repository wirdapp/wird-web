// @ts-expect-error - uuid types not installed
import { v4 as uuidv4 } from "uuid";
import { FieldTypes } from "../../../services/contest-criteria/consts";
import type { CriterionOption } from "../../../types";

// Limits the backend validates on write
export const MIN_OPTIONS = 2;
export const MAX_OPTIONS = 12;
export const MAX_OPTION_LABEL_LENGTH = 500; // production has existing labels up to 284 characters
export const MAX_OPTION_POINTS = 1000;

/** Radio and multiple choices criteria are scored per option */
export const hasOptions = (resourcetype?: string): boolean =>
	resourcetype === FieldTypes.Radio || resourcetype === FieldTypes.MultipleChoices;

export const newOption = (): CriterionOption => ({
	id: uuidv4(),
	label: "",
	is_correct: false,
	points: 0,
});

/** Legacy criteria only mark options as correct, none of their options has points */
export const isLegacyOptions = (options?: CriterionOption[]): boolean =>
	!!options?.length && !options.some((option) => typeof option.points === "number");

/** Legacy options become per option points: the criterion's points for a correct option, else 0 */
export const toOptionPoints = (
	options: CriterionOption[],
	criterionPoints: number,
): CriterionOption[] =>
	options.map((option) => ({ ...option, points: option.is_correct ? criterionPoints : 0 }));

/** The most a member can get: radio = the best option, multiple choices = all positive options */
export const getMaxPoints = (resourcetype: string, options: CriterionOption[]): number => {
	const points = options.map((option) => Number(option.points) || 0);
	if (resourcetype === FieldTypes.Radio) return Math.max(0, ...points);
	return points.filter((p) => p > 0).reduce((sum, p) => sum + p, 0);
};

/** Translation key of the first problem with the options, or null when they can be saved */
export const getOptionsError = (options: CriterionOption[] = []): string | null => {
	if (options.length < MIN_OPTIONS) return "options-min-required";
	if (
		options.some(
			(option) =>
				!Number.isInteger(option.points) || Math.abs(option.points as number) > MAX_OPTION_POINTS,
		)
	) {
		return "option-points-invalid";
	}
	if (!options.some((option) => (option.points as number) > 0)) {
		return "option-points-positive-required";
	}
	return null;
};
