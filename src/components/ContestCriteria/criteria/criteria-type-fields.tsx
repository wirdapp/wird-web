import { TrashIcon } from "@heroicons/react/20/solid";
import { Info } from "lucide-react";
import type React from "react";
import { useEffect } from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldTypes } from "../../../services/contest-criteria/consts";
import type { CriterionOption } from "../../../types";
import { CriteriaTypeSelect } from "./criteria-type-select";
import {
	hasOptions,
	MAX_OPTION_LABEL_LENGTH,
	MAX_OPTION_POINTS,
	MAX_OPTIONS,
	MIN_OPTIONS,
	newOption,
} from "./option-points";

interface CriteriaTypeFieldsProps {
	isEdit: boolean;
	/** The criterion being edited has options without points, saving converts them */
	legacyOptions?: boolean;
}

export const CriteriaTypeFields: React.FC<CriteriaTypeFieldsProps> = ({
	isEdit,
	legacyOptions,
}) => {
	const { t } = useTranslation();
	const form = useFormContext();
	const selectedType: string | undefined = form.watch("resourcetype");
	const options: CriterionOption[] = form.watch("options") || [];
	const hasOptionFields = hasOptions(selectedType);

	// A new radio / multiple choices criterion starts with the minimum number of options
	useEffect(() => {
		if (hasOptionFields && !form.getValues("options")?.length) {
			form.setValue(
				"options",
				Array.from({ length: MIN_OPTIONS }, () => newOption()),
			);
		}
	}, [hasOptionFields, form]);

	const addOption = () => {
		const currentOptions: CriterionOption[] = form.getValues("options") ?? [];
		form.setValue("options", [...currentOptions, newOption()]);
	};

	const removeOption = (index: number) => {
		const currentOptions: CriterionOption[] = form.getValues("options") ?? [];
		form.setValue(
			"options",
			currentOptions.filter((_, i) => i !== index),
		);
	};

	return (
		<div className="space-y-4">
			{isEdit && (
				<Alert>
					<Info className="h-4 w-4" />
					<AlertDescription>{t("criteria-type-change-warning")}</AlertDescription>
				</Alert>
			)}
			<FormField
				control={form.control}
				name="resourcetype"
				rules={{ required: t("requiredField") }}
				render={({ field }) => (
					<FormItem>
						<FormLabel>{t("criteria-type")}</FormLabel>
						<FormControl>
							<CriteriaTypeSelect
								value={field.value}
								onChange={field.onChange}
								disabled={isEdit}
								title={t("criteria-type")}
							/>
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			{selectedType === FieldTypes.Text && (
				<FormField
					control={form.control}
					name="allow_multiline"
					render={({ field }) => (
						<FormItem className="flex items-center gap-2 space-y-0">
							<FormControl>
								<Checkbox checked={field.value} onCheckedChange={field.onChange} />
							</FormControl>
							<FormLabel className="font-normal">{t("allow-multiline")}</FormLabel>
						</FormItem>
					)}
				/>
			)}
			{selectedType === FieldTypes.Number && (
				<div className="grid grid-cols-2 gap-4">
					<FormField
						control={form.control}
						name="lower_bound"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("criteria-min")}</FormLabel>
								<FormControl>
									<Input
										type="number"
										{...field}
										onChange={(e) => field.onChange(Number(e.target.value))}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="upper_bound"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("criteria-max")}</FormLabel>
								<FormControl>
									<Input
										type="number"
										{...field}
										onChange={(e) => field.onChange(Number(e.target.value))}
									/>
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}
			{selectedType === FieldTypes.Checkbox && (
				<div className="grid grid-cols-2 gap-4">
					<FormField
						control={form.control}
						name="checked_label"
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("checked-label")}</FormLabel>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
					<FormField
						control={form.control}
						name="unchecked_label"
						rules={{ required: t("requiredField") }}
						render={({ field }) => (
							<FormItem>
								<FormLabel>{t("unchecked-label")}</FormLabel>
								<FormControl>
									<Input {...field} />
								</FormControl>
								<FormMessage />
							</FormItem>
						)}
					/>
				</div>
			)}
			{hasOptionFields && (
				<div className="space-y-3">
					<div className="space-y-1">
						<Label>{t("options")}:</Label>
						<p className="text-sm text-muted-foreground">
							{selectedType === FieldTypes.Radio
								? t("options-points-help-radio")
								: t("options-points-help-multi")}
						</p>
					</div>
					{legacyOptions && (
						<Alert>
							<Info className="h-4 w-4" />
							<AlertDescription>{t("options-legacy-convert-hint")}</AlertDescription>
						</Alert>
					)}
					<div className="flex items-center gap-2 text-xs text-muted-foreground">
						<span className="flex-1 ps-3">{t("option")}</span>
						<span className="w-20">{t("criteria-points")}</span>
						<span className="w-9" />
					</div>
					<ol className="list-decimal list-inside space-y-3">
						{options.map((option, index) => (
							<li key={option.id} className="flex items-center gap-2">
								<FormField
									control={form.control}
									name={`options.${index}.label`}
									rules={{ required: t("requiredField") }}
									render={({ field }) => (
										<FormItem className="flex-1">
											<FormControl>
												<Input
													className="h-8"
													placeholder={t("option")}
													maxLength={MAX_OPTION_LABEL_LENGTH}
													{...field}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<FormField
									control={form.control}
									name={`options.${index}.points`}
									render={({ field }) => (
										<FormItem className="w-20">
											<FormControl>
												<Input
													type="number"
													step={1}
													min={-MAX_OPTION_POINTS}
													max={MAX_OPTION_POINTS}
													className="h-8"
													aria-label={`${t("option")} ${index + 1}: ${t("criteria-points")}`}
													{...field}
													onChange={(e) => field.onChange(Number(e.target.value))}
												/>
											</FormControl>
										</FormItem>
									)}
								/>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => removeOption(index)}
									disabled={options.length <= MIN_OPTIONS}
									aria-label={t("delete")}
									className="text-destructive hover:text-destructive"
								>
									<TrashIcon className="h-4 w-4" />
								</Button>
							</li>
						))}
					</ol>
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={addOption}
						disabled={options.length >= MAX_OPTIONS}
						className="w-full border-dashed"
					>
						{t("add-option")}
					</Button>
				</div>
			)}
		</div>
	);
};
