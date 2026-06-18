import {ADD_PROFESSOR_FILTER_TYPE, UPDATE_PROFESSOR_CURRENT_PAGE,CLEAR_PROFESSOR} from '../../actionTypes/professor.actions.types';

export const updateProfessorCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_PROFESSOR_CURRENT_PAGE,
});

export const addFilterType = (data: string) => ({
  payload: data,
  type: ADD_PROFESSOR_FILTER_TYPE,
});

export const clearprofessor = () => ({
  type: CLEAR_PROFESSOR,
});