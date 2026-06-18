import {Dispatch} from 'redux';
import {http} from '../../../lib/http';
import {
  fetchSolutionsFailure,
  fetchSolutionsStart,
  fetchSolutionsSuccess,
} from '../../../redux/actions/Solutions/FetchCases';
import {CaseState} from '../../../redux/actions/Solutions/Case';
import {store} from '../../../redux/store';
import {addSolution} from '../../../redux/actions/Solutions/addSolution';

const fetchSolutionList = (cattle_type: any) => {
  const solutionCase = store.getState().solutions;

  const params: any = {
    page: solutionCase.pagination.currentPage,
    perPage: solutionCase.pagination.perPage,
    // cattle_type:'Cow'
    cattle_type,
  };

  if (solutionCase.searchValue !== '') {
    params.case_name = solutionCase.searchValue;
  }

  if (solutionCase.cattleType !== '') {
    params.cattle_type = solutionCase.cattleType;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchSolutionsStart());
      http
        .get(`/v1/solutions`, {params})
        .then((response: any) => {
          const caseResponse = {
            data: response?.solutions || [],
            pagination: response?.pagination || {
              totalCount: 0,
              currentPage: 1,
              perPage: 10,
              totalPages: 0,
              nextPage: null,
              prevPage: null,
              isFirstPage: true,
              isLastPage: true,
              startAt: null,
              endAt: null,
            },
          } as CaseState;
          dispatch(fetchSolutionsSuccess(caseResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchSolutionsFailure());
          reject(error.message);
        });
    });
};

export const conversationSolution = (conversationId: number, params: any) => {
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/update_to_followup`, params)
      .then((response: any) => {
        if (response) {
          resolve('Conversation solution successfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

const saveSolution = (params: any) => {
  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      http
        .post(`/v1/solutions`, params)
        .then((response: any) => {
          if (response) {
            dispatch(addSolution(response));
            resolve('Solution added sucessfully');
          }
        })
        .catch((error: any) => {
          reject(error.message);
        });
    });
};

export {fetchSolutionList, saveSolution};
