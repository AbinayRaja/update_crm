import {
  ADD_ONLINE_RESOURCE_SEARCH_TEXT,
  ADD_ONLINE_FROM_DATE,
  ADD_ONLINE_TO_DATE,
  ADD_ONLINE_RESOURCE_FILTER_TYPE,
} from '../../actionTypes/onlineResource.actions.types';

export const addFilterType = (data: string) => ({
  payload: data,
  type: ADD_ONLINE_RESOURCE_FILTER_TYPE,
});


export const addOnlineSearchText = (data: string) => ({
  payload: data,
  type: ADD_ONLINE_RESOURCE_SEARCH_TEXT,
});

export const addOnlineFromDate = (data: string) => ({
  payload: data,
  type: ADD_ONLINE_FROM_DATE,
});

export const addOnlineToDate = (data: string) => ({
  payload: data,
  type: ADD_ONLINE_TO_DATE,
});
