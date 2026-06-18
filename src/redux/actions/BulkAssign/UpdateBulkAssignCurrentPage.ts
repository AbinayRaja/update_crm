import {UPDATE_BULKASSIGN_CURRENT_PAGE} from '../../actionTypes/bulkAssign.action.type';

export const updateBulkAssignCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_BULKASSIGN_CURRENT_PAGE,
});
