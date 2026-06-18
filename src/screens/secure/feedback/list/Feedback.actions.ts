import {Dispatch} from 'redux';
import {http} from '../../../../lib/http';
import {
  fetchFeedbackFailure,
  fetchFeedbackStart,
  fetchFeedbackSuccess,
} from '../../../../redux/actions/Feedback/FetchFeedbacks';
import {FeedbackState} from '../../../../redux/actions/Feedback/Feedback.d';
import {store} from '../../../../redux/store';

const fetchFeedbackData = (): any => {
  const feedback = store.getState().feedback;

  const params: any = {
    page: feedback.pagination.currentPage,
    perPage: feedback.pagination.perPage,
  };
  if (feedback.filterType !== '') {
    params.messageType = feedback.filterType;
   }

  if (feedback.searchValue !== '') {
    if (feedback.searchValue.length <= 5) {
      params.id = feedback.searchValue;
    } else {
      params.mobileNo = feedback.searchValue;
    }
  }

  if (feedback.fromDate !== '' && feedback.toDate !== '') {
    params.from = feedback.fromDate;
    params.to = feedback.toDate;
  }

  if (
    feedback.fromDate !== '' &&
    feedback.toDate !== '' &&
    feedback.filterType !== ''
  ) {
    params.from = feedback.fromDate;
    params.to = feedback.toDate;
    params.messageType = feedback.filterType;
  }




  if (
    feedback.fromDate !== '' &&
    feedback.toDate !== '' &&
    feedback.searchValue !== ''
  ) {
    if (feedback.searchValue.length <= 5) {
      params.id = feedback.searchValue;
    } else {
      params.mobileNo = feedback.searchValue;
    }
    params.from = feedback.fromDate;
    params.to = feedback.toDate;
  }

  if (
    feedback.fromDate !== '' &&
    feedback.toDate !== '' &&
    feedback.searchValue !== '' &&
    feedback.filterType !== ''
  ) {
    if (feedback.searchValue.length <= 5) {
      params.id = feedback.searchValue;
    } else {
      params.mobileNo = feedback.searchValue;
    }
    params.from = feedback.fromDate;
    params.to = feedback.toDate;
    params.messageType = feedback.filterType;
  }


  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchFeedbackStart());
      http
        .get(`/v1/conversations/feedback`, {params})
        .then((response: any) => {
          const feedbackResponse = {
            data: response.conversations,
            pagination: response.pagination,
          } as FeedbackState;
          dispatch(fetchFeedbackSuccess(feedbackResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchFeedbackFailure());
          reject(error.message);
        });
    });
};

export {fetchFeedbackData};
