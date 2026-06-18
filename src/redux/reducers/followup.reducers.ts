import { reverse, uniqBy } from 'lodash';
import { FollowState, FollowTypes } from '../actions/FollowUp/Follow';
import {
  ADD_ASSIGNEE_ID,
  ADD_FROM_DATE1,
  ADD_TO_DATE1,
  ADD_FOLLOW_FILTER_TYPE,
  ADD_USERS_SEARCH_TEXT,
  CLEAR_DATE_FILTERS,
  CLEAR_FILTER_TYPE,
  CLEAR_SEARCH_VALUE,
  CLEAR_FOLLOW,
  FETCH_FOLLOW_COMPLETED,
  FETCH_FOLLOW_ERROR,
  FETCH_FOLLOW_STARTED,
  UPDATE_FOLLOW_CURRENT_PAGE,
  FOLLOW_LAST_SYNC_DATE,
  ADD_FILTER_STATUS,
} from '../actionTypes/followup.actions.types';

const INITIAL_STATE: FollowState = {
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
  assignee_id: 0,
  followup_type: false,

};

function followUpReducer(
  state = INITIAL_STATE,
  action: FollowTypes,
): FollowState {
  switch (action.type) {
    case FETCH_FOLLOW_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_FOLLOW_COMPLETED: {
      const data = [...state.data, ...action?.payload?.data];
      return {
        ...state,
        data: reverse(uniqBy(reverse([...data]), 'id')),
        pagination:
          action?.payload?.pagination === undefined
            ? {
              totalCount: 0,
              // currentPage: 1,
              // perPage: 10,
              totalPages: 0,
              nextPage: 0,
              prevPage: null,
              isFirstPage: false,
              isLastPage: false,
              startAt: null,
              endAt: null,
            }
            : { ...action?.payload?.pagination },
        submitted: false,
      };
    }
    case FOLLOW_LAST_SYNC_DATE: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }

    case FETCH_FOLLOW_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_FOLLOW_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      // pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: { ...pagination },
      };
    }

    case CLEAR_FOLLOW: {
      return {
        ...state,
        data: [],
        error: false,
        submitted: false,
        assignee_id: 0,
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

    case CLEAR_DATE_FILTERS: {
      return {
        ...state,
        fromDate: '',
        toDate: '',
      };
    }

    case CLEAR_SEARCH_VALUE: {
      return {
        ...state,
        searchValue: '',
      };
    }

    case CLEAR_FILTER_TYPE: {
      return {
        ...state,
        filterType: '',
      };
    }

    case ADD_USERS_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case ADD_FROM_DATE1: {
      return {
        ...state,
        fromDate: action.payload,
      };
    }

    case ADD_TO_DATE1: {
      return {
        ...state,
        toDate: action.payload,
      };
    }

    case ADD_FOLLOW_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }
    case ADD_ASSIGNEE_ID: {
      // const data = [...state.data, ...action?.payload?.data];.

      return {
        ...state,
        assignee_id: action.payload,
        submitted: false,
      };
    }
    case ADD_FILTER_STATUS:
      return { ...state, filterStatus: action.payload };

    default:
      return state;
  }
}
export default followUpReducer;
