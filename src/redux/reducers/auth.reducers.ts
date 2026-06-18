import {AuthState, AuthTypes} from '../actions/Auth/auth.d';
import {STORE_AUTH_DATA} from '../actionTypes/auth.actions.types';

const INITIAL_STATE: AuthState = {
  data: {
    id: 0,
    mobile_no: '',
    role: '',
    web_admin_role:'',
    name: '',
  },
  success: false,
};

function authReducer(state = INITIAL_STATE, action: AuthTypes): AuthState {
  switch (action.type) {
    case STORE_AUTH_DATA: {
      return {
        ...state,
        data: {...action.payload},
        success: true,
      };
    }

    default:
      return state;
  }
}

export default authReducer;
