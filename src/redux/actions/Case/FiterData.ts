import {ADD_CASE_SEARCH_TEXT} from '../../actionTypes/case.actions.types';

export const addCaseSearchText = (data: string) => ({
  payload: data,
  type: ADD_CASE_SEARCH_TEXT,
});
