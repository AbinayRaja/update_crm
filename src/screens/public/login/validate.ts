import {FormErrors} from 'redux-form';
import {mobileNumber} from '../../../lib/normalize';
import {LoginReduxData} from './Login.d';

const validate = (values: LoginReduxData): FormErrors<LoginReduxData> => {
  const errors: FormErrors<LoginReduxData> = {};

  if (!values.mobile_no) {
    errors.mobile_no = 'Mobile number is required';
  } else if (mobileNumber(values.mobile_no)) {
    errors.mobile_no = 'Invalid mobile number';
  }

  if (!values.password) {
    errors.password = 'Password is required';
  }

  return errors;
};

export default validate;
