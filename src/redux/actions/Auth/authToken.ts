import {STORE_AUTH_TOKEN} from '../../actionTypes/auth.actions.types';
import {AuthToken} from './authToken.d';

export const storeAuthToken = (data: AuthToken) => ({
  payload: data,
  type: STORE_AUTH_TOKEN,
});
