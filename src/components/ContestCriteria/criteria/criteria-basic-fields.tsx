import type React from "react";
import { useFormContext } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CriterionOption } from "../../../types";
import { getMaxPoints, hasOptions } from "./option-points";

export const CriteriaBasicFields: React.FC = () => {
	const { t } = useTranslation();
	const form = useFormContext();
	const resourcetype: string | undefined = form.watch("resourcetype");
	const options: CriterionOption[] | undefined = form.watch("options");

	return (
		<div className="space-y-4">
			<FormField
				control={form.control}
				name="label"
				rules={{ required: t("requiredField") }}
				render={({ field }) => (
					<FormItem>
						<FormLabel>{t("criteria-title")}</FormLabel>
						<FormControl>
							<Input placeholder={t("criteria-title")} {...field} />
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			<FormField
				control={form.control}
				name="description"
				rules={{ required: t("requiredField") }}
				render={({ field }) => (
					<FormItem>
						<FormLabel>{t("criteria-description")}</FormLabel>
						<FormControl>
							<Textarea placeholder={t("criteria-description")} {...field} />
						</FormControl>
						<FormMessage />
					</FormItem>
				)}
			/>
			{hasOptions(resourcetype) ? (
				<div className="space-y-2">
					<Label>{t("criteria-points")}</Label>
					<p className="text-sm text-muted-foreground">
						{t("criteria-points-from-options", {
							points: t("points", { count: getMaxPoints(resourcetype as string, options ?? []) }),
						})}
					</p>
				</div>
			) : (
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
		</div>
	);
};
