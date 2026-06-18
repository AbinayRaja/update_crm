import { Dispatch } from 'redux';
import { http } from '../../../../src/lib/http';
import {
  fetchFollowFailure,
  fetchFollowStart,
  fetchFollowSuccess,
} from '../../../redux/actions/FollowUp/FetchFollow';
import { store } from '../../../../src/redux/store';
import { FollowState } from '../../../redux/actions/FollowUp/Follow';
import { LABEL_COMPLETED, LABEL_OVER_DUE } from '../../../constants/constant';

const fetchFollowupsData = (page, searchMobile): any => {
  const followups = store.getState().followUp;

  const params: any = {
    skip: page,
    limit: followups.pagination.perPage,
  };

  if (followups.assignee_id && followups.assignee_id !== 0) {
    params.assignee_id = followups.assignee_id;
  }

  if (followups.filterStatus === LABEL_COMPLETED) {
    params.completed = true;
  } else if (followups.filterStatus === LABEL_OVER_DUE) {
    params.completed = false;
  }

  if (followups.filterType) {
    params.followup_type = followups.filterType;
  }

  if (searchMobile && searchMobile.length === 10) {
    params.mobile_no = searchMobile;
  }

  if (followups.fromDate && followups.toDate) {
    params.from_date = followups.fromDate;
    params.to_date = followups.toDate;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchFollowStart());
      http
        .get('/v1/followups', { params })
        .then((response: any) => {

          const followupsResponse = {
            data: response?.data || [],
            // pagination: response.pagination,
            pagination: {
              totalCount: response?.total_count || 0,
              perPage: response?.per_page || 10,
              currentPage: response?.page,
            },
          } as unknown as FollowState;

          dispatch(fetchFollowSuccess(followupsResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchFollowFailure());
          reject(error?.message || 'Server Error');
        });
    });
};

export { fetchFollowupsData };