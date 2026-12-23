import type React from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import {
	FieldTypes,
	FieldTypesIcons,
	FieldTypesOptions,
} from "../../services/contest-criteria/consts";
import type { AIProposalCriterion, AIProposalOption } from "../../types";

// Every label, description and option below comes from the model: it is only rendered as plain
// React text, never as HTML or markdown.

interface OptionListProps {
	options: AIProposalOption[];
}

const formatOptionPoints = (points: number): string => (points > 0 ? `+${points}` : `${points}`);

/**
 * The correct options (points > 0) get a "✓" mark and a hidden "Correct answer" text, so colour is
 * not the only hint. Each one shows its points ("+3", "-1", "0").
 */
const OptionList: React.FC<OptionListProps> = ({ options }) => {
	const { t } = useTranslation();

	return (
		<ul className="flex flex-col gap-0.5">
			{options.map((option) => (
				<li key={option.id} className="flex gap-1.5 wrap-anywhere">
					<span
						aria-hidden="true"
						className={option.is_correct ? "font-bold text-green-700" : "invisible"}
					>
						✓
					</span>
					{option.is_correct && <span className="sr-only">{t("ai-chat-proposal-correct")}: </span>}
					<span
						dir="auto"
						className={option.is_correct ? "font-medium text-foreground" : undefined}
					>
						{option.label}
					</span>
					<span dir="ltr" aria-hidden="true" className="ms-auto whitespace-nowrap tabular-nums">
						{formatOptionPoints(option.points)}
					</span>
					<span className="sr-only">
						{t("ai-chat-proposal-points", { points: formatOptionPoints(option.points) })}
					</span>
				</li>
			))}
		</ul>
	);
};

/** The type specific detail of a criterion (one line, plus the options for the choice types). */
const CriterionDetail: React.FC<{ criterion: AIProposalCriterion }> = ({ criterion }) => {
	const { t } = useTranslation();

	switch (criterion.resourcetype) {
		case "NumberCriterion":
			return (
				<p>
					{t("ai-chat-proposal-detail-number", {
						min: criterion.lower_bound,
						max: criterion.upper_bound,
					})}
				</p>
			);
		case "CheckboxCriterion":
			return (
				<p dir="auto" className="wrap-anywhere">
					{t("ai-chat-proposal-detail-checkbox", {
						checked: criterion.checked_label || t("yes"),
						unchecked: criterion.unchecked_label || t("no"),
					})}
				</p>
			);
		case "RadioCriterion":
			return (
				<>
					<p>{t("ai-chat-proposal-detail-radio-points")}</p>
					<OptionList options={criterion.options} />
				</>
			);
		case "MultiCheckboxCriterion":
			return (
				<>
					<p>
						{t(
							criterion.partial_points
								? "ai-chat-proposal-detail-multi-points"
								: "ai-chat-proposal-detail-multi",
						)}
					</p>
					<OptionList options={criterion.options} />
				</>
			);
		case "UserInputCriterion":
			return (
				<p>
					{criterion.allow_multiline
						? t("ai-chat-proposal-detail-multiline")
						: t("ai-chat-proposal-detail-singleline")}
				</p>
			);
	}
};

interface ProposalCriterionProps {
	criterion: AIProposalCriterion;
}

/** A compact row: label, type, points, type specific detail and the description. */
export const ProposalCriterion: React.FC<ProposalCriterionProps> = ({ criterion }) => {
	const { t } = useTranslation();
	const typeOption = FieldTypesOptions.find((option) => option.value === criterion.resourcetype);
	const Icon = FieldTypesIcons[criterion.resourcetype] ?? FieldTypesIcons[FieldTypes.Text];

	return (
		<li className="flex flex-col gap-1 rounded-lg border bg-white px-3 py-2 text-sm">
			<div className="flex flex-wrap items-center gap-x-2 gap-y-1">
				<span dir="auto" className="min-w-0 font-medium wrap-anywhere">
					{criterion.label}
				</span>
				{typeOption && (
					<Badge variant="outline" className="gap-1 font-normal">
						<Icon className="size-3.5 shrink-0" aria-hidden="true" />
						{t(typeOption.label)}
					</Badge>
				)}
				<span className="ms-auto whitespace-nowrap text-muted-foreground">
					{t("ai-chat-proposal-points", { points: criterion.points })}
				</span>
			</div>
			<div className="flex flex-col gap-0.5 text-muted-foreground">
				<CriterionDetail criterion={criterion} />
			</div>
			{criterion.description && (
				<p dir="auto" className="text-muted-foreground wrap-anywhere">
					{criterion.description}
				</p>
			)}
		</li>
	);
};
