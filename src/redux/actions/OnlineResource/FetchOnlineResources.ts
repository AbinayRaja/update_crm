import {
  FETCH_ONLINE_RESOURCE_COMPLETED,
  FETCH_ONLINE_RESOURCE_ERROR,
  FETCH_ONLINE_RESOURCE_STARTED,
} from '../../actionTypes/onlineResource.actions.types';

export const fetchOnlineResourceStart = () => ({
  type: FETCH_ONLINE_RESOURCE_STARTED,
});

export const fetchOnlineResourceSuccess = (data: any) => ({
  payload: data,
  type: FETCH_ONLINE_RESOURCE_COMPLETED,
});

export const fetchOnlineResourceFailure = () => ({
  type: FETCH_ONLINE_RESOURCE_ERROR,
});
