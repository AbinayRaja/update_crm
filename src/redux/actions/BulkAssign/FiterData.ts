import {
  ADD_BULK_ASSIGN_ASSIGNEE_ID,
  // ADD_BULKASSIGN_ASSIGNEE_ID,
  ADD_FROM_DATE1,
  ADD_TO_DATE1,
  ADD_BULKASSIGN_FILTER_TYPE,
  ADD_BULKASSIGN_FILTER_TYPES,
  ADD_BULKASSIGN_SEARCH_TEXT,
} from '../../actionTypes/bulkAssign.action.type';

export const addFilterType = (data: string) => ({
  payload: data,
  type: ADD_BULKASSIGN_FILTER_TYPE,
});

export const addFilterTypes = (data: any) => ({
  payload: data,
  type: ADD_BULKASSIGN_FILTER_TYPES,
});

export const addSearchText = (data: string) => ({
  payload: data,
  type: ADD_BULKASSIGN_SEARCH_TEXT,
});

export const addFromDate = (data: string) => ({
  payload: data,
  type: ADD_FROM_DATE1,
});

export const addToDate = (data: string) => ({
  payload: data,
  type: ADD_TO_DATE1,
});

export const addBulkAssignAssigneeId = (data:number) =>({
  payload: data,
  type: ADD_BULK_ASSIGN_ASSIGNEE_ID,
});
