import {UPDATE_CATTLE_TYPE} from '../../actionTypes/case.actions.types';

export const updateCattleType = (data: string) => ({
  payload: data,
  type: UPDATE_CATTLE_TYPE,
});
