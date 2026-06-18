import {AuthToken} from '../redux/actions/Auth/authToken.d';
import {store} from '../redux/store';

const getAuthHeaders = (): AuthToken => {
  return store.getState().authToken.data;
};

export default getAuthHeaders;
