import {
  FETCH_FEEDBACK_COMPLETED,
  FETCH_FEEDBACK_ERROR,
  FETCH_FEEDBACK_STARTED,
} from '../../actionTypes/feedback.actions.types';

export const fetchFeedbackStart = () => ({
  type: FETCH_FEEDBACK_STARTED,
});

export const fetchFeedbackSuccess = (data: any) => ({
  payload: data,
  type: FETCH_FEEDBACK_COMPLETED,
});

export const fetchFeedbackFailure = () => ({
  type: FETCH_FEEDBACK_ERROR,
});
