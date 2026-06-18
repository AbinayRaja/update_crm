import {UPDATE_ONLINE_RESOURCE_CURRENT_PAGE} from '../../actionTypes/onlineResource.actions.types';

export const updateOnlineResourceCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_ONLINE_RESOURCE_CURRENT_PAGE,
});
