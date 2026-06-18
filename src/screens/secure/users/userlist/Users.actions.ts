import { Dispatch } from 'redux';
import { http } from '../../../../../src/lib/http';
import {
  fetchUserFailure,
  fetchUserStart,
  fetchUserSuccess,
} from '../../../../redux/actions/Users/FetchUsers';
import { store } from '../../../../../src/redux/store';
import { UserState } from '../../../../redux/actions/Users/Users';

const fetchUsersData = (status: any, filterFromDate: string, filterToDate: string) => {
  const users = store.getState().users;
  const fromDate = filterFromDate;
  const toDate = filterToDate;

  const isDateRangeSelected =
    fromDate !== null &&
    fromDate !== '' &&
    toDate !== null &&
    toDate !== '';

  const isValidUserType =
    users.filterType === 'New User' || users.filterType === 'Existing User';

  const params: any = {
    status: status,
    page: users.pagination.currentPage,
    perPage: 20,
  };

  if (users.assignee_id !== 0) {
    params.assignee_id = users.assignee_id;
  }

  if (isValidUserType) {
    params.userType = users.filterType;
  }

  if (users.searchValue !== '') {
    params.mobileNo = users.searchValue;
  }

  if (isDateRangeSelected) {
    params.from = fromDate;
    params.to = toDate;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchUserStart());
      http
        .get('/v1/users_list', { params })
        .then((response: any) => {
          const conversationsResponse = {
            data: response.users,
            pagination: response.pagination,
          } as UserState;

          dispatch(fetchUserSuccess(conversationsResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchUserFailure());
          reject(error.message);
        });
    });
};

const fetchUser = (): any => {
  const users = store.getState().users;
  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchUserStart());
      http
        .get(`/v1/users/mobile/+91${users.searchValue}`)
        .then((response: any) => {
          const conversationsResponse = {
            data: [response],
          } as UserState;
          dispatch(fetchUserSuccess(conversationsResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchUserFailure());
          reject(error.message);
        });
    });
};

const fetchComments = (userId: number): any => {
  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      http
        .get(`v1/users/all_comments/${userId}`)
        .then((response: any) => {
          resolve(response);
        })
        .catch((error: any) => {
          reject(error.message);
        });
    });
};

export { fetchUser, fetchUsersData, fetchComments };