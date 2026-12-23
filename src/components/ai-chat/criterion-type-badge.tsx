import type React from "react";
import { useTranslation } from "react-i18next";
import { Badge } from "@/components/ui/badge";
import {
	FieldTypes,
	FieldTypesIcons,
	FieldTypesOptions,
} from "../../services/contest-criteria/consts";
import type { AIProposalCriterion } from "../../types";

/** The type of a criterion with its icon, the same in the cards of new and edited criteria. */
export const CriterionTypeBadge: React.FC<{
	resourcetype: AIProposalCriterion["resourcetype"];
}> = ({ resourcetype }) => {
	const { t } = useTranslation();
	const typeOption = FieldTypesOptions.find((option) => option.value === resourcetype);
	const Icon = FieldTypesIcons[resourcetype] ?? FieldTypesIcons[FieldTypes.Text];

	if (!typeOption) return null;

	return (
		<Badge variant="outline" className="gap-1 font-normal">
			<Icon className="size-3.5 shrink-0" aria-hidden="true" />
			{t(typeOption.label)}
		</Badge>
	);
};
