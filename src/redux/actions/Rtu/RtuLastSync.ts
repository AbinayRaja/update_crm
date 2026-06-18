import {RTU_LAST_SYNC} from '../../actionTypes/rtu.actions.types';

export const rtuLastSync = (data: string) => ({
  payload: data,
  type: RTU_LAST_SYNC,
});
