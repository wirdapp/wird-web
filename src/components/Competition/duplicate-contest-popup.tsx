import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import type React from "react";
import { useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { ContestsService } from "../../services/contests/contests.service";
import { changeCurrentContest } from "../../services/contests/utils";
import { contestCodeSchema } from "../../util/contest-utils";

interface DuplicateContestPopupProps {
	contestId: string;
	onClose: () => void;
}

export const DuplicateContestPopup: React.FC<DuplicateContestPopupProps> = ({
	contestId,
	onClose,
}) => {
	const { t } = useTranslation();
	const formSchema = z.object({ code: contestCodeSchema(t) });
	const form = useForm<z.infer<typeof formSchema>>({
		resolver: zodResolver(formSchema),
		defaultValues: { code: "" },
	});
	const { isSubmitting } = form.formState;

	const handleSubmit = async ({ code }: z.infer<typeof formSchema>): Promise<void> => {
		try {
			const result = await ContestsService.duplicateContest(contestId, code);
			// Same as creating a contest: make it the current one and reload the app
			changeCurrentContest(result.id);
			window.location.reload();
		} catch (error) {
			console.error(error);
			const data = isAxiosError(error) ? error.response?.data : undefined;
			if (data?.contest_id) {
				form.setError("code", { message: data.contest_id[0] });
			} else {
				toast.error(data?.detail ?? t("contest-duplicate-failed"));
			}
		}
	};

	return (
		<Dialog open onOpenChange={onClose}>
			<DialogContent>
				<DialogHeader>
					<DialogTitle>{t("duplicate-contest")}</DialogTitle>
				</DialogHeader>
				<Form {...form}>
					<form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 py-4">
						<FormField
							control={form.control}
							name="code"
							render={({ field }) => (
								<FormItem>
									<FormLabel>{t("contest-code")}</FormLabel>
									<FormControl>
										<Input placeholder={t("contest-code")} disabled={isSubmitting} {...field} />
									</FormControl>
									<FormMessage />
								</FormItem>
							)}
						/>
						<DialogFooter>
							<Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
								{t("cancel")}
							</Button>
							<Button type="submit" disabled={isSubmitting}>
								{isSubmitting ? "..." : t("duplicate-contest")}
							</Button>
						</DialogFooter>
					</form>
				</Form>
			</DialogContent>
		</Dialog>
	);
};
