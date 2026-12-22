import type React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useErrorMessage, useResolveAIProposal } from "../../services/ai/queries";
import { FieldTypesOptions } from "../../services/contest-criteria/consts";
import type { AIProposal, AIProposalItem, AIProposalOption } from "../../types";

/** The fields a card shows, in this order, with the labels of the criteria form */
const FIELDS = {
	label: "criteria-title",
	description: "criteria-description",
	points: "criteria-points",
	lower_bound: "criteria-min",
	upper_bound: "criteria-max",
	checked_label: "checked-label",
	unchecked_label: "unchecked-label",
	options: "options",
	partial_points: "partial-points",
	allow_multiline: "allow-multiline",
	visible: "criteria-visible",
	active: "criteria-active",
	activate_on_dates: "criteria-show-on-dates",
	deactivate_on_dates: "criteria-hide-on-dates",
};

/** A change of these does not recompute the scores already saved */
const SCORING_FIELDS = ["points", "options", "partial_points", "lower_bound", "upper_bound"];

// Every text of a proposal comes from the model: it is only rendered as plain React text
const Value: React.FC<{ field: string; value: unknown }> = ({ field, value }) => {
	const { t } = useTranslation();

	if (typeof value === "boolean") return t(value ? "yes" : "no");
	if (field === "options" && Array.isArray(value)) {
		return (value as AIProposalOption[]).map((option) => (
			<span key={option.id} className="block">
				<bdi>{option.label}</bdi>{" "}
				<bdi dir="ltr">({option.points > 0 ? `+${option.points}` : option.points})</bdi>
			</span>
		));
	}
	return <bdi>{(Array.isArray(value) ? value.join(", ") : String(value ?? "")) || "—"}</bdi>;
};

const Item: React.FC<{ item: AIProposalItem }> = ({ item }) => {
	const { t } = useTranslation();
	const { criterion, section, before } = item;
	const isEdit = item.action === "update";
	const type = FieldTypesOptions.find((option) => option.value === criterion.resourcetype);
	const fields = Object.entries(FIELDS).filter(
		([field]) =>
			field in criterion &&
			// The title of a new criterion is its label, and it is visible and active as usual
			(isEdit || (field !== "label" && criterion[field] !== true)),
	);

	return (
		<li className="flex flex-col gap-1 rounded-lg border bg-white px-3 py-2 text-sm">
			<div className="flex flex-wrap items-center gap-2">
				<span dir="auto" className="font-medium wrap-anywhere">
					{isEdit ? item.label : criterion.label}
				</span>
				<Badge variant={isEdit ? "default" : "secondary"}>
					{t(isEdit ? "ai-chat-proposal-badge-edit" : "ai-chat-proposal-badge-new")}
				</Badge>
				{type && <Badge variant="outline">{t(type.label)}</Badge>}
			</div>
			<p className="text-muted-foreground">
				{t("section-name")}:{" "}
				{before?.section && (
					<>
						<del>
							<bdi>{before.section.label}</bdi>
						</del>{" "}
					</>
				)}
				<bdi>{section.label}</bdi>
				{section.id === null && ` (${t("ai-chat-proposal-new-section")})`}
			</p>
			{fields.map(([field, label]) => (
				<div key={field} className="flex flex-wrap items-baseline gap-x-2 wrap-anywhere">
					<span className="text-muted-foreground">{t(label)}:</span>
					{isEdit && (
						<>
							<del className="text-muted-foreground">
								<Value field={field} value={before?.[field]} />
							</del>
							<span aria-hidden="true" className="inline-block rtl:rotate-180">
								→
							</span>
						</>
					)}
					<span>
						<Value field={field} value={criterion[field]} />
					</span>
				</div>
			))}
		</li>
	);
};

interface ProposalCardProps {
	/** The assistant message that carries the proposal */
	messageId: string;
	proposal: AIProposal;
	/** Only the newest pending proposal of the thread can be applied or dismissed */
	isLatestPending: boolean;
}

export const ProposalCard: React.FC<ProposalCardProps> = ({
	messageId,
	proposal: { status, items },
	isLatestPending,
}) => {
	const { t } = useTranslation();
	const resolve = useResolveAIProposal(messageId);
	const errorMessage = useErrorMessage();
	const changesScoring = items.some(
		(item) => item.action === "update" && SCORING_FIELDS.some((field) => field in item.criterion),
	);

	return (
		<section className="flex w-full flex-col gap-3 rounded-2xl border bg-wheat-warm p-3 sm:p-4">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<h3 className="text-sm font-semibold">{t("ai-chat-proposal-title")}</h3>
				{status !== "pending" && (
					<Badge variant="outline">{t(`ai-chat-proposal-status-${status}`)}</Badge>
				)}
			</div>
			<ul className="flex flex-col gap-2">
				{items.map((item, index) => (
					// biome-ignore lint/suspicious/noArrayIndexKey: the items of a proposal never change
					<Item key={index} item={item} />
				))}
			</ul>
			{changesScoring && (
				<p className="text-sm text-muted-foreground">{t("ai-chat-proposal-edit-hint")}</p>
			)}
			{status === "pending" && resolve.error && (
				<p role="alert" className="text-sm text-destructive">
					{errorMessage(resolve.error)}
				</p>
			)}
			{status === "pending" &&
				(isLatestPending ? (
					<div className="flex flex-wrap gap-2">
						<Button disabled={resolve.isPending} onClick={() => resolve.mutate("apply")}>
							{t("ai-chat-proposal-apply")}
						</Button>
						<Button
							variant="outline"
							disabled={resolve.isPending}
							onClick={() => resolve.mutate("dismiss")}
						>
							{t("ai-chat-proposal-dismiss")}
						</Button>
					</div>
				) : (
					<p className="text-sm text-muted-foreground">{t("ai-chat-proposal-superseded")}</p>
				))}
			{status === "applied" && (
				<Link to="/dashboard/contest-criteria" className="w-fit text-sm text-primary underline">
					{t("ai-chat-proposal-open-criteria")}
				</Link>
			)}
		</section>
	);
};
