import {Dispatch} from 'redux';
import {http} from '../../../lib/http';
import {
  FETCH_CROSTATUS_STARTED,
  FETCH_CROSTATUS_COMPLETED,
  FETCH_CROSTATUS_FAILURE,
  SET_CRO_STATUSES,
} from '../../../redux/actionTypes/crostatus.action.types';

// Fetching CRO names
export const getCroNames = (props: any) => {
  return (dispatch: Dispatch): Promise<any> => {
    const params = {
      page: 1,
      perPage: 50,
      web_admin_role: 'Cro',
    };

    return new Promise((resolve, reject) => {
      dispatch({type: FETCH_CROSTATUS_STARTED});

      http
        .get('/v1/cro_assignment')
        //v1/croassignment
        .then((res: any) => {

          const CroResponse = {
            data: res.data,
            pagination: res.pagination,
          };

          dispatch({type: FETCH_CROSTATUS_COMPLETED, payload: CroResponse});
          resolve(res);
        })
        .catch((error: any) => {
          dispatch({type: FETCH_CROSTATUS_FAILURE});
          reject(error.message);
        });
    });
  };
};

// Fetching CRO current sts
// export const getCroCurrentSts = (props: any) => {
//   return (dispatch: Dispatch): Promise<any> => {
//     const croNames = getState().croSts?.croNames;
//     const CRO_IDs = croNames.map(e => e.id);

//     return new Promise((resolve, reject) => {
//       dispatch({type: FETCH_CROSTATUS_STARTED});

//       http
//         .get('/v1/cro_status/current', CRO_IDs)
//         .then((res: any) => {
//           const CroResponse = {
//             data: res.professors,
//             pagination: res.pagination,
//           };

//           dispatch({type: FETCH_CROSTATUS_COMPLETED, payload: CroResponse});
//           resolve(res);
//         })
//         .catch((error: any) => {
//           dispatch({type: FETCH_CROSTATUS_FAILURE});
//           reject(error.message);
//         });
//     });
//   };
// };
