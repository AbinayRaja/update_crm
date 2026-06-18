import {
  FETCH_PROFESSOR_COMPLETED,
  FETCH_PROFESSOR_ERROR,
  FETCH_PROFESSOR_STARTED,
} from '../../actionTypes/professor.actions.types';

export const fetchProfessorStart = () => ({
  type: FETCH_PROFESSOR_STARTED,
});

export const fetchProfessorSuccess = (data: any) => ({
  payload: data,
  type: FETCH_PROFESSOR_COMPLETED,
});

export const fetchProfessorFailure = () => ({
  type: FETCH_PROFESSOR_ERROR,
});
