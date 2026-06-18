import {reverse, uniqBy} from 'lodash';
import {RtuState, RtuTypes} from '../actions/Rtu/Rtu';
import {
  FETCH_RTU_STARTED,
  FETCH_RTU_COMPLETED,
  FETCH_RTU_ERROR,
  UPDATE_RTU_CURRENT_PAGE,
  CLEAR_RTU,
  ADD_RTU_SEARCH_TEXT,
  RTU_LAST_SYNC,
  ADD_RTU_FROM_DATE,
  ADD_RTU_TO_DATE,
  CLEAR_RTU_DATE_FILTERS,
  CLEAR_RTU_SEARCH_VALUE,
  CLEAR_RTU_FILTER_TYPE,
  ADD_RTU_FILTER_TYPE,
  UPDATE_RTU_CONVERSATION_MESSAGECOUNT,
} from '../actionTypes/rtu.actions.types';

const INITIAL_STATE: RtuState = {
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
  filterType: '',
  searchValue: '',
  lastSync: '',
  fromDate: '',
  toDate: '',
};

function rtuReducer(state = INITIAL_STATE, action: RtuTypes): RtuState {
  switch (action.type) {
    case FETCH_RTU_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_RTU_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: reverse(uniqBy(reverse([...data]), 'id')),
        pagination: {...action.payload.pagination},
        submitted: false,
      };
    }
    case FETCH_RTU_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_RTU_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case CLEAR_RTU: {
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

    case ADD_RTU_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case RTU_LAST_SYNC: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }

    case ADD_RTU_FROM_DATE: {
      return {
        ...state,
        fromDate: action.payload,
      };
    }

    case ADD_RTU_TO_DATE: {
      return {
        ...state,
        toDate: action.payload,
      };
    }

    case CLEAR_RTU_DATE_FILTERS: {
      return {
        ...state,
        fromDate: '',
        toDate: '',
      };
    }

    case CLEAR_RTU_SEARCH_VALUE: {
      return {
        ...state,
        searchValue: '',
      };
    }

    case ADD_RTU_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }

    case CLEAR_RTU_FILTER_TYPE: {
      return {
        ...state,
        filterType: '',
      };
    }

    case UPDATE_RTU_CONVERSATION_MESSAGECOUNT: {
      state.data.forEach((data) => {
        if (data.id === action.payload) {
          data.unread_message_count = 0;
        }
      });
      return {
        ...state,
      };
    }

    default:
      return state;
  }
}

export default rtuReducer;
