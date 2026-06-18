import {Dispatch} from 'redux';
import {http} from '../../../../lib/http';
import {
  fetchCaseFailure,
  fetchCaseStart,
  fetchCaseSuccess,
} from '../../../../redux/actions/Case/FetchCases';
import {CaseState} from '../../../../redux/actions/Case/Case.d';
import {store} from '../../../../redux/store';
import {addSolution} from '../../../../redux/actions/Case/addSolution';

const fetchCaseList = (): any => {
  const solutionCase = store.getState().solutionCase;

  const params: any = {
    page: solutionCase.pagination.currentPage,
    perPage: solutionCase.pagination.perPage,
  };

  if (solutionCase.searchValue !== '') {
    params.case_name = solutionCase.searchValue;
  }

  if (solutionCase.cattleType !== '') {
    params.cattle_type = solutionCase.cattleType;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchCaseStart());
      http
        .get(`/v1/solutions`, {params})
        .then((response: any) => {
          const caseResponse = {
            data: response.solutions,
            pagination: response.pagination,
          } as CaseState;
          dispatch(fetchCaseSuccess(caseResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchCaseFailure());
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

export {fetchCaseList, saveSolution};
