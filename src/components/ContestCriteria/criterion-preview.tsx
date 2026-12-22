import type React from "react";
import { useTranslation } from "react-i18next";
import { CriterionField } from "./criterion-field";

// A criterion as a member sees it
export const CriterionPreview: React.FC<{
	criterion: React.ComponentProps<typeof CriterionField>["criterion"];
}> = ({ criterion }) => {
	const { t } = useTranslation();

	return (
		<>
			<div className="flex justify-between items-center mb-2">
				<span className="font-semibold">{criterion.label}</span>
				<span className="text-muted-foreground italic text-sm">
					({t("points", { count: criterion.points })})
				</span>
			</div>
			{criterion.description && (
				<p className="text-sm text-muted-foreground mb-2">{criterion.description}</p>
			)}
			<CriterionField criterion={criterion} />
		</>
	);
};
