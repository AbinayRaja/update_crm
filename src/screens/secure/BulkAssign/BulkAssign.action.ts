import { Dispatch } from 'redux';
import { http } from '../../../lib/http';
import {
  fetchBulkAssignFailure,
  fetchBulkAssignStart,
  fetchBulkAssignSuccess,
} from '../../../redux/actions/BulkAssign/FetchBulkAssign';
import { store } from '../../../redux/store';
import { BulkAssignState } from '../../../redux/actions/BulkAssign/BulkAssign';

const fetchAssignConversation = (
  status: number,
  sortOrder: string,
  sortDirection: 'Latest' | 'Oldest',
  assigneeId: number | null,
  fromDate: string,
  toDate: string,
): any => {
  const bulkAssign = store.getState().bulkAssign;

  const params: any = {
    from: fromDate || '',
    to: toDate || '',
    assignee_id: assigneeId,
  };

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchBulkAssignStart());
      http
        .get('/v1/conversations/bulkassign', { params })
        .then((response: any) => {

          const conversationsResponse = {
            data: Array.isArray(response?.data) ? response.data : [],
            pagination: response.pagination || {
              currentPage: 1,
              isLastPage: true,
              perPage: 10,
              // totalCount: response?.data?.length || 0,
              totalCount: Array.isArray(response?.data)
                ? response?.data?.reduce(
                  (sum, item) => sum + (item?.num_cases || 0),
                  0,
                )
                : 0,
            },
          } as BulkAssignState;
          dispatch(fetchBulkAssignSuccess(conversationsResponse));
          resolve(conversationsResponse);
        })
        .catch((error: any) => {
          dispatch(fetchBulkAssignFailure());
          reject(error.message);
        });
    });
};

const fetchUsersConversation = (
  status: number,
  sortOrder: string,
  sortDirection: 'Latest' | 'Oldest',
  assigneeId: number | null,
  fromDate: string,
  toDate: string,
): any => {
  const bulkAssign = store.getState().bulkAssign;

  const params: any = {
    from: fromDate || '',
    to: toDate || '',
    assignee_id: assigneeId,
  };

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchBulkAssignStart());
      http
        .get('/v1/users/bulkassign', { params })
        .then((response: any) => {

          const conversationsResponse = {
            data: Array.isArray(response?.data) ? response.data : [],
            pagination: response.pagination || {
              currentPage: 1,
              isLastPage: true,
              perPage: 10,
              // totalCount: response?.data?.length || 0,
              totalCount: Array.isArray(response?.data)
                ? response?.data?.reduce(
                  (sum, item) => sum + (item?.num_users || 0),
                  0,
                )
                : 0,
            },
          } as BulkAssignState;

          dispatch(fetchBulkAssignSuccess(conversationsResponse));
          resolve(conversationsResponse);
        })
        .catch((error: any) => {
          dispatch(fetchBulkAssignFailure());
          reject(error.message);
        });
    });
};

const fetchFollowups = (
  status: number,
  sortOrder: string,
  sortDirection: 'Latest' | 'Oldest',
  assigneeId: number | null,
  fromDate: string,
  toDate: string,
): any => {
  const bulkAssign = store.getState().bulkAssign;

  const params: any = {
    from_date: fromDate || '',
    to_date: toDate || '',
    assignee_id: assigneeId,
  };

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchBulkAssignStart());
      http
        .get('v1/followups/reassign', { params })
        .then((response: any) => {
          // console.log(JSON.stringify(response), 'followups');
          // const total = response?.data?.filter(e => !e.completed_at);

          const conversationsResponse = {
            data: Array.isArray(response?.data) ? response.data : [],
            pagination: response.pagination || {
              currentPage: 1,
              isLastPage: true,
              perPage: 10,
              totalCount: response?.total_followups || 0,
            },
          } as BulkAssignState;

          dispatch(fetchBulkAssignSuccess(conversationsResponse));
          resolve(conversationsResponse);
        })
        .catch((error: any) => {
          dispatch(fetchBulkAssignFailure());
          reject(error.message);
        });
    });
};

const assignToConversation = (params: any): any => {

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchBulkAssignStart());
      http
        .put('/v1/conversations/bulkassign', params)
        .then((response: any) => {

          const assignResponse = {
            data: [],
            message:
              response?.data?.message || 'Reassignment completed successfully',
            pagination: {
              currentPage: 1,
              isLastPage: true,
              perPage: 10,
              totalCount: 0,
            },
          } as unknown as BulkAssignState;
          dispatch(fetchBulkAssignSuccess(assignResponse));
          resolve(assignResponse);
        })
        .catch((error: any) => {
          dispatch(fetchBulkAssignFailure());
          reject(error);
        });
    });
};

const assignToUsers = (params: any): any => {

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchBulkAssignStart());
      http
        .put('/v1/users/bulkassign', params)
        .then((response: any) => {
          const assignResponse = {
            data: [],
            message:
              response?.data?.message || 'Reassignment completed successfully',
            pagination: {
              currentPage: 1,
              isLastPage: true,
              perPage: 10,
              totalCount: 0,
            },
          } as unknown as BulkAssignState;
          dispatch(fetchBulkAssignSuccess(assignResponse));
          resolve(assignResponse);
        })
        .catch((error: any) => {
          dispatch(fetchBulkAssignFailure());
          reject(error);
        });
    });
};
const assignToFollowups = (params: any): any => {

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchBulkAssignStart());
      http
        .post('/v1/followups/reassign', params)
        .then((response: any) => {
          // console.log(response, 'response');

          const assignResponse = {
            data: [],
            message:
              response?.data?.message || 'Reassignment completed successfully',
            pagination: {
              currentPage: 1,
              isLastPage: true,
              perPage: 10,
              totalCount: 0,
            },
          } as unknown as BulkAssignState;
          dispatch(fetchBulkAssignSuccess(assignResponse));
          resolve(assignResponse);
        })
        .catch((error: any) => {
          dispatch(fetchBulkAssignFailure());
          reject(error);
        });
    });
};

export {
  fetchAssignConversation,
  fetchUsersConversation,
  fetchFollowups,
  assignToConversation,
  assignToUsers,
  assignToFollowups,
};
