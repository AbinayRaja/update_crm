import { Dispatch } from 'redux';
import { http, http1 } from '../../../lib/http';
import { storeAuthData } from '../../../redux/actions/Auth/auth';
import { LoginReduxData } from './Login.d';
import messaging from '@react-native-firebase/messaging';
import { reject } from 'lodash';

const messagetoken = async (response: any) => {
  const token = await messaging().getToken();
  if (response.message_token === '' || response.message_token !== token) {
    const data = {
      mobile_no: response.mobile_no,
      message_token: token,
    };
    http.put('/v1/message_token', data).catch(error => {
      reject('unable to update message token');
    });
  }
};

const userLogin = (params: LoginReduxData): any => {
  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      http1
        .post('/v1/login', params)
        .then((response: any) => {
          dispatch(storeAuthData(response?.data));
          messagetoken(response?.data);
          if (response?.data.length !== undefined || null) {
            resolve('Logged in successfully');
          } else {
            resolve(response.msg);
          }
        })
        .catch(error => {
          reject(error.message);
        });
    });
};

const resetPassword = (data: LoginReduxData): any => {

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      http1
        .put('v1/admin/forgotpassword', data)
        .then((response: any) => {

          dispatch(storeAuthData(response?.data));
          messagetoken(response?.data);
          if (response?.data.length !== undefined || null) {
            resolve('Forgot password successfully');
          } else {
            resolve(response.msg);
          }
        })
        .catch(error => {
          reject(error.message);
        });
    });
};


const changePassword = (params: LoginReduxData): any => {
  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      http1
        .put('v1/admin/changepassword', params)
        .then((response: any) => {
          dispatch(storeAuthData(response?.data));
          messagetoken(response?.data);
          if (response?.data.length !== undefined || null) {
            resolve('Password Change  in successfully');
          } else {
            resolve(response.msg);
          }
        })
        .catch(error => {
          reject(error.message);
        });
    });
};

export { userLogin, changePassword, resetPassword };
