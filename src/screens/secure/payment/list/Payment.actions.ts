import {Dispatch} from 'redux';
import {
  fetchPaymentsFailure,
  fetchPaymentsStart,
  fetchPaymentsSuccess,
} from '../../../../redux/actions/Payment/FetchPayments';
import {PaymentState} from '../../../../redux/actions/Payment/Payment';
import {http} from '../../../../lib/http';
import {store} from '../../../../redux/store';

const fetchPaymentsData = (): any => {
  const payments = store.getState().payments;

  const params: any = {
    page: payments.pagination.currentPage,
    perPage: payments.pagination.perPage,
  
  };

  if (payments.searchValue !== '') {
    if (payments.searchValue.length <= 5) {
      params.id = payments.searchValue;
    } else {
      params.mobileNo = payments.searchValue;
    }
  }

  if (payments.fromDate !== '' && payments.toDate !== '') {
    params.from = payments.fromDate;
    params.to = payments.toDate;
  }

  if (
    payments.fromDate !== '' &&
    payments.toDate !== '' &&
    payments.searchValue !== ''
  ) {
    if (payments.searchValue.length <= 5) {
      params.id = payments.searchValue;
    } else {
      params.mobileNo = payments.searchValue;
    }
    params.from = payments.fromDate;
    params.to = payments.toDate;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchPaymentsStart());
      http
        .get(`/v1/subscriptions`, {params})
        .then((response: any) => {
          const paymentResponse = {
            data: response.subscriptions,
            pagination: response.pagination,
            totalAmount: response.total_amount,
          } as PaymentState;
          dispatch(fetchPaymentsSuccess(paymentResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchPaymentsFailure());
          reject(error.message);
        });
    });
};

export {fetchPaymentsData};
