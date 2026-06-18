import {
  FETCH_CROSTATUS_STARTED,
  FETCH_CROSTATUS_COMPLETED,
  FETCH_CROSTATUS_FAILURE,
  ADD_ASSIGNEE_ID,
  CLEAR_CROSTATUS,
  UPDATE_CROSTATUS_CURRENT_PAGE,
  SET_CRO_STATUSES,
} from '../actionTypes/crostatus.action.types';
import {CroState, CroTypes} from '../actions/CroStatus/CroStatus.interface';

const CROSTATUS_INITIAL_STATE: CroState = {
  submitted: false,
  error: false,
  data: [],
  croNames: [],
  croStatuses: [],
  status_type: '',
  pagination: {
    totalCount: 0,
    currentPage: 1,
    perPage: 10,
    totalPages: 0,
    nextPage: 0,
    prevPage: null,
    isFirstPage: false,
    isLastPage: false,
  },
  filterType: '',
  searchValue: '',
  lastSync: '',
  fromDate: '',
  toDate: '',
  assignee_id: 0,
};

function crostatusReducer(
  state = CROSTATUS_INITIAL_STATE,
  action: CroTypes,
): CroState {
  switch (action.type) {
    case FETCH_CROSTATUS_STARTED:
      return {
        ...state,
        submitted: true,
      };

    case FETCH_CROSTATUS_COMPLETED: {
      return {
        ...state,
        croNames: action.payload.data,
        pagination: action.payload.pagination,
        submitted: false,
      };
    }

    case FETCH_CROSTATUS_FAILURE:
      return {
        ...state,
        error: true,
        submitted: false,
      };

    case CLEAR_CROSTATUS:
      return {
        ...state,
        data: [],
        pagination: {...CROSTATUS_INITIAL_STATE.pagination},
        submitted: false,
      };

    case UPDATE_CROSTATUS_CURRENT_PAGE:
      return {
        ...state,
        pagination: {
          ...state.pagination,
          currentPage: action.payload,
        },
      };

    case ADD_ASSIGNEE_ID:
      return {
        ...state,
        assignee_id: action.payload,
        submitted: false,
      };

    case SET_CRO_STATUSES:
      return {
        ...state,
        croStatuses: action.payload.data,
        pagination: action.payload.pagination,
        submitted: false,
      };

    default:
      return state;
  }
}

export default crostatusReducer;
