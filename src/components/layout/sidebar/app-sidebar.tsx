import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarRail,
} from "@/components/ui/sidebar";
import { CreateContestPopup } from "../../Competition/create-contest-popup";
import { JoinContestPopup } from "../../Competition/join-contest-popup";
import { ContestSwitcher } from "./contest-switcher";
import { NavMain } from "./nav-main";
import { NavSupport } from "./nav-support";
import { NavUser } from "./nav-user";

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const { i18n } = useTranslation();
	const [createContestOpen, setCreateContestOpen] = useState(false);
	const [joinContestOpen, setJoinContestOpen] = useState(false);

	return (
		<>
			<Sidebar collapsible="icon" side={i18n.dir() === "rtl" ? "right" : "left"} {...props}>
				<SidebarHeader>
					<ContestSwitcher
						onCreateContest={() => setCreateContestOpen(true)}
						onJoinContest={() => setJoinContestOpen(true)}
					/>
				</SidebarHeader>
				<SidebarContent>
					<NavMain />
				</SidebarContent>
				<SidebarFooter>
					<NavSupport />
					<NavUser />
				</SidebarFooter>
				<SidebarRail />
			</Sidebar>
			<CreateContestPopup visible={createContestOpen} onClose={() => setCreateContestOpen(false)} />
			<JoinContestPopup visible={joinContestOpen} onClose={() => setJoinContestOpen(false)} />
		</>
	);
}
