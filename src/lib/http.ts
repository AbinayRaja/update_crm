import axios, {AxiosError, AxiosRequestConfig, AxiosResponse} from 'axios';
import {environment, getAuthHeaders} from '../config';
import {AUTH_HEADER_KEYS} from '../constants/constant';
import {publicScreens} from '../navigation';
import {storeAuthToken} from '../redux/actions/Auth/authToken';
import {logout} from '../redux/actions/Auth/logout';
import {store} from '../redux/store';

interface ErrorData {
  errors: string[];
}

const http = axios.create({
  baseURL: environment.baseURL,
  // baseURL:'http://localhost:3000',
  // baseURL:'https://yourfarm-api2.onrender.com',
});

const http1 = axios.create({
  // baseURL: 'https://api2.yourfarm.co.in',
  baseURL: environment.baseURL1,
  // baseURL:'http://localhost:3001',
  // baseURL:'https://yourfarm-mobile-server-test.onrender.com',
});

function onResponseSuccess(response: AxiosResponse) {
  setAuthHeadersInLocalStorage(response.headers);
  const {data} = response;

  return data;
}

function onResponseError(error: AxiosError) {
  const message = parseErrorMessage(error.response as AxiosResponse<ErrorData>);
  if (message) {
    error.message = message;
  } else {
    error.message =
      'Sorry, no Internet connectivity detected. Please reconnect and try again.';
  }
  if (error.response && error.response.status === 401) {
    store.dispatch(logout());
    // publicScreens();
  }
  return Promise.reject(error);
}

function onRequestSuccess(config: AxiosRequestConfig): AxiosRequestConfig {
  config.headers = {...config.headers, ...getAuthHeaders()};

  return config;
}

function parseErrorMessage(errResponse: AxiosResponse<ErrorData>): string {
  return errResponse && errResponse.data ? errResponse.data.errors[0] : '';
}

function setAuthHeadersInLocalStorage(headers: any): void {
  const authToken: any = {};
  AUTH_HEADER_KEYS.forEach((key: string) => {
    authToken[key] = headers[key];
  });

  store.dispatch(storeAuthToken(authToken));
}

http.interceptors.request.use(onRequestSuccess);
http.interceptors.response.use(onResponseSuccess, onResponseError);

http1.interceptors.request.use(onRequestSuccess);
http1.interceptors.response.use(onResponseSuccess, onResponseError);

export {http, http1};
