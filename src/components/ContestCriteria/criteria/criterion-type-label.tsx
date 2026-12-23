import type React from "react";
import { useTranslation } from "react-i18next";
import { FieldTypesIcons, FieldTypesOptions } from "../../../services/contest-criteria/consts";
import { colors } from "../../../styles";

export const CriterionTypeLabel: React.FC<{ type: string }> = ({ type }) => {
	const { t } = useTranslation();
	const Icon = FieldTypesIcons[type];
	const label = FieldTypesOptions.find((o) => o.value === type)?.label;

	return (
		<span className="flex items-center gap-2 font-medium">
			{Icon && <Icon className="h-6 w-6 shrink-0" style={{ color: colors.orange }} />}
			{label && t(label)}
		</span>
	);
};
