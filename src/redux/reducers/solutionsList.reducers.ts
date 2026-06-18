import {CaseState, CaseTypes} from '../actions/Solutions/Case.d';
import {
  FETCH_SOLUTION_COMPLETED,
  FETCH_SOLUTION_ERROR,
  FETCH_SOLUTION_STARTED,
  UPDATE_SOLUTION_CURRENT_PAGE,
  ADD_SOLUTION_SEARCH_TEXT,
  CLEAR_SOLUTIONS,
  UPDATE_CATTLE_TYPE,
  ADD_SOLUTION,
} from '../actionTypes/solutionsList.actions.types';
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

function solutionReducer(state = INITIAL_STATE, action: CaseTypes): CaseState {
  switch (action.type) {
    case FETCH_SOLUTION_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_SOLUTION_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: uniqBy(data, 'id'),
        pagination: {...action.payload.pagination},
        submitted: false,
      };
    }
    case FETCH_SOLUTION_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_SOLUTION_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case ADD_SOLUTION_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case CLEAR_SOLUTIONS: {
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

export default solutionReducer;
