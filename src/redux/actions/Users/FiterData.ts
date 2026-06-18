import {
  ADD_USERS_ASSIGNEE_ID,
  // ADD_USERS_ASSIGNEE_ID,
  ADD_FROM_DATE1,
  ADD_TO_DATE1,
  ADD_USERS_FILTER_TYPE,
  ADD_USERS_FILTER_TYPES,
  ADD_USERS_SEARCH_TEXT,
} from '../../actionTypes/users.action.type';

export const addFilterType = (data: string) => ({
  payload: data,
  type: ADD_USERS_FILTER_TYPE,
});

export const addFilterTypes = (data: any) => ({
  payload: data,
  type: ADD_USERS_FILTER_TYPES,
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

export const addUserAssigneeId = (data:number) =>({
  payload: data,
  type: ADD_USERS_ASSIGNEE_ID,
});
