import {CaseState, CaseTypes} from '../actions/Case/Case.d';
import {
  FETCH_CASE_COMPLETED,
  FETCH_CASE_ERROR,
  FETCH_CASE_STARTED,
  UPDATE_CASE_CURRENT_PAGE,
  ADD_CASE_SEARCH_TEXT,
  CLEAR_CASES,
  UPDATE_CATTLE_TYPE,
  ADD_SOLUTION,
} from '../actionTypes/case.actions.types';
import {uniqBy} from 'lodash';

const INITIAL_STATE: CaseState = {
  data: [],
  error: false,
  submitted: false,
  pagination: {
    totalCount: 0,
    currentPage: 1,
    perPage: 10,
    totalPages: 0,
    nextPage: 0,
    prevPage: null,
    isFirstPage: false,
    isLastPage: false,
    startAt: null,
    endAt: null,
  },
  searchValue: '',
  cattleType: '',
};

function caseReducer(state = INITIAL_STATE, action: CaseTypes): CaseState {
  switch (action.type) {
    case FETCH_CASE_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_CASE_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: uniqBy(data, 'id'),
        pagination: {...action.payload.pagination},
        submitted: false,
      };
    }
    case FETCH_CASE_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_CASE_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case ADD_CASE_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case CLEAR_CASES: {
      const cattleType = state.cattleType;
      return {
        ...INITIAL_STATE,
        cattleType,
      };
    }

    case UPDATE_CATTLE_TYPE: {
      return {
        ...state,
        cattleType: action.payload,
      };
    }

    case ADD_SOLUTION: {
      return {
        ...state,
        data: [action.payload, ...state.data],
      };
    }

    default:
      return state;
  }
}

export default caseReducer;
