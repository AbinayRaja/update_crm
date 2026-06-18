import {UPDATE_SOLUTION_CURRENT_PAGE} from '../../actionTypes/solutionsList.actions.types';

export const updateCaseCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_SOLUTION_CURRENT_PAGE,
});
