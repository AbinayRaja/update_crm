import {
  FETCH_SOLUTION_COMPLETED,
  FETCH_SOLUTION_ERROR,
  FETCH_SOLUTION_STARTED,
} from '../../actionTypes/solutionsList.actions.types';

export const fetchSolutionsStart = () => ({
  type: FETCH_SOLUTION_STARTED,
});

export const fetchSolutionsSuccess = (data: any) => ({
  payload: data,
  type: FETCH_SOLUTION_COMPLETED,
});

export const fetchSolutionsFailure = () => ({
  type: FETCH_SOLUTION_ERROR,
});
