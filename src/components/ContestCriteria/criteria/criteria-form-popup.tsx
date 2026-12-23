import { CheckIcon } from "@heroicons/react/24/outline";
import type { TFunction } from "i18next";
import React, { useEffect } from "react";
import { FormProvider } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";
import type { Section } from "../../../types";
import { CriteriaTypePicker } from "./criteria-type-picker";
import { CriterionFormFields, type CriterionFormValues, useCriterionForm } from "./criterion-form";
import { CriterionTypeLabel } from "./criterion-type-label";
import { useContestCriteria } from "./use-contest-criteria";

const newCriterion = (t: TFunction): CriterionFormValues => ({
	label: "",
	description: "",
	resourcetype: "", // picked in the first step
	points: 1,
	visible: true,
	active: true,
	lower_bound: 0,
	upper_bound: 20,
	checked_label: t("yes"),
	unchecked_label: t("no"),
});

interface CriteriaFormPopupProps {
	section: Section;
	open: boolean;
	onClose: () => void;
	index: number;
}

export const CriteriaFormPopup: React.FC<CriteriaFormPopupProps> = ({
	section,
	open,
	onClose,
	index,
}) => {
	const [choosingType, setChoosingType] = React.useState(true);
	const { t } = useTranslation();
	const { actions } = useContestCriteria({ sectionId: section.id });

	const { form, formRef, onSubmit, submitting, advancedOpen, setAdvancedOpen } = useCriterionForm(
		newCriterion(t),
		async (values) => {
			await actions.add({
				...values,
				section: section.id,
				order_in_section: index,
				// biome-ignore lint/suspicious/noExplicitAny: form values shape differs from API type
			} as any);
			toast.success(t("criteria-added"));
			handleClose();
		},
	);
	const type = form.watch("resourcetype");

	useEffect(() => {
		if (!open) return;
		setChoosingType(true);
		setAdvancedOpen(false);
		form.reset(newCriterion(t));
	}, [open, t, form, setAdvancedOpen]);

	const selectType = (value: string): void => {
		form.setValue("resourcetype", value);
		form.clearErrors();
		setChoosingType(false);
	};

	const handleClose = (): void => {
		onClose();
		form.reset();
	};

	return (
		<Dialog open={open} onOpenChange={(isOpen) => !isOpen && handleClose()}>
			<DialogContent className="max-w-[600px]">
				<DialogHeader>
					<DialogTitle>{t("add-criteria")}</DialogTitle>
				</DialogHeader>
				<FormProvider {...form}>
					<form ref={formRef} onSubmit={onSubmit} className="space-y-6">
						{choosingType ? (
							<CriteriaTypePicker value={type} onSelect={selectType} />
						) : (
							<>
								<div className="flex items-center justify-between gap-2">
									<CriterionTypeLabel type={type} />
									<Button
										type="button"
										variant="outline"
										size="sm"
										onClick={() => setChoosingType(true)}
									>
										{t("change-type")}
									</Button>
								</div>
								<CriterionFormFields
									advancedOpen={advancedOpen}
									onAdvancedOpenChange={setAdvancedOpen}
								/>
							</>
						)}
						<DialogFooter>
							<Button type="button" variant="outline" onClick={handleClose} disabled={submitting}>
								{t("cancel")}
							</Button>
							{!choosingType && (
								<Button type="submit" disabled={submitting}>
									{submitting ? <Spinner size="sm" /> : <CheckIcon className="h-4 w-4" />}
									{t("add")}
								</Button>
							)}
						</DialogFooter>
					</form>
				</FormProvider>
			</DialogContent>
		</Dialog>
	);
};
