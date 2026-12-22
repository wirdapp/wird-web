import { isAxiosError } from "axios";
import React, { useRef } from "react";
import { type DefaultValues, useForm } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import {
	Accordion,
	AccordionContent,
	AccordionItem,
	AccordionTrigger,
} from "@/components/ui/accordion";
import { FieldTypes } from "../../../services/contest-criteria/consts";
import type { CriterionOption } from "../../../types";
import { CriteriaAdvancedFields } from "./criteria-advanced-fields";
import { CriteriaBasicFields } from "./criteria-basic-fields";
import { CriteriaTypeFields } from "./criteria-type-fields";

export interface CriterionFormValues {
	label: string;
	description: string;
	points: number;
	resourcetype: string;
	allow_multiline?: boolean;
	lower_bound?: number;
	upper_bound?: number;
	checked_label?: string;
	unchecked_label?: string;
	partial_points?: boolean;
	options?: CriterionOption[];
	visible?: boolean;
	active?: boolean;
	activate_on_dates?: string[];
	deactivate_on_dates?: string[];
}

// Fields of the collapsed section, which has to open to show their errors
const ADVANCED_FIELDS = ["visible", "active", "activate_on_dates", "deactivate_on_dates"];

// DRF nests validation messages, e.g. {"options": [{}, {"points": ["..."]}]}
const firstMessage = (data: unknown): string | undefined =>
	typeof data === "string"
		? data
		: Object.values(data ?? {})
				.map(firstMessage)
				.find(Boolean);

// Form state, validation and error display shared by the add dialog and the edit page
export function useCriterionForm(
	defaultValues: DefaultValues<CriterionFormValues>,
	save: (values: CriterionFormValues) => Promise<void>,
) {
	const { t } = useTranslation();
	const form = useForm<CriterionFormValues>({ defaultValues });
	const formRef = useRef<HTMLFormElement>(null);
	const [submitting, setSubmitting] = React.useState(false);
	const [advancedOpen, setAdvancedOpen] = React.useState(false);

	// Open the advanced section if an error is in it, then scroll to the first error.
	const revealErrors = (fields: string[]): void => {
		if (fields.some((field) => ADVANCED_FIELDS.includes(field))) setAdvancedOpen(true);
		// Wait for the section and the messages to render
		setTimeout(() => {
			const invalid = formRef.current?.querySelector<HTMLElement>(
				'[aria-invalid="true"], [id$="-form-item-message"]',
			);
			invalid?.focus({ preventScroll: true });
			invalid?.scrollIntoView({ block: "center" });
		}, 50);
	};

	const handleValid = async (values: CriterionFormValues): Promise<void> => {
		if (
			(values.resourcetype === FieldTypes.Radio ||
				values.resourcetype === FieldTypes.MultipleChoices) &&
			!values.options?.some((option) => option.points > 0)
		) {
			toast.error(t("correct-option-required"));
			form.setError("options", { message: t("correct-option-required") });
			revealErrors(["options"]);
			return;
		}
		setSubmitting(true);
		try {
			await save(values);
		} catch (e) {
			// Show the server's validation message when there is one, also next to its field
			const data = isAxiosError(e) && e.response?.status === 400 ? e.response.data : undefined;
			toast.error(firstMessage(data) ?? t("criteria-operation-failed"));
			const fields = Object.keys(data ?? {}) as (keyof CriterionFormValues)[];
			for (const field of fields) {
				form.setError(field, { message: firstMessage(data[field]) });
			}
			revealErrors(fields);
			console.error(e);
		} finally {
			setSubmitting(false);
		}
	};

	const onSubmit = (e: React.FormEvent): void => {
		// Server errors are not re-validated, drop them before trying again
		form.clearErrors();
		form.handleSubmit(handleValid, (errors) => revealErrors(Object.keys(errors)))(e);
	};

	return { form, formRef, onSubmit, submitting, advancedOpen, setAdvancedOpen };
}

interface CriterionFormFieldsProps {
	advancedOpen: boolean;
	onAdvancedOpenChange: (open: boolean) => void;
}

export const CriterionFormFields: React.FC<CriterionFormFieldsProps> = ({
	advancedOpen,
	onAdvancedOpenChange,
}) => {
	const { t } = useTranslation();
	return (
		<div className="space-y-4">
			<CriteriaBasicFields />
			<CriteriaTypeFields />
			<Accordion
				value={advancedOpen ? "advanced" : ""}
				onValueChange={(value) => onAdvancedOpenChange(value === "advanced")}
			>
				<AccordionItem value="advanced" className="border-t border-b-0">
					<AccordionTrigger className="text-start">{t("criteria-advanced")}</AccordionTrigger>
					<AccordionContent className="p-1">
						<CriteriaAdvancedFields />
					</AccordionContent>
				</AccordionItem>
			</Accordion>
		</div>
	);
};
