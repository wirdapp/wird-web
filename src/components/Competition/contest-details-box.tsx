import {
	ClipboardDocumentIcon,
	DocumentDuplicateIcon,
	Squares2X2Icon,
} from "@heroicons/react/24/outline";
import dayjs from "dayjs";
import type React from "react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { isAtLeastSuperAdmin, isOwner } from "../../util/roles";
import { useDashboardData } from "../../util/routes-data";
import { UsageBadge } from "../ai-chat/usage-badge";
import { ContestBadge } from "./contest-badge";
import { DuplicateContestPopup } from "./duplicate-contest-popup";

export const ContestDetailsBox: React.FC = () => {
	const { currentContest, currentUser } = useDashboardData();
	const { t, i18n } = useTranslation();
	const [duplicateOpen, setDuplicateOpen] = useState(false);

	if (!currentContest) {
		return null;
	}

	const handleCopyCode = () => {
		navigator.clipboard.writeText(currentContest.contest_id);
		toast.success(t("copied"));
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
						onClick={() => setDuplicateOpen(true)}
						disabled={!currentUser?.email_verified}
						title={currentUser?.email_verified ? undefined : t("emailNotVerified")}
					>
						<DocumentDuplicateIcon />
						{t("duplicate-contest")}
					</Button>
				)}
				{duplicateOpen && (
					<DuplicateContestPopup
						contestId={currentContest.id}
						onClose={() => setDuplicateOpen(false)}
					/>
				)}
			</div>
		</div>
	);
};
