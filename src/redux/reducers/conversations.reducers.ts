import {
  ConversationState,
  ConversationTypes,
} from '../actions/Conversation/Conversation';
import {
  FETCH_CONVERSATION_COMPLETED,
  FETCH_CONVERSATION_ERROR,
  FETCH_CONVERSATION_STARTED,
  UPDATE_CONVERSATION_CURRENT_PAGE,
  CLEAR_CONVERSATIONS,
  ADD_CONVERSATION_FILTER_TYPE,
  ADD_CONVERSATION_SEARCH_TEXT,
  CONVERSATION_LAST_SYNC_DATE,
  UPDATE_CONVERSATION_MESSAGECOUNT,
  ADD_FROM_DATE,
  ADD_TO_DATE,
  CLEAR_DATE_FILTERS,
  CLEAR_SEARCH_VALUE,
  CLEAR_FILTER_TYPE,
  ADD_CONVERSATION_FILTER_TYPES,
  ADD_CASE_TYPES,
  ADD_ASSIGNEE_ID,
} from '../actionTypes/conversation.actions.types';
import { reverse, uniqBy } from 'lodash';

const INITIAL_STATE: ConversationState = {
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
  filterTypes: ['All'],
  filterType: '',
  searchValue: '',
  lastSync: '',
  fromDate: '',
  toDate: '',
  assignee_id: 0,
  caseTypes: [],
};

function conversationsReducer(
  state = INITIAL_STATE,
  action: ConversationTypes,
): ConversationState {
  switch (action.type) {
    case FETCH_CONVERSATION_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_CONVERSATION_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: reverse(uniqBy(reverse([...data]), 'id')),
        pagination: { ...action.payload.pagination },
        submitted: false,
      };
    }
    case FETCH_CONVERSATION_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }
    case 'SET_SELECTED_CASE_TYPE':
      return {
        ...state,
        selectedCaseType: action.payload,
      };

    case UPDATE_CONVERSATION_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: { ...pagination },
      };
    }

    case ADD_CONVERSATION_FILTER_TYPES: {
      return {
        ...state,
        filterTypes: [...state.filterTypes, ...action.payload],
      };
    }

    case CLEAR_CONVERSATIONS: {
      return {
        ...state,
        data: [],
        error: false,
        submitted: false,
        assignee_id: 0,
        pagination: {
          totalCount: 0,
          currentPage: 1,
          perPage: 20,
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
    case ADD_CONVERSATION_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }

    case ADD_CASE_TYPES: {
      return {
        ...state,
        caseTypes: action.payload,
      };
    }

    case ADD_CONVERSATION_SEARCH_TEXT: {
      return {
        ...state,
        searchValue: action.payload,
      };
    }

    case CONVERSATION_LAST_SYNC_DATE: {
      return {
        ...state,
        lastSync: action.payload,
      };
    }

    case UPDATE_CONVERSATION_MESSAGECOUNT: {
      state.data.forEach(data => {
        if (data.id === action.payload) {
          data.unread_message_count = 0;
        }
      });
      return {
        ...state,
      };
    }

    case ADD_FROM_DATE: {
      return {
        ...state,
        fromDate: action.payload,
      };
    }

    case ADD_TO_DATE: {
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

    case CLEAR_FILTER_TYPE: {
      return {
        ...state,
        filterType: '',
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

export default conversationsReducer;
