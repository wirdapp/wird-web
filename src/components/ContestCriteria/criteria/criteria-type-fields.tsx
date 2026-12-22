import { TrashIcon } from "@heroicons/react/20/solid";
import type React from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
// @ts-expect-error - uuid types not installed
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
	FormControl,
	FormDescription,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FieldTypes } from "../../../services/contest-criteria/consts";
import type { CriterionOption } from "../../../types";

export const CriteriaTypeFields: React.FC = () => {
	const { t } = useTranslation();
	const form = useFormContext();
	const selectedType: string | undefined = form.watch("resourcetype");
	const options: CriterionOption[] = form.watch("options") || [];
	// The server computes the points of these from their options
	const pointsFromOptions =
		selectedType === FieldTypes.Radio ||
		(selectedType === FieldTypes.MultipleChoices && form.watch("partial_points"));

	const addOption = () => {
		const currentOptions: CriterionOption[] = form.getValues("options") ?? [];
		form.setValue("options", [
			...currentOptions,
			{
				id: uuidv4(),
				label: "",
				points: 0,
			},
		]);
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
			{selectedType === FieldTypes.Text && (
				<FormField
					control={form.control}
					name="allow_multiline"
					render={({ field }) => (
						<FormItem className="flex items-center gap-2 space-y-0">
							<FormControl>
								<Checkbox checked={!!field.value} onCheckedChange={field.onChange} />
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
			{selectedType === FieldTypes.MultipleChoices && (
				<FormField
					control={form.control}
					name="partial_points"
					render={({ field }) => (
						<FormItem className="space-y-1">
							<div className="flex items-center gap-2">
								<FormControl>
									<Checkbox checked={!!field.value} onCheckedChange={field.onChange} />
								</FormControl>
								<FormLabel className="font-normal">{t("partial-points")}</FormLabel>
							</div>
							<FormDescription>{t("partial-points-description")}</FormDescription>
						</FormItem>
					)}
				/>
			)}
			{!pointsFromOptions && (
				<FormField
					control={form.control}
					name="points"
					render={({ field }) => (
						<FormItem>
							<FormLabel>{t("criteria-points")}</FormLabel>
							<FormControl>
								<Input
									type="number"
									min={1}
									{...field}
									onChange={(e) => field.onChange(Number(e.target.value))}
								/>
							</FormControl>
							<FormMessage />
						</FormItem>
					)}
				/>
			)}
			{(selectedType === FieldTypes.Radio || selectedType === FieldTypes.MultipleChoices) && (
				<div className="space-y-4">
					<Label>
						{t("options")} / {t("criteria-points")}:
					</Label>
					{/* Errors about the options as a whole, e.g. "at least 2 options are needed" */}
					<FormField
						control={form.control}
						name="options"
						render={() => (
							<FormItem>
								<FormMessage />
							</FormItem>
						)}
					/>
					<p className="text-sm text-muted-foreground">
						{t(
							selectedType === FieldTypes.MultipleChoices && !form.watch("partial_points")
								? "options-all-or-nothing-hint"
								: "options-points-hint",
						)}
					</p>
					<ol className="list-decimal list-inside space-y-4">
						{options.map((option, index) => (
							<li key={option.id} className="flex items-center gap-2">
								<FormField
									control={form.control}
									name={`options.${index}.label`}
									rules={{ required: t("requiredField") }}
									render={({ field }) => (
										<FormItem className="flex-1">
											<FormControl>
												<Input className="h-8" placeholder={t("option")} {...field} />
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<FormField
									control={form.control}
									name={`options.${index}.points`}
									rules={{ required: t("requiredField") }}
									render={({ field }) => (
										<FormItem className="w-20">
											<FormControl>
												<Input
													type="number"
													dir="ltr"
													className="h-8"
													aria-label={t("criteria-points")}
													{...field}
													onChange={(e) =>
														// "" while empty or typing "-", Number would turn it into 0
														field.onChange(e.target.value && Number(e.target.value))
													}
												/>
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
								<Button
									type="button"
									variant="ghost"
									size="sm"
									onClick={() => removeOption(index)}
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
						className="w-full border-dashed"
					>
						{t("add-option")}
					</Button>
				</div>
			)}
		</div>
	);
};
