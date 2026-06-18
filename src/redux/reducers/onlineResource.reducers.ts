import {
  OnlineResourceState,
  OnlineResourceTypes,
} from '../actions/OnlineResource/OnlineResource.d';
import {
  FETCH_ONLINE_RESOURCE_COMPLETED,
  FETCH_ONLINE_RESOURCE_ERROR,
  FETCH_ONLINE_RESOURCE_STARTED,
  UPDATE_ONLINE_RESOURCE_CURRENT_PAGE,
  CLEAR_ONLINE_RESOURCE,
  ADD_ONLINE_RESOURCE_SEARCH_TEXT,
  ONLINE_RESOURCE_LAST_SYNC,
  ADD_ONLINE_FROM_DATE,
  ADD_ONLINE_TO_DATE,
  CLEAR_ONLINE_DATE_FILTERS,
  CLEAR_ONLINE_SEARCH_VALUE,
  CLEAR_ONLINE_FILTER_TYPE,
  ADD_ONLINE_RESOURCE_FILTER_TYPE,
} from '../actionTypes/onlineResource.actions.types';
import {reverse, uniqBy} from 'lodash';

const INITIAL_STATE: OnlineResourceState = {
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
  filterType:'',
  searchValue: '',
  lastSync: '',
  fromDate: '',
  toDate: '',
};



function onlineResourceReducer(
  state = INITIAL_STATE,
  action: OnlineResourceTypes,
): OnlineResourceState {
  switch (action.type) {
    case FETCH_ONLINE_RESOURCE_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_ONLINE_RESOURCE_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: reverse(uniqBy(reverse([...data]), 'id')),
        pagination: {...action.payload.pagination},
        submitted: false,
      };
    }
    case FETCH_ONLINE_RESOURCE_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_ONLINE_RESOURCE_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case CLEAR_ONLINE_RESOURCE: {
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

    case ADD_ONLINE_RESOURCE_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case ONLINE_RESOURCE_LAST_SYNC: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }

    case ADD_ONLINE_FROM_DATE: {
      return {
        ...state,
        fromDate: action.payload,
      };
    }

    case ADD_ONLINE_TO_DATE: {
      return {
        ...state,
        toDate: action.payload,
      };
    }

    case CLEAR_ONLINE_DATE_FILTERS: {
      return {
        ...state,
        fromDate: '',
        toDate: '',
      };
    }
    case ADD_ONLINE_RESOURCE_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }

    case CLEAR_ONLINE_SEARCH_VALUE: {
      return {
        ...state,
        searchValue: '',
      };
    }

    case CLEAR_ONLINE_FILTER_TYPE: {
      return {
        ...state,
        filterType: '',
      };
    }

    default:
      return state;
  }
}

export default onlineResourceReducer;
