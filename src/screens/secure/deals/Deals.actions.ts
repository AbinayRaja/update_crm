import {DealState} from 'src/redux/actions/Deals/Deals.interface';
import {Dispatch} from 'redux';
import {
  fetchDealFailure,
  fetchDealStart,
  fetchDealSuccess,
} from '../../../redux/actions/Deals/FetchDeals';
import {store} from '../../../redux/store';
import {http} from '../../../lib/http';

const fetchDealData = (status: boolean): any => {
  const deal = store.getState().deals;

  const params: any = {
    page: deal.pagination.currentPage,
    perPage: deal.pagination.perPage,
  };
  if (deal.searchValue !== '' && deal.searchValue.length >= 9) {
    params.mobile_no = deal.searchValue;
  }
  if (deal.fromDate !== '' && deal.toDate !== '') {
    params.from = deal.fromDate;
    params.to = deal.toDate;
  }
  if (deal.filterType !== '' && deal.filterType !== 'All') {
    if (
      ['Customer', 'Prospect', 'Lead', 'New Customer'].includes(deal.filterType)
    ) {
      params.user_type = deal.filterType;
    } else {
      params.status = deal.filterType;
    }
  }
  if (deal.assignee_id !== 0) {
    params.assignee_id = deal.assignee_id;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchDealStart());
      http
        .get('/v1/deals', {params})
        .then((res: any) => {
          
          const dealResponse = {
            data: res.deals,
            pagination: res.pagination,
          } as DealState;

          dispatch(fetchDealSuccess(dealResponse));
          resolve(res);
        })
        .catch((error: any) => {
          dispatch(fetchDealFailure());
          reject(error.message);
        });
    });
};

export {fetchDealData};
