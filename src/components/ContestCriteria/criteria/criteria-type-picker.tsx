import type React from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { FieldTypesIcons, FieldTypesOptions } from "../../../services/contest-criteria/consts";
import { colors } from "../../../styles";

interface CriteriaTypePickerProps {
	value: string;
	onSelect: (value: string) => void;
}

export const CriteriaTypePicker: React.FC<CriteriaTypePickerProps> = ({ value, onSelect }) => {
	const { t } = useTranslation();

	return (
		<fieldset className="grid gap-3 sm:grid-cols-2">
			<legend className="mb-3 text-sm font-medium">{t("criteria-type")}</legend>
			{FieldTypesOptions.map((o) => {
				const Icon = FieldTypesIcons[o.value];
				return (
					<Button
						key={o.value}
						type="button"
						variant="outline"
						className="h-14 justify-start gap-3 aria-pressed:border-primary"
						aria-pressed={o.value === value}
						autoFocus={o.value === value}
						onClick={() => onSelect(o.value)}
					>
						<Icon className="h-6 w-6" style={{ color: colors.orange }} />
						{t(o.label)}
					</Button>
				);
			})}
		</fieldset>
	);
};
