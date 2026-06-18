import {ONLINE_RESOURCE_LAST_SYNC} from '../../actionTypes/onlineResource.actions.types';

export const onlineResourceLastSync = (data: string) => ({
  payload: data,
  type: ONLINE_RESOURCE_LAST_SYNC,
});
