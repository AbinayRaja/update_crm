import {
  FETCH_FOLLOW_STARTED,
  FETCH_FOLLOW_ERROR,
  FETCH_FOLLOW_COMPLETED,
} from '../../actionTypes/followup.actions.types';

export const fetchFollowStart = () => ({
  type: FETCH_FOLLOW_STARTED,
});

export const fetchFollowSuccess = (data: any) => ({
  payload: data,
  type: FETCH_FOLLOW_COMPLETED,
});

export const fetchFollowFailure = () => ({
  type: FETCH_FOLLOW_ERROR,
});
