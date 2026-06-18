import {UPDATE_FEEDBACK_CURRENT_PAGE} from '../../actionTypes/feedback.actions.types';

export const updateFeedbackCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_FEEDBACK_CURRENT_PAGE,
});
