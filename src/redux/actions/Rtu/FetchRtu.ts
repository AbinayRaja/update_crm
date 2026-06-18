import {
  FETCH_RTU_COMPLETED,
  FETCH_RTU_ERROR,
  FETCH_RTU_STARTED,
} from '../../actionTypes/rtu.actions.types';

export const fetchRtuStart = () => ({
  type: FETCH_RTU_STARTED,
});

export const fetchRtuSuccess = (data: any) => ({
  payload: data,
  type: FETCH_RTU_COMPLETED,
});

export const fetchRtuFailure = () => ({
  type: FETCH_RTU_ERROR,
});
