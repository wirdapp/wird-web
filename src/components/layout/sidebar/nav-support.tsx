import { Check, Copy, Headset, HeartHandshake, MessageCircle } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar";

const supportUrl = import.meta.env.VITE_SUPPORT_US_URL?.trim();
const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER?.trim();
const whatsappDigits = whatsappNumber?.replace(/\D/g, "");

export function NavSupport() {
	const { t } = useTranslation();
	const { setOpenMobile } = useSidebar();
	const [contactOpen, setContactOpen] = useState(false);
	const [copied, setCopied] = useState(false);

	if (!supportUrl && !whatsappDigits) {
		return null;
	}

	const copyNumber = async () => {
		try {
			await navigator.clipboard.writeText(whatsappNumber ?? "");
			setCopied(true);
			toast.success(t("support-copied"));
			setTimeout(() => setCopied(false), 2000);
		} catch (err) {
			console.error(err);
		}
	};

	return (
		<>
			<SidebarMenu>
				{supportUrl && (
					<SidebarMenuItem>
						<SidebarMenuButton asChild tooltip={t("support-us")}>
							<a
								href={supportUrl}
								target="_blank"
								rel="noopener noreferrer"
								onClick={() => setOpenMobile(false)}
							>
								<HeartHandshake className="size-5" />
								<span>{t("support-us")}</span>
							</a>
						</SidebarMenuButton>
					</SidebarMenuItem>
				)}
				{whatsappDigits && (
					<SidebarMenuItem>
						<SidebarMenuButton tooltip={t("contact-support")} onClick={() => setContactOpen(true)}>
							<Headset className="size-5" />
							<span>{t("contact-support")}</span>
						</SidebarMenuButton>
					</SidebarMenuItem>
				)}
			</SidebarMenu>
			{whatsappDigits && (
				<Dialog open={contactOpen} onOpenChange={setContactOpen}>
					<DialogContent>
						<DialogHeader>
							<DialogTitle>{t("contact-support")}</DialogTitle>
							<DialogDescription>{t("contact-support-description")}</DialogDescription>
						</DialogHeader>
						<div className="flex items-center justify-between gap-2 rounded-md border bg-muted/40 px-4 py-3">
							<bdi dir="ltr" className="text-lg font-semibold tracking-wide">
								{whatsappNumber}
							</bdi>
							<Button
								type="button"
								variant="ghost"
								size="icon"
								onClick={copyNumber}
								aria-label={t("support-copy-number")}
							>
								{copied ? <Check className="size-4" /> : <Copy className="size-4" />}
							</Button>
						</div>
						<a
							href={`https://wa.me/${whatsappDigits}`}
							target="_blank"
							rel="noopener noreferrer"
							className={buttonVariants()}
						>
							<MessageCircle className="size-4" />
							{t("support-chat-whatsapp")}
						</a>
					</DialogContent>
				</Dialog>
			)}
		</>
	);
}
