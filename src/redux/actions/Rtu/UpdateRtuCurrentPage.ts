import {UPDATE_RTU_CURRENT_PAGE} from '../../actionTypes/rtu.actions.types';

export const updateRtuCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_RTU_CURRENT_PAGE,
});
