import {reverse, uniqBy} from 'lodash';
import {
  BulkAssignState,
  BulkAssignTypes,
} from '../actions/BulkAssign/BulkAssign';
import {
  ADD_BULKASSIGN_ASSIGNEE_ID,
  ADD_FROM_DATE1,
  ADD_TO_DATE1,
  ADD_BULKASSIGN_FILTER_TYPE,
  ADD_BULKASSIGN_SEARCH_TEXT,
  CLEAR_DATE_FILTERS,
  CLEAR_FILTER_TYPE,
  CLEAR_SEARCH_VALUE,
  CLEAR_BULK_ASSIGN,
  FETCH_BULKASSIGN_COMPLETED,
  FETCH_BULKASSIGN_ERROR,
  FETCH_BULKASSIGN_STARTED,
  UPDATE_BULKASSIGN_CURRENT_PAGE,
  BULKASSIGN_LAST_SYNC_DATE,
} from '../actionTypes/bulkAssign.action.type';

const INITIAL_STATE: BulkAssignState = {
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

function bulkAssignReducer(
  state = INITIAL_STATE,
  action: BulkAssignTypes,
): BulkAssignState {
  switch (action.type) {
    case FETCH_BULKASSIGN_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_BULKASSIGN_COMPLETED: {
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
    case BULKASSIGN_LAST_SYNC_DATE: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }

    case FETCH_BULKASSIGN_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_BULKASSIGN_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case CLEAR_BULK_ASSIGN: {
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

    case ADD_BULKASSIGN_SEARCH_TEXT: {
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

    case ADD_BULKASSIGN_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }
    case ADD_BULKASSIGN_ASSIGNEE_ID: {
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
export default bulkAssignReducer;
