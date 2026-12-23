import { useCallback, useMemo } from "react";
import {
	useAddCriteria,
	useDeleteCriteria,
	useUpdateCriteriaOrder,
} from "../../../services/contest-criteria/queries";
import type { Criterion, CriterionCreateData, UUID } from "../../../types";
import { useContestCriteriaContext } from "../contest-criteria-context";

interface UseContestCriteriaOptions {
	sectionId?: UUID;
}

interface UseContestCriteriaReturn {
	criteriaItems: Criterion[];
	loading: boolean;
	actions: {
		add: (criterion: CriterionCreateData) => Promise<void>;
		remove: (id: string) => Promise<void>;
		updateOrder: (newCriteriaItems: Criterion[]) => Promise<Criterion[]>;
	};
}

export function useContestCriteria({
	sectionId,
}: UseContestCriteriaOptions = {}): UseContestCriteriaReturn {
	const { criteria } = useContestCriteriaContext();
	const addCriteriaMutation = useAddCriteria();
	const deleteCriteriaMutation = useDeleteCriteria();
	const updateCriteriaOrderMutation = useUpdateCriteriaOrder();

	const add = useCallback(
		async (criterion: CriterionCreateData): Promise<void> => {
			await addCriteriaMutation.mutateAsync(criterion);
		},
		[addCriteriaMutation],
	);

	const remove = useCallback(
		async (id: string): Promise<void> => {
			await deleteCriteriaMutation.mutateAsync(id);
		},
		[deleteCriteriaMutation],
	);

	const updateOrder = useCallback(
		async (newCriteriaItems: Criterion[]): Promise<Criterion[]> => {
			const newCriteriaItemsWithPositions = criteria.items.map((criterion) => {
				const newIndex = newCriteriaItems.findIndex((c) => c.id === criterion.id);
				return {
					...criterion,
					order_in_section: newIndex !== -1 ? newIndex : criterion.order_in_section,
				};
			});
			return await updateCriteriaOrderMutation.mutateAsync(newCriteriaItemsWithPositions);
		},
		[criteria.items, updateCriteriaOrderMutation],
	);

	const criteriaItems = useMemo(() => {
		if (!criteria.items) return [];
		let items = criteria.items;
		if (sectionId) {
			items = criteria.items.filter((s) => s.section_info?.id === sectionId);
		}
		return items.sort((a, b) => a.order_in_section - b.order_in_section);
	}, [criteria.items, sectionId]);

	const actions = useMemo(
		() => ({
			add,
			remove,
			updateOrder,
		}),
		[add, remove, updateOrder],
	);

	return {
		criteriaItems,
		loading: criteria.loading,
		actions,
	};
}
