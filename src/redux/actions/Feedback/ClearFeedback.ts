import {
  CLEAR_FEEDBACK,
  CLEAR_FEEDBACK_DATE_FILTERS,
  CLEAR_FEEDBACK_FILTER_TYPE,
  CLEAR_FEEDBACK_SEARCH_VALUE,
} from '../../actionTypes/feedback.actions.types';

export const clearFeedbacks = () => ({
  type: CLEAR_FEEDBACK,
});

export const clearFeedbackDateFilters = () => ({
  type: CLEAR_FEEDBACK_DATE_FILTERS,
});

export const clearFeedbackSearchValue = () => ({
  type: CLEAR_FEEDBACK_SEARCH_VALUE,
});

export const clearFilterType = () => ({
  type: CLEAR_FEEDBACK_FILTER_TYPE,
});
