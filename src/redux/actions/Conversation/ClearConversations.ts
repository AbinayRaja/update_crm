import {
  CLEAR_CONVERSATIONS,
  CLEAR_DATE_FILTERS,
  CLEAR_SEARCH_VALUE,
  CLEAR_FILTER_TYPE,
} from '../../actionTypes/conversation.actions.types';

export const clearConversations = () => ({
  type: CLEAR_CONVERSATIONS,
});

export const clearDateFilters = () => ({
  type: CLEAR_DATE_FILTERS,
});

export const clearSearchValue = () => ({
  type: CLEAR_SEARCH_VALUE,
});

export const clearFilterType = () => ({
  type: CLEAR_FILTER_TYPE,
});
