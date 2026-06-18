import React, { useState, useEffect } from 'react';
import Ionicons from 'react-native-vector-icons/MaterialIcons';
import { ComponentIds } from '../../../../constants';
import { Color } from '../../../../styles';
import { Navigation } from 'react-native-navigation';

export const Closecomplete = (componentId: any) => {
  return Promise.all([Ionicons.getImageSource('call', 22, 'white')]).then(
    values => {
      const generalOptions = [
        {
          id: ComponentIds.dialler,
          icon: values[0],
          color: Color.secondaryText,
          showAsAction: 'always',
        },
        {
          id: ComponentIds.gotoUser,
          text: 'View User',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        // {
        //   id: ComponentIds.UserFollowUp,
        //   text: 'User Followup',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        {
          id: ComponentIds.CommentType,
          text: 'Add Comment',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: 'VIEW_CHAT_BUTTON',
          text: 'View Chat',
          color: 'white',
          showAsAction: 'never',
        },
      ];
      Navigation.mergeOptions(componentId, {
        topBar: {
          rightButtons: generalOptions,
        },
      });
    },
  );
};

export const ClosecompleteAdmin = (componentId: any) => {
  return Promise.all([Ionicons.getImageSource('call', 22, 'white')]).then(
    values => {
      const generalOptions = [
        {
          id: ComponentIds.gotoUser,
          text: 'View User',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.Amount,
          text: 'Add Revenue',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        // {
        //   id: ComponentIds.UserFollowUp,
        //   text: 'User Followup',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        {
          id: ComponentIds.CommentType,
          text: 'Add Comments',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.dialler,
          icon: values[0],
          color: Color.secondaryText,
          showAsAction: 'always',
        },
      ];
      Navigation.mergeOptions(componentId, {
        topBar: {
          rightButtons: generalOptions,
        },
      });
    },
  );
};

export const Admin = (componentId: any, message_type: any) => {

  return Promise.all([Ionicons.getImageSource('call', 22, 'white')]).then(
    values => {
      const generalOptions = [
        {
          id: ComponentIds.BackMessageType,
          text: 'Previous State',
          color: Color.darkColor,
          showAsAction: 'never',
        },

        // {
        //   id: ComponentIds.caseClosed,
        //   text: 'Close Case',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        // {
        //   id: ComponentIds.reminderClose,
        //   text: 'Close Reminder',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        {
          id: ComponentIds.CommentType,
          text: 'Add Comments',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.caseCompleted,
          text: 'Case Completed',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.dialler,
          icon: values[0],
          color: Color.secondaryText,
          showAsAction: 'always',
        },
        {
          id: ComponentIds.sendSolution,
          text: 'Send Solution',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.Amount,
          text: 'Add Revenue',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.solutionId,
          text: 'Mark as Solution',
          color: Color.darkColor,
          showAsAction: 'never',
        },

        {
          id: ComponentIds.gotoUser,
          text: 'View User',
          color: Color.darkColor,
          showAsAction: 'never',
        },
      ];
      const GCaseOptions = [
        {
          id: ComponentIds.gotoUser,
          text: 'View User',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        // {
        //   id: ComponentIds.caseClosed,
        //   text: 'Close Case',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
      ];

      const BTcaseOptions = [
        {
          id: ComponentIds.gotoUser,
          text: 'View User',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.caseCompleted,
          text: 'Case Completed',
          color: Color.darkColor,
          showAsAction: 'never',
        },
      ];
      const dtEnglishOption = [
        // {
        //   id: ComponentIds.caseClosed,
        //   text: 'Close Case',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        {
          id: ComponentIds.Amount,
          text: 'Add Revenue',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.dialler,
          icon: values[0],
          color: Color.secondaryText,
          showAsAction: 'always',
        },
      ];
      const visibleButtons = (() => {
        if (message_type === 'General Enquiry') {
          return GCaseOptions;
        } else if (
          message_type === 'Mobile BT Treatment' ||
          message_type === 'Open'
        ) {
          return BTcaseOptions;
        } else if (message_type !== 'DT English' && generalOptions) {
          return generalOptions;
        } else {
          return dtEnglishOption;
        }
      })();
      Navigation.mergeOptions(componentId, {
        topBar: {
          rightButtons: visibleButtons,
        },
      });
    },
  );
};
// export const GeneralCase = (ComponentId:any){

// }
export const Cro = (componentId: any, message_type: string) => {

  return Promise.all([Ionicons.getImageSource('call', 22, 'white')]).then(
    values => {
      const generalOptions = [
        // {
        //   id: ComponentIds.BackMessageType,
        //   text: 'Previous State',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        // {
        //   id: ComponentIds.caseClosed,
        //   text: 'Close Case',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        {
          id: ComponentIds.reminderClose,
          text: 'Close Reminder',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        // {
        //   id: ComponentIds.caseCompleted,
        //   text: 'Case Completed',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        {
          id: ComponentIds.dialler,
          icon: values[0],
          color: Color.secondaryText,
          showAsAction: 'always',
        },
        {
          id: ComponentIds.sendSolution,
          text: 'Send Solution',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        // {
        //   id: ComponentIds.solutionId,
        //   text: 'Mark as Solution',
        //   color: Color.darkColor,
        //   showAsAction: 'never',
        // },
        {
          id: ComponentIds.gotoUser,
          text: 'View User',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.Amount,
          text: 'Add Revenue',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: ComponentIds.CommentType,
          text: 'Add Comments',
          color: Color.darkColor,
          showAsAction: 'never',
        },
      ];

      const visibleButtons =
        message_type == 'General Enquiry'
          ? generalOptions.filter(opt => opt.id === ComponentIds.CommentType)
          : generalOptions;

      Navigation.mergeOptions(componentId, {
        topBar: {
          rightButtons: visibleButtons,
        },
      });
    },
  );
};
