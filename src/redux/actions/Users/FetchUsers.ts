import {
    FETCH_USER_COMPLETED,
    FETCH_USER_ERROR,
    FETCH_USER_STARTED,
  } from '../../actionTypes/users.action.type';
  
  export const fetchUserStart = () => ({
    type: FETCH_USER_STARTED,
  });
  
  export const fetchUserSuccess = (data: any) => ({
    payload: data,
    type: FETCH_USER_COMPLETED,
  });
  
  export const fetchUserFailure = () => ({
    type: FETCH_USER_ERROR,
  });
  