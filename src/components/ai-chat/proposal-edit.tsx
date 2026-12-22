import { ArrowRight, Pencil } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import type {
	AIProposalCriterionBefore,
	AIProposalCriterionChanges,
	AIProposalOption,
	AIProposalUpdateItem,
} from "../../types";
import { CriterionTypeBadge } from "./criterion-type-badge";
import { formatOptionPoints } from "./proposal-criterion";

// Every label, description and option below comes from the model: it is only rendered as plain
// React text, never as HTML or markdown.

type ChangeKey = Exclude<keyof AIProposalCriterionChanges, "resourcetype" | "options">;

/** The changed fields, in the order of the card (the options and the section come after them) */
const CHANGE_FIELDS: { key: ChangeKey; label: string }[] = [
	{ key: "label", label: "ai-chat-proposal-field-label" },
	{ key: "description", label: "ai-chat-proposal-field-description" },
	{ key: "points", label: "ai-chat-proposal-field-points" },
	{ key: "lower_bound", label: "ai-chat-proposal-field-lower-bound" },
	{ key: "upper_bound", label: "ai-chat-proposal-field-upper-bound" },
	{ key: "checked_label", label: "ai-chat-proposal-field-checked" },
	{ key: "unchecked_label", label: "ai-chat-proposal-field-unchecked" },
	{ key: "allow_multiline", label: "ai-chat-proposal-field-answer" },
	{ key: "visible", label: "ai-chat-proposal-field-visible" },
	{ key: "active", label: "ai-chat-proposal-field-active" },
	{ key: "activate_on_dates", label: "ai-chat-proposal-field-activate-dates" },
	{ key: "deactivate_on_dates", label: "ai-chat-proposal-field-deactivate-dates" },
];

/** The text of a value before or after the edit. */
function useFormatValue(): (key: ChangeKey, value: unknown) => string {
	const { t } = useTranslation();

	return (key, value) => {
		switch (key) {
			case "visible":
			case "active":
				return value ? t("yes") : t("no");
			case "allow_multiline":
				return value
					? t("ai-chat-proposal-detail-multiline")
					: t("ai-chat-proposal-detail-singleline");
			case "activate_on_dates":
			case "deactivate_on_dates":
				return Array.isArray(value) && value.length > 0
					? value.join(", ")
					: t("ai-chat-proposal-value-none");
			case "checked_label":
			case "unchecked_label":
				// A blank label of a checkbox is shown as "Yes" / "No"
				return typeof value === "string" && value
					? value
					: t(key === "checked_label" ? "yes" : "no");
			default:
				return value === undefined || value === null || value === ""
					? t("ai-chat-proposal-value-none")
					: String(value);
		}
	};
}

/**
 * "before -> after". Each side is isolated (`dir="auto"`), so the text of one does not reorder the
 * other, and the arrow is mirrored in right-to-left languages.
 */
const Change: React.FC<{ before: string; after: string }> = ({ before, after }) => {
	const { t } = useTranslation();

	return (
		<span className="inline-flex min-w-0 flex-wrap items-baseline gap-x-1.5">
			<span dir="auto" className="text-muted-foreground line-through wrap-anywhere">
				{before}
			</span>
			<ArrowRight className="size-3.5 shrink-0 self-center rtl:rotate-180" aria-hidden="true" />
			<span className="sr-only">{t("ai-chat-proposal-changed-to")}</span>
			<span dir="auto" className="font-medium text-foreground wrap-anywhere">
				{after}
			</span>
		</span>
	);
};

const ChangeLine: React.FC<{ name: string; before: string; after: string }> = ({
	name,
	before,
	after,
}) => (
	<div className="flex flex-wrap items-baseline gap-x-1.5">
		<span className="text-muted-foreground">{name}:</span>
		<Change before={before} after={after} />
	</div>
);

/** One option of the new list, with its mark when it is new or its points changed. */
const OptionRow: React.FC<{
	option: AIProposalOption;
	before?: AIProposalOption;
	removed?: boolean;
}> = ({ option, before, removed }) => {
	const { t } = useTranslation();
	const isNew = !removed && !before;
	const pointsChanged =
		!!before && !removed && typeof option.points === "number" && option.points !== before.points;
	const labelChanged = !!before && !removed && option.label !== before.label;
	const points = typeof option.points === "number" ? formatOptionPoints(option.points) : null;
	const beforePoints =
		before && typeof before.points === "number" ? formatOptionPoints(before.points) : null;

	return (
		<li className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 wrap-anywhere">
			{labelChanged && before ? (
				<Change before={before.label} after={option.label} />
			) : (
				<span
					dir="auto"
					className={removed ? "text-muted-foreground line-through" : "font-medium text-foreground"}
				>
					{option.label}
				</span>
			)}
			{isNew && (
				<Badge variant="secondary" className="font-normal">
					{t("ai-chat-proposal-option-added")}
				</Badge>
			)}
			{(pointsChanged || labelChanged) && (
				<Badge variant="outline" className="font-normal">
					{t("ai-chat-proposal-option-changed")}
				</Badge>
			)}
			{removed && (
				<Badge variant="outline" className="font-normal">
					{t("ai-chat-proposal-option-removed")}
				</Badge>
			)}
			{/* Points are always written left to right, so "+3" and "-1" read the same in Arabic */}
			<span dir="ltr" className="ms-auto whitespace-nowrap tabular-nums">
				{removed ? (
					<span className="text-muted-foreground line-through">{beforePoints ?? points}</span>
				) : pointsChanged && beforePoints ? (
					<>
						<span className="text-muted-foreground line-through">{beforePoints}</span>
						{" → "}
						<span className="font-medium text-foreground">{points}</span>
					</>
				) : (
					points
				)}
			</span>
		</li>
	);
};

/** The full new list of options; options that disappeared are listed last. */
const OptionChanges: React.FC<{ before: AIProposalOption[]; after: AIProposalOption[] }> = ({
	before,
	after,
}) => {
	const { t } = useTranslation();
	const kept = new Set(after.map((option) => option.id));

	return (
		<div className="flex flex-col gap-0.5">
			<span className="text-muted-foreground">{t("ai-chat-proposal-field-options")}:</span>
			<ul className="flex flex-col gap-0.5 ps-3">
				{after.map((option) => (
					<OptionRow
						key={option.id}
						option={option}
						before={before.find((previous) => previous.id === option.id)}
					/>
				))}
				{before
					.filter((option) => !kept.has(option.id))
					.map((option) => (
						<OptionRow key={option.id} option={option} removed />
					))}
			</ul>
		</div>
	);
};

/** Changes that only affect the next submissions: the scores already saved are not recomputed. */
const affectsScoring = (changes: AIProposalCriterionChanges): boolean =>
	changes.points !== undefined ||
	changes.options !== undefined ||
	changes.lower_bound !== undefined ||
	changes.upper_bound !== undefined;

interface ProposalEditProps {
	item: AIProposalUpdateItem;
}

/** An edit of an existing criterion: its current label, then only what changes ("before -> after"). */
export const ProposalEdit: React.FC<ProposalEditProps> = ({ item }) => {
	const { t } = useTranslation();
	const formatValue = useFormatValue();
	const { criterion: changes, section } = item;
	const before: AIProposalCriterionBefore = item.before ?? {};

	return (
		<li className="flex flex-col gap-1 rounded-lg border border-primary/40 bg-white px-3 py-2 text-sm">
			<div className="flex flex-wrap items-center gap-x-2 gap-y-1">
				<span dir="auto" className="min-w-0 font-medium wrap-anywhere">
					{item.label}
				</span>
				<Badge variant="default" className="gap-1 font-normal">
					<Pencil className="size-3 shrink-0" aria-hidden="true" />
					{t("ai-chat-proposal-badge-edit")}
				</Badge>
				<CriterionTypeBadge resourcetype={changes.resourcetype} />
			</div>
			<div className="flex flex-col gap-0.5">
				{CHANGE_FIELDS.filter(({ key }) => key in changes).map(({ key, label }) => (
					<ChangeLine
						key={key}
						name={t(label)}
						before={formatValue(key, before[key])}
						after={formatValue(key, changes[key])}
					/>
				))}
				{changes.options && <OptionChanges before={before.options ?? []} after={changes.options} />}
				{before.section && (
					<ChangeLine
						name={t("ai-chat-proposal-field-section")}
						before={before.section.label}
						after={section.label}
					/>
				)}
			</div>
			{affectsScoring(changes) && (
				<p className="text-muted-foreground">{t("ai-chat-proposal-edit-hint")}</p>
			)}
		</li>
	);
};
