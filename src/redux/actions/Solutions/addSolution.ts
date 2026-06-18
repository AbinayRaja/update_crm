import {ADD_SOLUTION} from '../../actionTypes/solutionsList.actions.types';

export const addSolution = (data: any) => ({
  payload: data,
  type: ADD_SOLUTION,
});
