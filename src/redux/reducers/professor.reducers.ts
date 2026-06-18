import {ProfessorState, ProfessorTypes} from '../actions/Professor/Professor.d';
import {
  ADD_PROFESSOR_FILTER_TYPE,
  CLEAR_PROFESSOR,
  FETCH_PROFESSOR_COMPLETED,
  FETCH_PROFESSOR_ERROR,
  FETCH_PROFESSOR_STARTED,
  UPDATE_PROFESSOR_CURRENT_PAGE,
} from '../actionTypes/professor.actions.types';
import {uniqBy} from 'lodash';

const INITIAL_STATE: ProfessorState = {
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
};

function professorReducer(
  state = INITIAL_STATE,
  action: ProfessorTypes,
): ProfessorState {
  switch (action.type) {

    case CLEAR_PROFESSOR: {
      return {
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
      };
    }


    case FETCH_PROFESSOR_STARTED: {
      return {
        ...state,
        submitted: true,
      };
    }
    case FETCH_PROFESSOR_COMPLETED: {
      const data = [...state.data, ...action.payload.data];
      return {
        ...state,
        data: uniqBy(data, 'id'),
        pagination: {...action.payload.pagination},
        submitted: false,
      };
    }
    case FETCH_PROFESSOR_ERROR: {
      return {
        ...state,
        error: true,
        submitted: false,
      };
    }

    case UPDATE_PROFESSOR_CURRENT_PAGE: {
      const pagination = {
        ...state.pagination,
      };
      pagination.currentPage = action.payload;
      return {
        ...state,
        pagination: {...pagination},
      };
    }

    case ADD_PROFESSOR_FILTER_TYPE: {
      return {
        ...state,
        filterType: action.payload,
      };
    }

    default:
      return state;
  }
}

export default professorReducer;
