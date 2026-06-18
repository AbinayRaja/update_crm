import {BULKASSIGN_LAST_SYNC_DATE} from '../../actionTypes/bulkAssign.action.type';

export const bulkassignLastSync = (data: string) => ({
  payload: data,
  type: BULKASSIGN_LAST_SYNC_DATE,
});
