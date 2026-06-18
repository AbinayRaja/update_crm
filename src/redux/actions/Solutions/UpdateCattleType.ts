import {UPDATE_CATTLE_TYPE} from '../../actionTypes/solutionsList.actions.types';

export const updateCattleType = (data: string) => ({
  payload: data,
  type: UPDATE_CATTLE_TYPE,
});
