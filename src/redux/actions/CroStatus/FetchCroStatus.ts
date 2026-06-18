import {
  FETCH_CROSTATUS_COMPLETED,
  FETCH_CROSTATUS_FAILIURE,
  FETCH_CROSTATUS_STARTED,
} from '../../actionTypes/crostatus.action.types';

//Code for Deals
export const fetch_CROSTATUS_Start = () => ({
  type: FETCH_CROSTATUS_STARTED,
});

export const fetch_CROSTATUS_Success = (data: any) => ({
  payload: data,
  type: FETCH_CROSTATUS_COMPLETED,
});

export const fetch_CROSTATUS_Failure = () => ({
  type: FETCH_CROSTATUS_FAILIURE,
});
