import {Dispatch} from 'redux';
import {http} from '../../../../lib/http';
import {store} from '../../../../redux/store';
import {
  fetchRtuStart,
  fetchRtuSuccess,
  fetchRtuFailure,
} from '../../../../redux/actions/Rtu/FetchRtu';
import {RtuState} from '../../../../redux/actions/Rtu/Rtu';

const fetchRtuData = (): any => {
  const rtu = store.getState().rtu;

  const params: any = {
    page: rtu.pagination.currentPage,
    perPage: rtu.pagination.perPage,
  };

  if (rtu.filterType !== '') {
    params.messageType = rtu.filterType;
    
  }

  if (rtu.searchValue !== '') {
    if (rtu.searchValue.length <= 5) {
      params.id = rtu.searchValue;
    } else {
      params.mobileNo = rtu.searchValue;
    }
  }

  if (rtu.fromDate !== '' && rtu.toDate !== '') {
    params.from = rtu.fromDate;
    params.to = rtu.toDate;
  }

  if (rtu.fromDate !== '' && rtu.toDate !== '' && rtu.filterType !== '') {
    params.from = rtu.fromDate;
    params.to = rtu.toDate;
    params.messageType = rtu.filterType;
  }

  if (rtu.fromDate !== '' && rtu.toDate !== '' && rtu.searchValue !== '') {
    if (rtu.searchValue.length <= 5) {
      params.id = rtu.searchValue;
    } else {
      params.mobileNo = rtu.searchValue;
    }
    params.from = rtu.fromDate;
    params.to = rtu.toDate;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchRtuStart());
      http
        .get('/v1/conversations/rtu', {params})
        .then((response: any) => {
          const rtuResponse = {
            data: response.conversations,
            pagination: response.pagination,
          } as RtuState;
          dispatch(fetchRtuSuccess(rtuResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchRtuFailure());
          reject(error.message);
        });
    });
};

const sendMessage = (id: any, obj: any) => {
  const messageObj = {
    message: {
      ...obj[0],
    },
  };
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${id}`, messageObj)
      .then((response: any) => {
        resolve(response);
      })
      .catch((error: any) => {
        reject(error);
      });
  });
};

const sendSmsToUser = (mobileNo: any, message: any) => {
  const messageObj = {
    mobile_no: mobileNo,
    msg: message,
  };

  return new Promise((resolve, reject) => {
    http
      .post(`v1/send_sms`, messageObj)
      .then((response: any) => {
        resolve(response);
      })
      .catch((error: any) => {
        reject(error);
      });
  });
};

const rtuClose = (conversationId: any) => {
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/close`)
      .then((response: any) => {
        if (response) {
          resolve('RTU closed sucessfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

const rtuReadMessageConversation = (conversationId: any) => {
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/mark_as_read`)
      .then((response: any) => {
        if (response) {
          resolve('Conversation message read sucessfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export {fetchRtuData, sendMessage, rtuClose, rtuReadMessageConversation,sendSmsToUser};
