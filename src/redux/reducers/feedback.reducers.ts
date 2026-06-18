import {FeedbackState, FeedbackTypes} from '../actions/Feedback/Feedback.d';
import {
  FETCH_FEEDBACK_COMPLETED,
  FETCH_FEEDBACK_ERROR,
  FETCH_FEEDBACK_STARTED,
  UPDATE_FEEDBACK_CURRENT_PAGE,
  CLEAR_FEEDBACK,
  ADD_FEEDBACK_SEARCH_TEXT,
  FEEDBACK_LAST_SYNC,
  ADD_FEEDBACK_FROM_DATE,
  ADD_FEEDBACK_TO_DATE,
  CLEAR_FEEDBACK_DATE_FILTERS,
  CLEAR_FEEDBACK_SEARCH_VALUE,
  CLEAR_FEEDBACK_FILTER_TYPE,
  ADD_FEEDBACK_FILTER_TYPE,
  ADD_FEEDBACK_FILTER_TYPES,
} from '../actionTypes/feedback.actions.types';
import {reverse, uniqBy} from 'lodash';

const INITIAL_STATE: FeedbackState = {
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
  filterTypes:['All'],
  filterType:'',
  searchValue: '',
  lastSync: '',
  fromDate: '',
  toDate: '',
};

function feedbackReducer(
  state = INITIAL_STATE,
  action: FeedbackTypes,
): FeedbackState {
  switch (action.type) {
    case FETCH_FEEDBACK_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_FEEDBACK_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: reverse(uniqBy(reverse([...data]), 'id')),
        pagination: {...action.payload.pagination},
        submitted: false,
      };
    }
    case FETCH_FEEDBACK_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_FEEDBACK_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case CLEAR_FEEDBACK: {
      return {
        ...state,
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
        lastSync: '',
      };
    }

    case ADD_FEEDBACK_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case FEEDBACK_LAST_SYNC: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }

    case ADD_FEEDBACK_FROM_DATE: {
      return {
        ...state,
        fromDate: action.payload,
      };
    }

    case ADD_FEEDBACK_TO_DATE: {
      return {
        ...state,
        toDate: action.payload,
      };
    }

    case CLEAR_FEEDBACK_DATE_FILTERS: {
      return {
        ...state,
        fromDate: '',
        toDate: '',
      };
    }

    case ADD_FEEDBACK_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }

    case CLEAR_FEEDBACK_SEARCH_VALUE: {
      return {
        ...state,
        searchValue: '',
      };
    }

    case CLEAR_FEEDBACK_FILTER_TYPE: {
      return {
        ...state,
        filterType: '',
      };
    }

    case ADD_FEEDBACK_FILTER_TYPES: {
      return {
        ...state,
        filterTypes: [...state.filterTypes, ...action.payload],
      };
    }


    default:
      return state;
  }
}

export default feedbackReducer;
