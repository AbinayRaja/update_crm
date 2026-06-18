import { Navigation } from 'react-native-navigation';
import React from 'react';
import { Provider } from 'react-redux';
import { store } from '../redux/store';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NativeBaseProvider } from 'native-base';

/**
 * Wraps a screen component with the Redux Provider.
 * Replaces the deprecated `registerComponentWithRedux` API
 * which was removed in react-native-navigation v7+.
 */
function registerScreen(name: string, getComponent: () => React.ComponentType<any>) {
  Navigation.registerComponent(
    name,
    () => (props: any) => React.createElement(
      Provider,
      { store: store },
      React.createElement(
        NativeBaseProvider,
        null,
        React.createElement(
          GestureHandlerRootView,
          { style: { flex: 1 } },
          React.createElement(getComponent(), props)
        )
      )
    ),
    () => getComponent(),
  );
}

export default function registerScreens() {
  registerScreen(
    'Boot',
    () => require('../screens/public/boot').default,
  );
  registerScreen(
    'Login',
    () => require('../screens/public/login').default,
  );
  registerScreen(
    'ResetPassword',
    () => require('../screens/public/login/ResetPassword').default,
  );
  registerScreen(
    'ChangePassword',
    () => require('../screens/public/login/ChangePassword').default,
  );
  registerScreen(
    'Dashboard',
    () => require('../screens/secure/dashboard').default,
  );
  registerScreen(
    'SmDashboard',
    () => require('../screens/secure/dashboard/SmDashboard').default,
  );
  registerScreen(
    'DoctorDashboard',
    () => require('../screens/secure/DoctorDashboard').default,
  );
  registerScreen(
    'DoctorInfo',
    () => require('../screens/secure/DoctorInfo/doctorStatus').default,
  );
  registerScreen(
    'DoctorCaseList',
    () => require('../screens/secure/DoctorCaseList').default,
  );
  registerScreen(
    'SolutionsList',
    () => require('../screens/secure/solutions').default,
  );
  registerScreen(
    'ViewDoctorPage',
    () => require('../screens/secure/ViewDoctorCaseList/ViewDoctorPage').default,
  );
  registerScreen(
    'CroDashboard',
    () => require('../screens/secure/CroDashboard').default,
  );
  registerScreen(
    'BulkAssign',
    () => require('../screens/secure/BulkAssign').default,
  );
  registerScreen(
    'FollowUp',
    () => require('../screens/secure/FollowUp').default,
  );
  registerScreen(
    'DealDashboard',
    () => require('../screens/secure/dealDashboard').default,
  );
  registerScreen(
    'Conversation',
    () => require('../screens/secure/home/conversation').default,
  );
  registerScreen(
    'Deal',
    () => require('../screens/secure/deals/DealList').default,
  );
  registerScreen(
    'Addcase',
    () => require('../screens/secure/home/addcase').default,
  );
  registerScreen(
    'AddDeal',
    () => require('../screens/secure/home/addcase/AddDeal').default,
  );
  registerScreen(
    'EditPage',
    () => require('../screens/secure/home/addcase/EditPage').default,
  );
  registerScreen(
    'ViewPage',
    () => require('../screens/secure/home/addcase/ViewPage').default,
  );
  registerScreen(
    'Users',
    () => require('../screens/secure/users/userlist').default,
  );
  registerScreen(
    'Orderview',
    () => require('../screens/secure/users/orderview').default,
  );
  registerScreen(
    'UserDetail',
    () => require('../screens/secure/users/userdetail').default,
  );
  registerScreen(
    'ChatDetail',
    () => require('../screens/secure/home/chat').default,
  );
  registerScreen(
    'ProfessorList',
    () => require('../screens/secure/home/professor').default,
  );
  registerScreen(
    'CaseList',
    () => require('../screens/secure/home/case').default,
  );
  registerScreen(
    'Setting',
    () => require('../screens/secure/setting').default,
  );
  registerScreen(
    'OnlineResourceList',
    () => require('../screens/secure/onlineResource/list').default,
  );
  registerScreen(
    'OnlineResourceDetail',
    () => require('../screens/secure/onlineResource/detail').default,
  );
  registerScreen(
    'FeedbackList',
    () => require('../screens/secure/feedback/list').default,
  );
  registerScreen(
    'FeedbackDetail',
    () => require('../screens/secure/feedback/detail').default,
  );
  registerScreen(
    'PaymentList',
    () => require('../screens/secure/payment/list').default,
  );
  registerScreen(
    'RtuList',
    () => require('../screens/secure/rtu/list').default,
  );
  registerScreen(
    'MoreList',
    () => require('../screens/secure/MoreList/MoreList').default,
  );
  registerScreen(
    'RtuDetail',
    () => require('../screens/secure/rtu/detail').default,
  );
  registerScreen(
    'FollowDetail',
    () => require('../screens/secure/FollowDetail').default,
  );
  registerScreen(
    'FieldActivities',
    () => require('../screens/secure/FieldActivities/FieldActivities').default,
  );
  registerScreen(
    'AddFieldForm',
    () => require('../screens/secure/AddFieldForm/AddFieldForm').default,
  );
  registerScreen(
    'EditFieldForm',
    () => require('../screens/secure/AddFieldForm/EditFieldForm').default,
  );
}
