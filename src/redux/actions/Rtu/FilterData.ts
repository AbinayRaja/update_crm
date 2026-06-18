import {
  ADD_RTU_SEARCH_TEXT,
  ADD_RTU_FROM_DATE,
  ADD_RTU_TO_DATE,
  ADD_RTU_FILTER_TYPE,
} from '../../actionTypes/rtu.actions.types';

export const addRtuFilterType = (data: string) => ({
  payload: data,
  type: ADD_RTU_FILTER_TYPE,
});
export const addRtuSearchText = (data: string) => ({
  payload: data,
  type: ADD_RTU_SEARCH_TEXT,
});

export const addRtuFromDate = (data: string) => ({
  payload: data,
  type: ADD_RTU_FROM_DATE,
});

export const addRtuToDate = (data: string) => ({
  payload: data,
  type: ADD_RTU_TO_DATE,
});
