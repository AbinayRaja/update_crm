import {
  ADD_ASSIGNEE_ID,
  ADD_FROM_DATE1,
  ADD_TO_DATE1,
  ADD_FOLLOW_FILTER_TYPE,
  ADD_FOLLOW_FILTER_TYPES,
  ADD_USERS_SEARCH_TEXT,
  ADD_FILTER_STATUS,
} from '../../actionTypes/followup.actions.types';

export const addFilterType = (data: string) => ({
  payload: data,
  type: ADD_FOLLOW_FILTER_TYPE,
});

export const addFilterTypes = (data: any) => ({
  payload: data,
  type: ADD_FOLLOW_FILTER_TYPES,
});

export const addFilterStatus = (status: string | null) => ({
  type: ADD_FILTER_STATUS,
  payload: status,
});

export const addSearchText = (data: string) => ({
  payload: data,
  type: ADD_USERS_SEARCH_TEXT,
});

export const addFromDate = (data: string) => ({
  payload: data,
  type: ADD_FROM_DATE1,
});

export const addToDate = (data: string) => ({
  payload: data,
  type: ADD_TO_DATE1,
});

export const addAssigneeId = (data: number) => ({
  payload: data,
  type: ADD_ASSIGNEE_ID,
});
