import { ChartColumn } from "lucide-react";
import type React from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router";
import { buttonVariants } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { Role } from "../../../util/roles";
import { DailyUserSubmissions } from "./daily-user-submissions";
import { MembersSelect } from "./members-select";

export const MembersResults: React.FC = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const { t } = useTranslation();
	const userId = searchParams.get("userId");

	const handleUserChange = (value: string | null): void => {
		if (value) {
			setSearchParams(new URLSearchParams({ userId: value }));
		}
	};

	return (
		<div className="flex flex-col gap-4 h-full">
			<div className="flex flex-wrap items-end gap-4">
				<div className="flex flex-col gap-2 w-full max-w-[350px]">
					<Label>{t("selectMember")}</Label>
					<MembersSelect
						placeholder={t("selectMember")}
						roles={[Role.MEMBER, Role.ADMIN, Role.SUPER_ADMIN]}
						value={userId ?? undefined}
						onValueChange={handleUserChange}
					/>
				</div>
				{userId && (
					<Link
						to={`/dashboard/insights/members?member=${userId}`}
						className={cn(buttonVariants({ variant: "outline" }))}
					>
						<ChartColumn />
						{t("view-member-insights")}
					</Link>
				)}
			</div>

			<div className="flex-1 min-h-[500px] bg-background p-6 -mx-3.5 md:mx-0 md:rounded-2xl border">
				{userId ? (
					<DailyUserSubmissions userId={userId} />
				) : (
					<Empty description={t("selectMember")} className="mt-24" />
				)}
			</div>
		</div>
	);
};
