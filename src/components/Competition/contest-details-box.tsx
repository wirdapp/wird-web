import {
	ClipboardDocumentIcon,
	DocumentDuplicateIcon,
	Squares2X2Icon,
} from "@heroicons/react/24/outline";
import { isAxiosError } from "axios";
import dayjs from "dayjs";
import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useDuplicateContest } from "../../services/contests/queries";
import { changeCurrentContest } from "../../services/contests/utils";
import { isAtLeastSuperAdmin, isOwner } from "../../util/roles";
import { useDashboardData } from "../../util/routes-data";
import { UsageBadge } from "../ai-chat/usage-badge";
import { ContestBadge } from "./contest-badge";

export const ContestDetailsBox: React.FC = () => {
	const { currentContest, currentUser } = useDashboardData();
	const { t, i18n } = useTranslation();
	const [duplicating, setDuplicating] = useState(false);
	const duplicateContest = useDuplicateContest();

	if (!currentContest) {
		return null;
	}

	const handleCopyCode = () => {
		navigator.clipboard.writeText(currentContest.contest_id);
		toast.success(t("copied"));
	};

	const handleDuplicate = async () => {
		setDuplicating(true);
		try {
			const result = await duplicateContest.mutateAsync(currentContest.id);
			toast.success(t("contest-duplicated"));
			// Same as creating a contest: make it the current one and reload the app.
			// The short delay lets the success toast be seen before the reload.
			changeCurrentContest(result.id);
			setTimeout(() => window.location.reload(), 1000);
		} catch (e: unknown) {
			console.error(e);
			const detail = isAxiosError(e) ? e.response?.data?.detail : undefined;
			toast.error(detail ?? t("contest-duplicate-failed"));
			setDuplicating(false);
		}
	};

	return (
		<div className="flex w-full gap-4 rounded-2xl border-2 border-wheat-warm p-4">
			<Squares2X2Icon className="h-8 w-8 text-brand-yellow" />
			<div className="flex flex-col items-start gap-2">
				<h2 className="flex items-center gap-3 text-2xl font-bold">
					{currentContest.name}
					<ContestBadge status={currentContest.status} variant="inline" />
				</h2>
				{currentContest.description && <h3>{currentContest.description}</h3>}

				<div className="flex flex-wrap items-center gap-2 text-grey-dark">
					{t("start-date")}:{" "}
					<span>
						{dayjs(currentContest.start_date).locale(i18n.language).format("dddd, DD MMM YYYY")}
					</span>
				</div>

				<div className="flex flex-wrap items-center gap-2 text-grey-dark">
					{t("end-date")}:{" "}
					<span>
						{dayjs(currentContest.end_date).locale(i18n.language).format("dddd, DD MMM YYYY")}
					</span>
				</div>

				<div className="flex flex-wrap items-center gap-2 text-grey-dark">
					{t("join-code")}:{" "}
					<button
						type="button"
						onClick={handleCopyCode}
						className="inline-flex items-center gap-1 font-mono text-black hover:text-primary"
					>
						{currentContest.contest_id}
						<ClipboardDocumentIcon className="h-4 w-4" />
					</button>
				</div>

				{/* Only owner and super admins may use the AI assistant (and read its usage) */}
				{isAtLeastSuperAdmin(currentUser?.role) && (
					<div className="flex flex-wrap items-center gap-2 text-grey-dark">
						{t("ai-chat-title")}: <UsageBadge linkTo="/dashboard/ai" />
					</div>
				)}

				{/* Only the contest owner may copy the contest (sections and criteria only, no members or results) */}
				{isOwner(currentUser?.role) && (
					<Button
						variant="outline"
						size="sm"
						onClick={handleDuplicate}
						disabled={duplicating || !currentUser?.email_verified}
						title={currentUser?.email_verified ? undefined : t("emailNotVerified")}
					>
						{duplicating ? (
							<Spinner size="sm" className="text-current" />
						) : (
							<DocumentDuplicateIcon />
						)}
						{t("duplicate-contest")}
					</Button>
				)}
			</div>
		</div>
	);
};
