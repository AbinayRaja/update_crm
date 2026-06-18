import {ADD_SOLUTION_SEARCH_TEXT} from '../../actionTypes/solutionsList.actions.types';

export const addCaseSearchText = (data: string) => ({
  payload: data,
  type: ADD_SOLUTION_SEARCH_TEXT,
});
