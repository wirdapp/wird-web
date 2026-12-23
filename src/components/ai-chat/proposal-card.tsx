import { CircleCheck, CircleX, Clock } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useApplyAIProposal, useDismissAIProposal } from "../../services/ai/queries";
import type { AIProposal, AIProposalItem, AIProposalStatus } from "../../types";
import { ProposalCriterion } from "./proposal-criterion";
import { ProposalEdit } from "./proposal-edit";
import { ProposalError } from "./proposal-error";
import { useAIFormatters } from "./use-ai-formatters";

const CRITERIA_PAGE = "/dashboard/contest-criteria";

const STATUS_STYLES: Record<AIProposalStatus, { icon: React.ElementType; className: string }> = {
	pending: { icon: Clock, className: "border-yellow-300 bg-yellow-50 text-yellow-800" },
	applied: { icon: CircleCheck, className: "border-green-300 bg-green-50 text-green-800" },
	dismissed: { icon: CircleX, className: "bg-muted text-muted-foreground" },
};

const StatusBadge: React.FC<{ status: AIProposalStatus }> = ({ status }) => {
	const { t } = useTranslation();
	const { icon: Icon, className } = STATUS_STYLES[status];

	return (
		<Badge variant="outline" className={cn("gap-1", className)}>
			<Icon className="size-3.5" aria-hidden="true" />
			{t(`ai-chat-proposal-status-${status}`)}
		</Badge>
	);
};

/** Proposals stored before editing existed have no `action`: their items are creates */
const isEdit = (item: AIProposalItem): boolean => item.action === "update";

interface SectionGroup {
	key: string;
	label: string;
	isNew: boolean;
	/** `index` is the position in the proposal, which the server uses in its errors */
	items: { index: number; item: AIProposalItem }[];
}

/** Groups the items by section, in the order of their first appearance. */
function groupBySection(items: AIProposalItem[]): SectionGroup[] {
	const groups = new Map<string, SectionGroup>();
	items.forEach((item, index) => {
		const { section } = item;
		// New sections with the same label are created once by the server
		const key = section.id ?? `new:${section.label.trim().toLowerCase()}`;
		const group = groups.get(key) ?? {
			key,
			label: section.label,
			isNew: section.id === null,
			items: [],
		};
		group.items.push({ index, item });
		groups.set(key, group);
	});
	return [...groups.values()];
}

const ProposalItems: React.FC<{ items: AIProposalItem[] }> = ({ items }) => {
	const { t } = useTranslation();
	// Next to edits, the new criteria get a "New" badge so the two kinds are easy to tell apart
	const hasEdits = items.some(isEdit);

	return (
		<div className="flex flex-col gap-4">
			{groupBySection(items).map((group) => (
				<div key={group.key} className="flex flex-col gap-2">
					<h4 className="flex flex-wrap items-center gap-2 text-sm font-semibold">
						<span dir="auto" className="min-w-0 wrap-anywhere">
							{group.label}
						</span>
						{group.isNew && (
							<Badge variant="secondary" className="font-normal">
								{t("ai-chat-proposal-new-section")}
							</Badge>
						)}
					</h4>
					<ul className="flex flex-col gap-2">
						{group.items.map(({ index, item }) =>
							item.action === "update" ? (
								<ProposalEdit key={index} item={item} />
							) : (
								<ProposalCriterion key={index} criterion={item.criterion} showNewBadge={hasEdits} />
							),
						)}
					</ul>
				</div>
			))}
		</div>
	);
};

interface ProposalCardProps {
	/** The id of the assistant message that carries the proposal */
	messageId: string;
	proposal: AIProposal;
	/** Only the latest pending proposal of the thread can be applied or dismissed */
	isLatestPending: boolean;
}

/** The proposal of the assistant under its answer: review the criteria, then apply or dismiss. */
export const ProposalCard: React.FC<ProposalCardProps> = ({
	messageId,
	proposal,
	isLatestPending,
}) => {
	const { t } = useTranslation();
	const { formatDateTime } = useAIFormatters();
	const apply = useApplyAIProposal();
	const dismiss = useDismissAIProposal();

	const { status, items, result } = proposal;
	const editCount = items.filter(isEdit).length;
	const newCount = items.length - editCount;
	// What was done, from the outcome of every item (results stored before editing have no `action`)
	const editedCount = result?.created.filter((entry) => entry.action === "update").length ?? 0;
	const createdCount = (result?.created.length ?? items.length) - editedCount;
	const busy = apply.isPending || dismiss.isPending;
	const error = apply.error ?? dismiss.error;
	const failedAction = apply.isError ? "apply" : dismiss.isError ? "dismiss" : null;

	const run = (action: "apply" | "dismiss"): void => {
		apply.reset();
		dismiss.reset();
		(action === "apply" ? apply : dismiss).mutate(messageId);
	};

	return (
		<section
			aria-label={t("ai-chat-proposal-title")}
			className={cn(
				"flex w-full flex-col gap-3 rounded-2xl border bg-wheat-warm p-3 sm:p-4",
				status === "dismissed" && "text-muted-foreground",
			)}
		>
			<header className="flex flex-col gap-2">
				<div className="flex flex-wrap items-center justify-between gap-2">
					<h3 className="text-sm font-semibold">{t("ai-chat-proposal-title")}</h3>
					<StatusBadge status={status} />
				</div>
				<p dir="auto" className="wrap-anywhere">
					{proposal.summary}
				</p>
			</header>

			{status === "dismissed" ? (
				<>
					<p className="text-sm">{t("ai-chat-proposal-dismissed-note")}</p>
					<details className="flex flex-col gap-3">
						<summary className="cursor-pointer text-sm text-primary">
							{t("ai-chat-proposal-show-items")}
						</summary>
						<div className="mt-3">
							<ProposalItems items={items} />
						</div>
					</details>
				</>
			) : (
				<ProposalItems items={items} />
			)}

			{status === "pending" && isLatestPending && (
				<div className="flex flex-wrap gap-2">
					<Button disabled={busy} onClick={() => run("apply")}>
						{apply.isPending
							? t("ai-chat-proposal-applying")
							: editCount === 0
								? t("ai-chat-proposal-apply", { count: items.length })
								: newCount === 0
									? t("ai-chat-proposal-apply-edits", { count: editCount })
									: t("ai-chat-proposal-apply-mixed", { created: newCount, edited: editCount })}
					</Button>
					<Button variant="outline" disabled={busy} onClick={() => run("dismiss")}>
						{t("ai-chat-proposal-dismiss")}
					</Button>
				</div>
			)}

			{status === "pending" && !isLatestPending && (
				<p className="text-sm text-muted-foreground">{t("ai-chat-proposal-superseded")}</p>
			)}

			{status === "applied" && (
				<div className="flex flex-col gap-1 text-sm">
					<p className="font-medium text-green-800">
						{editedCount === 0
							? t("ai-chat-proposal-created", { count: createdCount })
							: createdCount === 0
								? t("ai-chat-proposal-edited", { count: editedCount })
								: t("ai-chat-proposal-applied-mixed", {
										created: createdCount,
										edited: editedCount,
									})}
					</p>
					{result && (
						<p className="text-muted-foreground wrap-anywhere">
							{t("ai-chat-proposal-applied-by", {
								name: result.applied_by,
								time: formatDateTime(result.applied_at),
							})}
						</p>
					)}
					<Link to={CRITERIA_PAGE} className="w-fit text-primary underline underline-offset-2">
						{t("ai-chat-proposal-open-criteria")}
					</Link>
				</div>
			)}

			{error && failedAction && (
				<ProposalError error={error} items={items} onRetry={() => run(failedAction)} />
			)}
		</section>
	);
};
