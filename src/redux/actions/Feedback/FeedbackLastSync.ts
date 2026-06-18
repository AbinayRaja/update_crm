import {FEEDBACK_LAST_SYNC} from '../../actionTypes/feedback.actions.types';

export const feedbackLastSync = (data: string) => ({
  payload: data,
  type: FEEDBACK_LAST_SYNC,
});
