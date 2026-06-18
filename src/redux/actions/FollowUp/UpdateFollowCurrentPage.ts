import {UPDATE_FOLLOW_CURRENT_PAGE} from '../../actionTypes/followup.actions.types';

export const updateFollowupCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_FOLLOW_CURRENT_PAGE,
});


