import {
  ADD_ASSIGNEE_ID,
  ADD_DEAL_FILTER_TYPE,
  ADD_DEAL_FILTER_TYPES,
  ADD_DEAL_SEARCH_TEXT,
  ADD_FROM_DATE_DEAL,
  ADD_TO_DATE_DEAL,
} from '../../actionTypes/deal.action.types';

export const addFilterType = (data: any) => ({
  payload: data,
  type: ADD_DEAL_FILTER_TYPE,
});

export const addFilterTypes = (data: any) => ({
  payload: data,
  type: ADD_DEAL_FILTER_TYPES,
});

export const addSearchDealText = (data: string) => ({
  payload: data,
  type: ADD_DEAL_SEARCH_TEXT,
});

export const addFromDate = (data: string) => ({
  payload: data,
  type: ADD_FROM_DATE_DEAL,
});

export const addToDate = (data: string) => ({
  payload: data,
  type: ADD_TO_DATE_DEAL,
});

export const addAssigneeId = (data: number) => ({
  payload: data,
  type: ADD_ASSIGNEE_ID,
});
