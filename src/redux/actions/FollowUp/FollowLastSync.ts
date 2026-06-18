import {FOLLOW_LAST_SYNC_DATE} from '../../actionTypes/followup.actions.types';

export const FollowLastSync = (data: string) => ({
  payload: data,
  type: FOLLOW_LAST_SYNC_DATE,
});
