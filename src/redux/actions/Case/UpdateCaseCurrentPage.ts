import {UPDATE_CASE_CURRENT_PAGE} from '../../actionTypes/case.actions.types';

export const updateCaseCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_CASE_CURRENT_PAGE,
});
