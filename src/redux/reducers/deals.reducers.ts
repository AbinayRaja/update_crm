import {reverse, uniqBy} from 'lodash';
import {
  ADD_ASSIGNEE_ID,
  ADD_DEAL_FILTER_TYPE,
  ADD_DEAL_FILTER_TYPES,
  ADD_DEAL_SEARCH_TEXT,
  ADD_FROM_DATE_DEAL,
  ADD_TO_DATE_DEAL,
  CLEAR_DEAL,
  CLEAR_DEAL_DATE_FILTERS,
  CLEAR_DEAL_FILTER_TYPE,
  CLEAR_DEAL_SEARCH_VALUE,
  DEAL_LAST_SYNC_DATE,
  FETCH_DEAL_COMPLETED,
  FETCH_DEAL_FAILIURE,
  FETCH_DEAL_STARTED,
  UPDATE_DEAL_CURRENT_PAGE,
} from '../actionTypes/deal.action.types';
import {DealTypes, DealState} from '../actions/Deals/Deals.interface';

const DEAL_INITIAL_STATE: DealState = {
  submitted: false,
  error: false,
  data: [],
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
  filterTypes: ['All', 'Open', 'Closed'],
  filterType: '',
  searchValue: '',
  lastSync: '',
  fromDate: '',
  toDate: '',
  assignee_id: 0,
};

function dealsReducer(
  state = DEAL_INITIAL_STATE,
  action: DealTypes,
): DealState {
  switch (action.type) {
    case FETCH_DEAL_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_DEAL_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: reverse(uniqBy(reverse([...data]), 'id')),
        pagination: {...action.payload.pagination},
        submitted: false,
      };
    }
    case FETCH_DEAL_FAILIURE: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }
    case ADD_DEAL_FILTER_TYPES: {
      return {
        ...state,
        filterTypes: [...state.filterTypes, ...action.payload],
      };
    }

    case ADD_DEAL_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }

    case ADD_FROM_DATE_DEAL: {
      return {
        ...state,
        fromDate: action.payload,
      };
    }

    case ADD_TO_DATE_DEAL: {
      return {
        ...state,
        toDate: action.payload,
      };
    }
    case ADD_DEAL_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case CLEAR_DEAL: {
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
    case CLEAR_DEAL_DATE_FILTERS: {
      return {
        ...state,
        fromDate: '',
        toDate: '',
      };
    }

    case CLEAR_DEAL_SEARCH_VALUE: {
      return {
        ...state,
        searchValue: '',
      };
    }

    case CLEAR_DEAL_FILTER_TYPE: {
      return {
        ...state,
        filterType: '',
      };
    }
    case DEAL_LAST_SYNC_DATE: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }
    case UPDATE_DEAL_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }
    case ADD_ASSIGNEE_ID: {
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

export default dealsReducer;
