import {
  FETCH_BULKASSIGN_COMPLETED,
  FETCH_BULKASSIGN_ERROR,
  FETCH_BULKASSIGN_STARTED,
} from '../../actionTypes/bulkAssign.action.type';

export const fetchBulkAssignStart = () => ({
  type: FETCH_BULKASSIGN_STARTED,
});

export const fetchBulkAssignSuccess = (data: any) => ({
  payload: data,
  type: FETCH_BULKASSIGN_COMPLETED,
});

export const fetchBulkAssignFailure = () => ({
  type: FETCH_BULKASSIGN_ERROR,
});
