import {STORE_AUTH_DATA} from '../../actionTypes/auth.actions.types';
import {StoreAuthDataTypes} from './auth.d';

export const storeAuthData = (data: StoreAuthDataTypes) => ({
  payload: data,
  type: STORE_AUTH_DATA,
});
