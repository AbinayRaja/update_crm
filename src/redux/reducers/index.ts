import { combineReducers } from 'redux';
import { reducer as reducerForm } from 'redux-form';
import authReducer from './auth.reducers';
import authTokenReducer from './authToken.reducers';
import { CLEAR_ALL_DATA } from '../actionTypes/auth.actions.types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import conversationsReducer from './conversations.reducers';
import professorReducer from './professor.reducers';
import caseReducer from './case.reducers';
import onlineResourceReducer from './onlineResource.reducers';
import feedbackReducer from './feedback.reducers';
import paymentsReducer from './payments.reducers';
import rtuReducer from './rtu.reducers';
import usersReducer from './users.reducers';
import dealsReducer from './deals.reducers';
import crostatusReducer from './crostatus.reducers';
import { CroDashboard } from './crostatus.reducers'
import followUpReducer from './followup.reducers';
import bulkAssignReducer from './bulkAssign.reducers';
import solutionReducer from './solutionsList.reducers';

const rootReducer = combineReducers({
  form: reducerForm,
  auth: authReducer,
  authToken: authTokenReducer,
  conversation: conversationsReducer,
  professor: professorReducer,
  solutionCase: caseReducer,
  onlineResource: onlineResourceReducer,
  feedback: feedbackReducer,
  payments: paymentsReducer,
  rtu: rtuReducer,
  users: usersReducer,
  deals: dealsReducer,
  croSts: crostatusReducer,
  followUp: followUpReducer,
  bulkAssign: bulkAssignReducer,
  solutions: solutionReducer,
});

const appReducer = (state: any, action: any) => {
  if (action.type === CLEAR_ALL_DATA) {
    Object.keys(state).forEach(key => {
      AsyncStorage.removeItem(`persist:${key}`);
    });
    state = undefined;
  }
  return rootReducer(state, action);
};

export default appReducer;
