import { CheckIcon } from "@heroicons/react/24/outline";
import { ArrowLeft } from "lucide-react";
import type React from "react";
import { FormProvider, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Result } from "@/components/ui/result";
import { Spinner } from "@/components/ui/spinner";
import { FieldTypes } from "../../services/contest-criteria/consts";
import { useCriteriaById, useUpdateCriteria } from "../../services/contest-criteria/queries";
import type { Criterion, CriterionOption } from "../../types";
import { AnimatedPage } from "../../ui/animated-page";
import { isAtLeastSuperAdmin } from "../../util/roles";
import { useDashboardData } from "../../util/routes-data";
import Loader from "../Loader";
import {
	CriterionFormFields,
	type CriterionFormValues,
	useCriterionForm,
} from "./criteria/criterion-form";
import { CriterionTypeLabel } from "./criteria/criterion-type-label";
import { CriterionPreview } from "./criterion-preview";

const LIST_PATH = "/dashboard/contest-criteria";

// The points the server will compute for criteria that get them from their options
const previewPoints = (values: CriterionFormValues): number => {
	const points = (values.options ?? []).map((option: CriterionOption) => Number(option.points));
	if (values.resourcetype === FieldTypes.Radio) return Math.max(0, ...points);
	if (values.resourcetype === FieldTypes.MultipleChoices && values.partial_points) {
		return points.reduce((sum, p) => sum + Math.max(0, p), 0);
	}
	return values.points;
};

const LivePreview: React.FC = () => {
	const values = useWatch() as CriterionFormValues;

	return <CriterionPreview criterion={{ ...values, points: previewPoints(values) } as never} />;
};

const EditCriterionForm: React.FC<{ criterion: Criterion }> = ({ criterion }) => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { mutateAsync } = useUpdateCriteria();
	const { form, formRef, onSubmit, submitting, advancedOpen, setAdvancedOpen } = useCriterionForm(
		criterion as unknown as CriterionFormValues,
		async (values) => {
			await mutateAsync({ id: criterion.id, criterion: values as never });
			toast.success(t("criteria-updated"));
			navigate(LIST_PATH);
		},
	);

	return (
		<FormProvider {...form}>
			<div className="mb-4">
				<Badge variant="outline" className="py-1">
					<CriterionTypeLabel type={criterion.resourcetype} />
				</Badge>
				<p className="mt-2 text-sm text-muted-foreground">{t("criteria-type-change-warning")}</p>
			</div>
			<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
				<form id="criterion-form" ref={formRef} onSubmit={onSubmit} className="lg:col-span-7">
					<CriterionFormFields advancedOpen={advancedOpen} onAdvancedOpenChange={setAdvancedOpen} />
				</form>
				<div className="lg:col-span-5 lg:sticky lg:top-4 lg:self-start">
					<h3 className="text-xl font-semibold mb-4">{t("preview")}</h3>
					<div className="p-4 bg-muted">
						<div className="max-w-[350px] mx-auto bg-white rounded shadow-sm p-4">
							<LivePreview />
						</div>
					</div>
				</div>
			</div>
			<div className="sticky bottom-0 z-10 mt-6 flex justify-end gap-3 border-t bg-background py-3">
				<Button type="button" variant="outline" onClick={() => navigate(LIST_PATH)}>
					{t("cancel")}
				</Button>
				<Button type="submit" form="criterion-form" disabled={submitting}>
					{submitting ? <Spinner size="sm" /> : <CheckIcon className="h-4 w-4" />}
					{t("save")}
				</Button>
			</div>
		</FormProvider>
	);
};

export const CriterionEditPage: React.FC = () => {
	const { t } = useTranslation();
	const navigate = useNavigate();
	const { criterionId } = useParams<{ criterionId: string }>();
	const { currentUser } = useDashboardData();
	const canAccess = currentUser?.role !== undefined && isAtLeastSuperAdmin(currentUser.role);

	// The form is filled once, so always load a fresh copy and do not refetch while editing
	const { data: criterion, isLoading } = useCriteriaById(criterionId, undefined, {
		gcTime: 0,
		staleTime: Number.POSITIVE_INFINITY,
		retry: false,
	});

	if (!canAccess) {
		return <Result status="error" title={t("forbidden")} subTitle={t("notSuperAdmin")} />;
	}
	if (isLoading) return <Loader />;

	return (
		<AnimatedPage>
			<Button variant="ghost" size="sm" className="mb-2" onClick={() => navigate(LIST_PATH)}>
				<ArrowLeft className="h-4 w-4 rtl:rotate-180" />
				{t("back-to-criteria")}
			</Button>
			{criterion ? (
				<EditCriterionForm key={criterion.id} criterion={criterion} />
			) : (
				<Result status="warning" title={t("criterion-not-found")} />
			)}
		</AnimatedPage>
	);
};
