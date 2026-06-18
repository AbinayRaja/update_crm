import {reverse, uniqBy} from 'lodash';

import {PaymentState, PaymentTypes} from '../actions/Payment/Payment';
import {
  ADD_PAYMENTS_FROM_DATE,
  ADD_PAYMENTS_SEARCH_TEXT,
  ADD_PAYMENTS_TO_DATE,
  CLEAR_DATE_FILTERS,
  CLEAR_PAYMENTS,
  CLEAR_SEARCH_VALUE,
  FETCH_PAYMENTS_COMPLETED,
  FETCH_PAYMENTS_ERROR,
  FETCH_PAYMENTS_STARTED,
  PAYMENTS_LAST_SYNC,
  UPDATE_PAYMENTS_CURRENT_PAGE,
} from '../actionTypes/payment.actions.types';

const INITIAL_STATE: PaymentState = {
  data: [],
  error: false,
  submitted: false,
  pagination: {
    totalCount: 0,
    currentPage: 1,
    perPage: 1000,
    totalPages: 0,
    nextPage: 0,
    prevPage: null,
    isFirstPage: false,
    isLastPage: false,
    startAt: null,
    endAt: null,
  },
  searchValue: '',
  lastSync: '',
  fromDate: '',
  toDate: '',
  totalAmount: 0,
};

function paymentsReducer(
  state = INITIAL_STATE,
  action: PaymentTypes,
): PaymentState {
  switch (action.type) {
    case FETCH_PAYMENTS_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_PAYMENTS_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: reverse(uniqBy(reverse([...data]), 'id')),
        pagination: {...action.payload.pagination},
        totalAmount: action.payload.totalAmount,
        submitted: false,
      };
    }
    case FETCH_PAYMENTS_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_PAYMENTS_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case CLEAR_PAYMENTS: {
      return {
        ...state,
        data: [],
        error: false,
        submitted: false,
        pagination: {
          totalCount: 0,
          currentPage: 1,
          perPage: 1000,
          totalPages: 0,
          nextPage: 0,
          prevPage: null,
          isFirstPage: false,
          isLastPage: false,
          startAt: null,
          endAt: null,
        },
        lastSync: '',
        totalAmount: 0,
      };
    }

    case ADD_PAYMENTS_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case PAYMENTS_LAST_SYNC: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }

    case ADD_PAYMENTS_FROM_DATE: {
      return {
        ...state,
        fromDate: action.payload,
      };
    }

    case ADD_PAYMENTS_TO_DATE: {
      return {
        ...state,
        toDate: action.payload,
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

    default:
      return state;
  }
}

export default paymentsReducer;
