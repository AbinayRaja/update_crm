import 'react-native-gesture-handler';
/* eslint-disable no-undef */
import { Navigation } from 'react-native-navigation';
import { registerScreens, boot } from './src/navigation';
import messaging from '@react-native-firebase/messaging';
import { ComponentIds } from './src/constants';
import * as layout from './src/navigation/layouts';
import { http } from './src/lib/http';
// YellowBox was removed in RN 0.63 — use LogBox if needed
import { store } from './src/redux/store';
import { Alert } from 'react-native';

import TrackPlayer from 'react-native-track-player';

TrackPlayer.registerPlaybackService(() => require('./service'));

messaging().setBackgroundMessageHandler(async remoteMessage => {
    // Request permissions (required for iOS)
    // await notifee.requestPermission()
    // Create a channel (required for Android)
    // const channelId = await notifee.createChannel({
    //   id: 'default',
    //   name: 'Default Channel',
    // });
    // await notifee.displayNotification({
    //   title: remoteMessage.notification.title,
    //   body: remoteMessage.notification.body,
    //   android: {
    //     channelId,
    //     pressAction: {
    //       id: 'default',
    //     },
    //   },
    // });
});

function gotoUserlist(item) {
    http.get(`/v1/users/mobile/+${item}`)
        .then(async response => {
            Navigation.mergeOptions('conversationComponent', {
                bottomTabs: {
                    currentTabId: 'usersComponent',
                },
            });
            mergeFunction(response);
        })
        .catch(err => { });
}

function mergeFunction(item) {
    const chatLayout = layout.UserDetail;
    chatLayout.component.options.topBar.title.text =
        item.name === undefined || item.name === ''
            ? 'Unnamed'
            : item.name;
    chatLayout.component.options.topBar.subtitle.text = item.mobile_no;
    chatLayout.component.passProps.UserDetail = item;
    chatLayout.component.passProps.UserDetail.auth =
        store.getState().auth.data;
    Navigation.push(ComponentIds.Users, chatLayout);
    // this.gotoChatDetail()
}

function gotoChatDetail(item) {
    const chatLayout = layout.ChatDetail;
    chatLayout.component.options.topBar.title.text = item.mobile_no;
    chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;
    chatLayout.component.passProps.ChatDetail = item;
    Navigation.push(ComponentIds.Conversation, chatLayout);
}

const mergeFunctionUser = item => {
    const chatLayout = layout.UserDetail;
    chatLayout.component.options.topBar.subtitle.text = item.mobile_no;
    chatLayout.component.options.topBar.title.text = item.name;
    chatLayout.component.passProps.UserDetail = item;
    chatLayout.component.passProps.UserDetail.auth =
        store.getState().auth.data;
    Navigation.push(ComponentIds.Users, chatLayout);
};

const notificationChat = item => {
    const chatLayout = layout.ChatDetail;
    chatLayout.component.options.topBar.title.text = item.mobile_no;
    chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;
    chatLayout.component.passProps.ChatDetail = item;
    Navigation.push(ComponentIds.Conversation, chatLayout);
};

messaging().onNotificationOpenedApp(remoteMessage => {
    // Alert.alert('test',JSON.stringify(remoteMessage?.notification?.body), [
    //   {text: 'No', style: 'cancel'},
    // ]);

    // if(detail?.notification?.body?.includes('mobile')){
    //    const number =  /(\d{12})/g.exec(detail?.notification?.body);
    //    http
    //    .get(`/v1/users/mobile/+${number[0].slice(2,14)}`)
    //   .then(async (response) => {
    //    mergeFunction(response)
    //  }).catch((err)=>{
    //   })
    // }
    // if(detail?.notification?.body?.includes('Case')){
    //   var numb:any = detail.notification?.body?.match(/\d/g);
    //   numb = numb.join("");
    //     http
    //     .get(`/v1/conversations/${numb}`)
    //    .then(async (response:any) => {
    //     notificationChat(response)
    //    })
    // }
    // if(detail?.notification?.body?.includes('mobile')){
    //   const number =  /(\d{12})/g.exec(remoteMessage?.notification?.body);
    //   gotoUserlist(number[0])
    //  }

    if (remoteMessage?.notification?.body?.includes('mobile')) {
        Alert.alert(
            'test',
            JSON.stringify(remoteMessage?.notification?.body),
            [
                {
                    text: 'Yes',
                    onPress: () => console.log('test'),
                },
                { text: 'No', style: 'cancel' },
            ],
        );
        const number = /(\d{12})/g.exec(
            remoteMessage?.notification?.body,
        );
        http.get(`/v1/users/mobile/+${number[0].slice(2, 14)}`)
            .then(async response => {
                mergeFunctionUser(response);
            })
            .catch(err => { });
    }

    //  if(detail?.notification?.body?.includes('Case')){
    //   var numb = remoteMessage.notification?.body?.match(/\d/g);
    //   numb = numb.join("");
    //   http
    //   .get(`/v1/conversations/${numb}`, )
    //  .then( (response) => {
    //   gotoChatDetail(response)
    //  })
    // }

    if (remoteMessage?.notification?.body?.includes('Case')) {
        let numb = remoteMessage.notification?.body?.match(/\d/g);

        if (numb) {
            numb = numb.join('');
            http.get(`/v1/conversations/${numb}`).then(async response => {
                notificationChat(response);
            });
        }
    }
});

registerScreens();

Navigation.events().registerAppLaunchedListener(() => {
    Navigation.setRoot(boot);
}); 