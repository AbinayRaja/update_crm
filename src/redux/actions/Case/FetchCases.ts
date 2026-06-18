import {
  FETCH_CASE_COMPLETED,
  FETCH_CASE_ERROR,
  FETCH_CASE_STARTED,
} from '../../actionTypes/case.actions.types';

export const fetchCaseStart = () => ({
  type: FETCH_CASE_STARTED,
});

export const fetchCaseSuccess = (data: any) => ({
  payload: data,
  type: FETCH_CASE_COMPLETED,
});

export const fetchCaseFailure = () => ({
  type: FETCH_CASE_ERROR,
});
