import {Dispatch} from 'redux';
import {http} from '../../../../lib/http';
import {
  fetchProfessorFailure,
  fetchProfessorStart,
  fetchProfessorSuccess,
} from '../../../../redux/actions/Professor/FetchProfessors';
import {ProfessorState} from '../../../../redux/actions/Professor/Professor.d';
import {store} from '../../../../redux/store';

const fetchProfessorList = (): any => {
  const professor = store.getState().professor;

  const params: any = {
    page: professor.pagination.currentPage,
    perPage: professor.pagination.perPage,
  };
  if (professor.filterType !== '') {
    params.web_admin_role = professor.filterType;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      dispatch(fetchProfessorStart());
      http
        .get(`/v1/professors`, {params})
        .then((response: any) => {
          
          const professorResponse = {
            data: response.professors,
            pagination: response.pagination,
          } as ProfessorState;
          dispatch(fetchProfessorSuccess(professorResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchProfessorFailure());
          reject(error.message);
        });
    });
};

export const assignConversations = (
  conversationId: number,
  professorId: number,
) => {
  const params = {
    professor_id: professorId,
  };
  return new Promise((resolve, reject) => {
    http
      .put(`v1/conversations/${conversationId}/assign`, params)

      .then((response: any) => {

        if (response) {
          resolve('Conversation assigned successfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export const assignUser = (conversationId: number, professorId: number) => {
  const params = {
    assignee_id: professorId,
  };
  return new Promise((resolve, reject) => {
    http
      .put(`/v1/users/${conversationId}`, params)
      .then((response: any) => {
        if (response) {
          resolve('User assigned sucessfully');
        }
      })
      .catch((error: any) => {
        reject(error.message);
      });
  });
};

export {fetchProfessorList};
