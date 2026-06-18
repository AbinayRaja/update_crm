import {reverse, uniqBy} from 'lodash';
import {UsersState, UsersTypes} from '../actions/Users/Users';
import {
  ADD_USERS_ASSIGNEE_ID,
  ADD_FROM_DATE1,
  ADD_TO_DATE1,
  ADD_USERS_FILTER_TYPE,
  ADD_USERS_SEARCH_TEXT,
  CLEAR_DATE_FILTERS,
  CLEAR_FILTER_TYPE,
  CLEAR_SEARCH_VALUE,
  CLEAR_USERS,
  FETCH_USER_COMPLETED,
  FETCH_USER_ERROR,
  FETCH_USER_STARTED,
  UPDATE_USERS_CURRENT_PAGE,
  USER_LAST_SYNC_DATE,
} from '../actionTypes/users.action.type';

const INITIAL_STATE: UsersState = {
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
};

function usersReducer(state = INITIAL_STATE, action: UsersTypes): UsersState {
  switch (action.type) {
    case FETCH_USER_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_USER_COMPLETED: {
      const data = [...state.data, ...action?.payload?.data];
      return {
        ...state,
        data: reverse(uniqBy(reverse([...data]), 'id')),
        pagination:
          action?.payload?.pagination === undefined
            ? {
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
              }
            : {...action?.payload?.pagination},
        submitted: false,
      };
    }
    case USER_LAST_SYNC_DATE: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }

    case FETCH_USER_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_USERS_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case CLEAR_USERS: {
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

    case ADD_USERS_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }
    case ADD_USERS_ASSIGNEE_ID: {
      // const data = [...state.data, ...action?.payload?.data];

      return {
        ...state,
        assignee_id: action.payload,
        submitted: false,
      };
    }

    default:
      return state;
  }
}
export default usersReducer;
