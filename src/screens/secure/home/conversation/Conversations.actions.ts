import { Dispatch } from 'redux';
import { http } from '../../../../lib/http';
import {
  fetchConversationFailure,
  fetchConversationStart,
  fetchConversationSuccess,
} from '../../../../redux/actions/Conversation/FetchConversations';
import { ConversationState } from '../../../../redux/actions/Conversation/Conversation.d';
import { store } from '../../../../redux/store';
import {
  addFilterTypes,
  addCaseTypes,
} from '../../../../redux/actions/Conversation/FiterData';
import { error } from 'react-native-gifted-chat/lib/utils';

// const fetchConversationsData = (): any => {
//   const conversation = store.getState().conversation;
//   const Role = store.getState().auth.data.web_admin_role;
//   const vet_Id = store.getState().auth.data.id;

//   const params: any = {
//     page: conversation.pagination.currentPage,
//     perPage: conversation.pagination.perPage,
//     // ...(Role === 'Doctor' && {vet_id: vet_Id}),
//   };

//   if (conversation.filterType !== '') {
//     if (
//       conversation.filterType === 'New User' ||
//       conversation.filterType === 'Existing User'
//     ) {
//       params.userType = conversation.filterType;
//     } else {
//       params.messageType = conversation.filterType;
//     }
//   }
//   if (conversation.assignee_id !== 0) {
//     params.assignee_id = conversation.assignee_id;
//   }
//   if (conversation.searchValue !== '') {
//     if (conversation.searchValue.length <= 7) {
//       params.id = conversation.searchValue;
//     } else {
//       params.mobileNo = conversation.searchValue;
//     }
//   }
//   if (conversation.fromDate !== '' && conversation.toDate !== '') {
//     params.from = conversation.fromDate;
//     params.to = conversation.toDate;
//   }
//   if (
//     conversation.fromDate !== '' &&
//     conversation.toDate !== '' &&
//     conversation.filterType !== ''
//   ) {
//     params.from = conversation.fromDate;
//     params.to = conversation.toDate;
//     if (
//       conversation.filterType === 'New User' ||
//       conversation.filterType === 'Existing User'
//     ) {
//       params.userType = conversation.filterType;
//     } else {
//       params.messageType = conversation.filterType;
//     }
//   }
//   if (
//     conversation.fromDate !== '' &&
//     conversation.toDate !== '' &&
//     conversation.searchValue !== ''
//   ) {
//     if (conversation.searchValue.length <= 7) {
//       params.id = conversation.searchValue;
//     } else {
//       params.mobileNo = conversation.searchValue;
//     }
//     params.from = conversation.fromDate;
//     params.to = conversation.toDate;
//   }
//   if (
//     conversation.fromDate !== '' &&
//     conversation.toDate !== '' &&
//     conversation.searchValue !== '' &&
//     conversation.filterType !== ''
//   ) {
//     if (conversation.searchValue.length <= 7) {
//       params.id = conversation.searchValue;
//     } else {
//       params.mobileNo = conversation.searchValue;
//     }
//     params.from = conversation.fromDate;
//     params.to = conversation.toDate;
//     if (
//       conversation.filterType === 'New User' ||
//       conversation.filterType === 'Existing User'
//     ) {
//       params.userType = conversation.filterType;
//     } else {
//       params.messageType = conversation.filterType;
//     }
//   }

//   return (dispatch: Dispatch): Promise<any> =>
//     new Promise((resolve, reject) => {
//       dispatch(fetchConversationStart());
//       http
//         .get(`/v1/conversations`, {params})
//         .then((response: any) => {

//         const conversationsResponse = {
//             data: response.conversations,
//             pagination: response.pagination,
//           } as ConversationState;
//           dispatch(fetchConversationSuccess(conversationsResponse));
//           resolve(response);
//         })
//         .catch((error: any) => {
//           dispatch(fetchConversationFailure());
//           reject(error.message);
//         });
//     });
// };
const fetchConversationsData = (): any => {
  const conversation = store.getState().conversation;
  const Role = store.getState().auth.data.web_admin_role;
  const vet_Id = store.getState().auth.data.id;

  const params: any = {
    page: conversation.pagination.currentPage,
    perPage: conversation.pagination.perPage,
    // ...(Role === 'Doctor' && {vet_id: vet_Id}),
  };

  if (conversation.assignee_id !== 0) {
    params.assignee_id = conversation.assignee_id;
  }

  // if (conversation.filterType !== '') {
  //   if (
  //     conversation.filterType === 'New User' ||
  //     conversation.filterType === 'Existing User'
  //   ) {
  //     params.userType = conversation.filterType;
  //   }
  //   else if (conversation.filterType === 'CaseType') {
  //     params.case_type = conversation.filterType;
  //   }

  //   else {
  //     params.messageType = conversation.filterType;
  //   }
  // }
  if (conversation.filterType && conversation.filterType !== 'All') {
    if (['New User', 'Existing User'].includes(conversation.filterType)) {
      params.userType = conversation.filterType;
    } else {
      params.messageType = conversation.filterType;
    }
  }

  if (
    conversation.selectedCaseType &&
    conversation.selectedCaseType !== 'All'
  ) {
    params.caseType = conversation.selectedCaseType;
  }

  if (conversation.searchValue !== '') {
    if (conversation.searchValue.length <= 7) {
      params.id = conversation.searchValue;
    } else {
      params.mobileNo = conversation.searchValue;
    }
  }

  if (conversation.fromDate !== '' && conversation.toDate !== '') {
    params.from = conversation.fromDate;
    params.to = conversation.toDate;
  }

  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {

      dispatch(fetchConversationStart());
      http
        .get('/v1/conversations', { params })
        .then((response: any) => {
          const conversationsResponse = {
            data: response.conversations,
            pagination: response.pagination,
          } as ConversationState;
          dispatch(fetchConversationSuccess(conversationsResponse));
          resolve(response);
        })
        .catch((error: any) => {
          dispatch(fetchConversationFailure());
          reject(error.message);
        });
    });
};

const downloadConversationReport = () => {
  return (): Promise<any> =>
    new Promise((resolve, reject) => {
      http
        .get('/v1/conversations/download')
        .then((response: any) => {
          resolve(response);
        })
        .catch((error: any) => {
          reject(error.message);
        });
    });
};

const fetchFilterTypes = () => {
  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      http
        .get('/v1/conversations/message_types')
        .then((response: any) => {
          const data = response.conversations;
          dispatch(addFilterTypes(data));
          resolve(response);
        })
        .catch((error: any) => {
          reject(error.message);
        });
    });
};
const fetchCaseTypes = () => {
  return (dispatch: Dispatch): Promise<any> =>
    new Promise((resolve, reject) => {
      http
        .get('/v1/conversations/case_types')
        .then((response: any) => {
          const data = response?.conversations;

          dispatch(addCaseTypes(data));
          resolve(response);
        })
        .catch((error: any) => {
          reject(error.message);
        });
    });
};

export {
  fetchConversationsData,
  downloadConversationReport,
  fetchFilterTypes,
  fetchCaseTypes,
};
