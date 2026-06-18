import { UPDATE_USERS_CURRENT_PAGE } from '../../actionTypes/users.action.type';

export const updateUsersCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_USERS_CURRENT_PAGE,
});
