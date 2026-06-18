import {
  ADD_FEEDBACK_SEARCH_TEXT,
  ADD_FEEDBACK_FROM_DATE,
  ADD_FEEDBACK_TO_DATE,
  ADD_FEEDBACK_FILTER_TYPE,
  ADD_FEEDBACK_FILTER_TYPES,
} from '../../actionTypes/feedback.actions.types';

export const addFilterType = (data: string) => ({
  payload: data,
  type: ADD_FEEDBACK_FILTER_TYPE,
});
export const addFilterTypes = (data: any) => ({
  payload: data,
  type: ADD_FEEDBACK_FILTER_TYPES,
});

export const addFeedbackSearchText = (data: string) => ({
  payload: data,
  type: ADD_FEEDBACK_SEARCH_TEXT,
});

export const addFeedbackFromDate = (data: string) => ({
  payload: data,
  type: ADD_FEEDBACK_FROM_DATE,
});

export const addFeedbackToDate = (data: string) => ({
  payload: data,
  type: ADD_FEEDBACK_TO_DATE,
});
