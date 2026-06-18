import {
  ADD_ASSIGNEE_ID,
  ADD_CONVERSATION_FILTER_TYPE,
  ADD_CONVERSATION_FILTER_TYPES,
  ADD_CONVERSATION_SEARCH_TEXT,
  ADD_FROM_DATE,
  ADD_TO_DATE,
  ADD_CASE_TYPES
} from '../../actionTypes/conversation.actions.types';

export const addFilterType = (data: string) => ({
  payload: data,
  type: ADD_CONVERSATION_FILTER_TYPE,
});

export const addFilterTypes = (data: any) => ({
  payload: data,
  type: ADD_CONVERSATION_FILTER_TYPES,
});
export const addCaseTypes = (data: any) => ({
  payload: data,
  type: ADD_CASE_TYPES,
});
export const addSearchText = (data: string) => ({
  payload: data,
  type: ADD_CONVERSATION_SEARCH_TEXT,
});

export const setSelectedCaseType = (data: string) => ({
  type: 'SET_SELECTED_CASE_TYPE',
  payload: data,
});
export const addFromDate = (data: string) => ({
  payload: data,
  type: ADD_FROM_DATE,
});

export const addToDate = (data: string) => ({
  payload: data,
  type: ADD_TO_DATE,
});

export const addAssigneeId = (data: number) => ({
  payload: data,
  type: ADD_ASSIGNEE_ID,
});
