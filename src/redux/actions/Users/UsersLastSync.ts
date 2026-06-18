import { USER_LAST_SYNC_DATE } from "../../actionTypes/users.action.type";

export const usersLastSync = (data: string) => ({
  payload: data,
  type: USER_LAST_SYNC_DATE,
});
