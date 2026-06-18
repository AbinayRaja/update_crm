import {Dispatch} from 'redux';
import {http} from '../../../../lib/http';
import {
  fetchOnlineResourceFailure,
  fetchOnlineResourceStart,
  fetchOnlineResourceSuccess,
} from '../../../../redux/actions/OnlineResource/FetchOnlineResources';
import {OnlineResourceState} from '../../../../redux/actions/OnlineResource/OnlineResource.d';
import {store} from '../../../../redux/store';

const fetchOnlineResourcesData = (): any => {
  const onlineResource = store.getState().onlineResource;


  const params: any = {
    page: onlineResource.pagination.currentPage,
    perPage: onlineResource.pagination.perPage,
  };
  if (onlineResource.filterType !== '') {
      params.messageType = onlineResource.filterType;
  }

  if (onlineResource.searchValue !== '') {
    if (onlineResource.searchValue.length <= 5) {
      params.id = onlineResource.searchValue;
    } else {
      params.mobileNo = onlineResource.searchValue;
    }
  }

  if (onlineResource.fromDate !== '' && onlineResource.toDate !== '') {
    params.from = onlineResource.fromDate;
    params.to = onlineResource.toDate;
  }
  
  if (
    onlineResource.fromDate !== '' &&
    onlineResource.toDate !== '' &&
    onlineResource.filterType !== ''
  ) {
    params.from = onlineResource.fromDate;
    params.to = onlineResource.toDate;
    params.messageType = onlineResource.filterType;
  }


  if (
    onlineResource.fromDate !== '' &&
    onlineResource.toDate !== '' &&
    onlineResource.searchValue !== ''
  ) {
    if (onlineResource.searchValue.length <= 5) {
      params.id = onlineResource.searchValue;
    } else {
      params.mobileNo = onlineResource.searchValue;
    }
    params.from = onlineResource.fromDate;
    params.to = onlineResource.toDate;
  }

  if (
    onlineResource.fromDate !== '' &&
    onlineResource.toDate !== '' &&
    onlineResource.searchValue !== '' &&
    onlineResource.filterType !== ''
  ) {
    if (onlineResource.searchValue.length <= 5) {
      params.id = onlineResource.searchValue;
    } else {
      params.mobileNo = onlineResource.searchValue;
    }
    params.from = onlineResource.fromDate;
    params.to = onlineResource.toDate;
    params.messageType = onlineResource.filterType;
  }



  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchOnlineResourceStart());
      http
        .get(`/v1/conversations/online_resource`, {params})
        .then((response: any) => {
          const onlineResourceResponse = {
            data: response.conversations,
            pagination: response.pagination,
          } as OnlineResourceState;
          dispatch(fetchOnlineResourceSuccess(onlineResourceResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchOnlineResourceFailure());
          reject(error.message);
        });
    });
};

export {fetchOnlineResourcesData};
