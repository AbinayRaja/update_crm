import {CLEAR_ALL_DATA} from '../../actionTypes/auth.actions.types';

interface LogoutType {
  type: string;
}

export const logout = (): LogoutType => ({
  type: CLEAR_ALL_DATA,
});
