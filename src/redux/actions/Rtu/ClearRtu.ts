import {
  CLEAR_RTU,
  CLEAR_RTU_DATE_FILTERS,
  CLEAR_RTU_SEARCH_VALUE,
  CLEAR_RTU_FILTER_TYPE,
} from '../../actionTypes/rtu.actions.types';

export const clearRtu = () => ({
  type: CLEAR_RTU,
});

export const clearRtuDateFilters = () => ({
  type: CLEAR_RTU_DATE_FILTERS,
});

export const clearRtuSearchValue = () => ({
  type: CLEAR_RTU_SEARCH_VALUE,
});

export const clearRtuFilterType = () => ({
  type: CLEAR_RTU_FILTER_TYPE,
});
