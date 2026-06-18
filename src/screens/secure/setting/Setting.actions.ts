import {Dispatch} from 'redux';
import {http1} from '../../../lib/http';
import {logout} from '../../../redux/actions/Auth/logout';
const onLogout = (): any => {
  return async (dispatch: Dispatch): Promise<any> => {
    try {
      await http1.delete('/v1/logout');
    } catch (error) {
      // console.warn('Logout API failed, proceeding with local logout');
    }

    dispatch(logout());
    return Promise.resolve('Logout successfully');
  };
};

export {onLogout};
