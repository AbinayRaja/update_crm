// // import React, {useEffect, useRef, useState} from 'react';
// // import {Input, Item, View} from 'native-base';
// // import {
// //   Alert,
// //   Linking,
// //   PermissionsAndroid,
// //   Platform,
// //   ScrollView,
// //   Share,
// //   Text,
// //   ToastAndroid,
// //   TouchableOpacity,
// // } from 'react-native';
// // import {Navigation} from 'react-native-navigation';
// // import {Color} from '../../../../src/styles';
// // import DateTimePickerModal from 'react-native-modal-datetime-picker';
// // import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
// // import styles from './Style.Sheet';
// // import moment from 'moment';
// // import SelectDropdown from 'react-native-select-dropdown';
// // import {http, http1} from '../../../lib/http';
// // import FontAwesome from 'react-native-vector-icons/FontAwesome';
// // import Feather from 'react-native-vector-icons/Feather';
// // import {connect, useDispatch} from 'react-redux';
// // import {FormikProvider, useFormik} from 'formik';
// // import {orderBy} from 'lodash';
// // import PageLoader from '../../../../src/components/PageLoader';
// // import notifee, {EventType} from '@notifee/react-native';
// // import messaging from '@react-native-firebase/messaging';
// // import * as layout from '../../../navigation/layouts';
// // import {ComponentIds} from '../../../constants';
// // import AntDesign from 'react-native-vector-icons/AntDesign';
// // import RNFetchBlob from 'rn-fetch-blob';
// // import {TrackEvent} from '../../../lib/analytics';
// // import {publicScreens} from '../../../navigation';
// // import {onLogout} from '../setting/Setting.actions';

// // const DealDashboard = (props: any) => {
// //   const dispatch = useDispatch();
// //   const isAdmin = props?.authData?.data?.role === 'Admin' ? true : false;
// //   const isCro = props?.authData?.data?.role === 'Professor' ? true : false;
// //   const croID = props?.authData?.data?.id;
// //   const [dataTime, setDataTime] = useState<any>('Today');
// //   const [type, setType] = useState<any>('case');
// //   const [fromDate, setFromDate] = useState<any>(false);
// //   const [fromDateVisible, setFromDateVisible] = useState<any>(false);
// //   const [toDate, setToDate] = useState<any>(false);
// //   const [toDateVisible, setToDateVisible] = useState<any>(false);
// //   const [states, setStates] = useState([{id: 0, state_name: 'All'}]);
// //   const [cro, setCro] = useState<any>([{id: 0, name: 'All'}]);
// //   const [orderReport, setOrderReport] = useState<any>('');
// //   const [caseReport, setCaseReport] = useState<any>({});
// //   const [detailUser, setDetailUser] = useState<any>('');
// //   const [loading, setLoading] = useState<any>(false);
// //   const [currentSalesPerson, setCurrentSalesPerson] = useState<any>(
// //     isAdmin ? 0 : props?.authData?.data?.id,
// //   );
// //   const [salespersonName, setSalespersonname] = useState<any>('All');
// //   const [selectedState, setSelectedState] = useState({
// //     id: 0,
// //     state_code: 'Al',
// //     state_name: 'All',
// //   });
// //   const [breaks, setBreaks] = useState<any>();
// //   const [prevBreakstatus, setPrevBreakstatus] = useState<any>('Available');
// //   // const [Breaktype, setBreaktype] = useState<any>('Available');

// //   var fromdat = useRef<any>('');
// //   var todat = useRef<any>('');

// //   useEffect(() => {
// //     notifee.onForegroundEvent(async ({type, detail}) => {
// //       switch (type) {
// //         case EventType.DISMISSED:
// //           break;
// //         case EventType.PRESS:
// //           if (detail?.notification?.body?.includes('mobile')) {
// //             const number: any = /(\d{12})/g.exec(detail?.notification?.body);
// //             http
// //               .get(`/v1/users/mobile/+${number[0].slice(2, 14)}`)
// //               .then(async response => {
// //                 mergeFunction(response);
// //               })
// //               .catch(err => {});
// //           }
// //           if (detail?.notification?.body?.includes('Case')) {
// //             var numb: any = detail.notification?.body?.match(/\d/g);
// //             numb = numb.join('');
// //             http
// //               .get(`/v1/conversations/${numb}`)
// //               .then(async (response: any) => {
// //                 notificationChat(response);
// //               });
// //           }

// //           break;
// //       }
// //     });

// //     notifee.onBackgroundEvent(async ({type, detail}) => {
// //       switch (type) {
// //         case EventType.DISMISSED:
// //           break;
// //         case EventType.PRESS:
// //           if (detail?.notification?.body?.includes('mobile')) {
// //             const number: any = /(\d{12})/g.exec(detail?.notification?.body);
// //             http
// //               .get(`/v1/users/mobile/+${number[0].slice(2, 14)}`)
// //               .then(async response => {
// //                 mergeFunction(response);
// //               })
// //               .catch(err => {});
// //           }
// //           if (detail?.notification?.body?.includes('Case')) {
// //             var numb: any = detail.notification?.body?.match(/\d/g);
// //             numb = numb.join('');
// //             http
// //               .get(`/v1/conversations/${numb}`)
// //               .then(async (response: any) => {
// //                 notificationChat(response);
// //               });
// //           }

// //           break;
// //       }
// //     });

// //     messaging().onMessage(async remoteMessage => {
// //       onDisplayNotification(remoteMessage);
// //     });

// //     messaging().onNotificationOpenedApp((remoteMessage: any) => {
// //       if (remoteMessage?.notification?.body?.includes('mobile')) {
// //         const number: any = /(\d{12})/g.exec(remoteMessage?.notification?.body);
// //         http
// //           .get(`/v1/users/mobile/+${number[0].slice(2, 14)}`)
// //           .then(async response => {
// //             mergeFunction(response);
// //           })
// //           .catch(err => {});
// //       }
// //       if (remoteMessage?.notification?.body?.includes('Case')) {
// //         var numb: any = remoteMessage.notification?.body?.match(/\d/g);
// //         numb = numb.join('');
// //         http.get(`/v1/conversations/${numb}`).then(async (response: any) => {
// //           notificationChat(response);
// //         });
// //       }
// //     });
// //   }, []);
// //   const onDisplayNotification = async (remoteMessage: any) => {
// //     await notifee.requestPermission();
// //     const channelId = await notifee.createChannel({
// //       id: 'default',
// //       name: 'Default Channel',
// //     });

// //     await notifee.displayNotification({
// //       title: remoteMessage.notification.title,
// //       body: remoteMessage.notification.body,
// //       android: {
// //         channelId,
// //         pressAction: {
// //           id: 'default',
// //         },
// //       },
// //     });
// //   };

// //   const mergeFunction = (item: any) => {
// //     const chatLayout: any = layout.UserDetail;
// //     chatLayout.component.options.topBar.subtitle.text = item.mobile_no;
// //     chatLayout.component.options.topBar.title.text = item.name;
// //     chatLayout.component.passProps.UserDetail = item;
// //     chatLayout.component.passProps.UserDetail.auth = props.authData.data;
// //     Navigation.push(ComponentIds.Users, chatLayout);
// //   };

// //   const notificationChat = (item: any) => {
// //     const chatLayout: any = layout.ChatDetail;
// //     chatLayout.component.options.topBar.title.text = item.mobile_no;
// //     chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;
// //     chatLayout.component.passProps.ChatDetail = item;
// //     Navigation.push(props.componentId, chatLayout);
// //   };

// //   var curr = new Date(); // get current date
// //   var first = curr.getDate() + curr.getDay(); // First day is the day of the month - the day of the week
// //   var last = first - 6; // last day is the first day + 6

// //   var firstdayweek = new Date(curr.setDate(first)).toUTCString();
// //   var lastdayweek = new Date(curr.setDate(last)).toUTCString();

// //   var date = new Date();
// //   var firstDaymonth = new Date(
// //     date.getFullYear(),
// //     date.getMonth() - 1,
// //     date.getDate(),
// //     +1,
// //   );
// //   var lastDaymonth = new Date(date.getFullYear(), date.getMonth(), +1);
// //   // var date = new Date();


// //   const formik = useFormik({
// //     enableReinitialize: true,
// //     initialValues: {
// //       orders: 0,
// //       herbalOrders: 0,
// //       feedOrders: 0,
// //       revenue: 0,
// //       herbalRevenue: 0,
// //       feedRevenue: 0,
// //       salesperson: currentSalesPerson,
// //       totalcase: 0,
// //       totalfrtcase: 0,
// //       totalfrtuser: 0,
// //       newUser: 0,
// //       directCall: 0,
// //       regular: 0,
// //       totalUser: 0,
// //       onewuser: 0,
// //       oexistinguser: 0,
// //       incart: 0,
// //       ocompleted: 0,
// //       cunseltation: 0,
// //       consultationcom: 0,
// //       consutationrev: 0,
// //       consultationrevcase: 0,
// //       dtcase: 0,
// //       dtcompleted: 0,
// //       dtpaidcase: 0,
// //       dtpaid: 0,
// //       totalcart: 0,
// //       totalcartherbal: 0,
// //       totalcartfeed: 0,
// //       botcompleted: 0,
// //       bot: 0,

// //       total_deals: 0,
// //       open_deals: 0,
// //       closed_deals: 0,
// //       total_revenue: 0,
// //       leads: 0,
// //       prospects: 0,
// //       customers: 0,
// //       assignee_id: 0,
// //     },

// //     onSubmit: async (values, {setErrors, setSubmitting}) => {},
// //   });

// //   const {
// //     values,
// //     errors,
// //     touched,
// //     isSubmitting,
// //     handleSubmit,
// //     handleChange,
// //     getFieldProps,
// //     setFieldValue,
// //     resetForm,
// //   } = formik;

// //   Promise.all([MaterialIcons.getImageSource('logout', 22, 'white')]).then(
// //     values => {
// //       const logOut = [
// //         {
// //           id: 'logout',
// //           icon: values[0],
// //         },
// //       ];

// //       const adminAccess = [
// //         {
// //           id: 'custom',
// //           text: 'Custom',
// //           color: Color.darkColor,
// //           showAsAction: 'never',
// //         },

// //         {
// //           id: 'month',
// //           text: 'Last Month',
// //           color: Color.darkColor,
// //           showAsAction: 'never',
// //         },
// //         {
// //           id: 'week',
// //           text: 'Last Week',
// //           color: Color.darkColor,
// //           showAsAction: 'never',
// //         },
// //         {
// //           id: 'today',
// //           text: 'Today',
// //           color: Color.darkColor,
// //           showAsAction: 'never',
// //         },
// //         {
// //           id: 'yesterday',
// //           text: 'Yesterday',
// //           Color: Color.darkColor,
// //           showAsAction: 'never',
// //         },
// //       ];

// //       Navigation.mergeOptions(props.componentId, {
// //         topBar: {
// //           rightButtons: adminAccess,
// //           title: {
// //             text: dataTime,
// //           },
// //           leftButtons: logOut,
// //         },
// //       });
// //     },
// //   );

// //   Navigation.events().registerNavigationButtonPressedListener(({buttonId}) => {
// //     switch (buttonId) {
// //       case 'DashboardReport':
// //         TrackEvent('DashboardReport', {});
// //         generatecsv();
// //         break;
// //       case 'yesterday':
// //         setTopBar('Yesterday');
// //         fromdat.current = moment().subtract(1, 'days').format('YYYY-MM-DD');
// //         todat.current = moment().subtract(1, 'days').format('YYYY-MM-DD');
// //         setFromDate(fromdat);
// //         setToDate(todat);

// //         break;
// //       case 'today':
// //         setTopBar('Today');
// //         fromdat.current = moment().format('YYYY-MM-DD');
// //         todat.current = moment().format('YYYY-MM-DD');
// //         setFromDate(moment().format('YYYY-MM-DD'));
// //         setToDate(moment().format('YYYY-MM-DD'));

// //         break;
// //       case 'week':
// //         setTopBar('Week');
// //         fromdat.current = moment(lastdayweek).format('YYYY-MM-DD');
// //         todat.current = moment(firstdayweek).format('YYYY-MM-DD');
// //         setFromDate(moment(firstdayweek).format('YYYY-MM-DD'));
// //         setToDate(moment(lastdayweek).format('YYYY-MM-DD'));
// //         break;
// //       case 'month':
// //         fromdat.current = moment(firstDaymonth).format('YYYY-MM-DD');
// //         todat.current = moment(lastDaymonth).format('YYYY-MM-DD');
// //         setTopBar('Month');
// //         setFromDate(moment(firstDaymonth).format('YYYY-MM-DD'));
// //         setToDate(moment(lastDaymonth).format('YYYY-MM-DD'));
// //         break;
// //       case 'custom':
// //         setTopBar('Custom');
// //         break;
// //     }
// //   });

// //   const setTopBar = (time: any) => {
// //     setDataTime(time);
// //   };

// //   useEffect(() => {
// //     getBreaks();
// //     setFromDate(moment().format('YYYY-MM-DD'));
// //     setToDate(moment().format('YYYY-MM-DD'));
// //     fromdat.current = moment().format('YYYY-MM-DD');
// //     todat.current = moment().format('YYYY-MM-DD');
// //     if (isAdmin) {
// //       if (cro.length === 1) {
// //         getCros();
// //       }
// //     } else {
// //     }
// //   }, []);

// //   const getBreaks = () => {
// //     http.get('/v1/cro_status/types').then((response: any) => {
// //       setBreaks(response.status);
// //     });
// //   };

// //   const updateBreakstatus = async (currentstatus: any) => {
// //     const prevStatus = await http
// //       .get(`/v1/cro_status/${croID}`)
// //       .then((response: any) => {
// //         setPrevBreakstatus(response.status_type);
// //         return response.status_type;
// //       });
// //     const params = {
// //       new_status: currentstatus,
// //       old_status: prevStatus,
// //     };
// //     http
// //       .put(`/v1/cro_status/${croID}`, params)
// //       .then(res => {})
// //       .catch(err => {
// //         ToastAndroid.show(`Something went wrong ${err}`, ToastAndroid.SHORT);
// //       });
// //   };

// //   const filterBySalesperson = async () => {
// //     const Totalcases =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.assignee_id === currentSalesPerson ? current.num_cases : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const directCall =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.case_type === 'Direct Call' &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const regular =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.case_type === 'Regular' &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const frt =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num = current.assignee_id === currentSalesPerson ? current.frt : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const Consultation =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type.includes('Consultation') &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const Consultationcompleted =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type === 'Consultation Completed' &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const Consultationrev =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type.includes('Consultation') &&
// //           current.revenue !== 0 &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.revenue
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const Consultationrevcases =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type.includes('Consultation') &&
// //           current.revenue !== 0 &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;
// //     const Botcase =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           (current.message_type === 'Bot Followup' ||
// //             current.message_type === 'BT Completed') &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const dT =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           (current.message_type === 'DT Completed' ||
// //             current.message_type === 'Direct Treatment' ||
// //             current.message_type === 'DT Followup') &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;
// //     const botcompleted =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           (current.message_type === 'Bot Treatment' ||
// //             current.message_type === 'Bot Followup' ||
// //             current.message_type === 'BT Completed' ||
// //             current.message_type === 'Bot-DT Completed' ||
// //             current.message_type === 'BotUnderInvestigation' ||
// //             current.message_type === 'Bot User Followup' ||
// //             current.message_type === 'Bot-Direct Treatment') &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const dTcompleted =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           (current.message_type === 'DT Completed' ||
// //             current.message_type === 'DT Followup') &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const dTpaidcase =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           (current.message_type === 'DT Completed' ||
// //             current.message_type === 'Direct Treatment' ||
// //             current.message_type === 'DT Followup') &&
// //           current.revenue !== 0 &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const dTpaid =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           (current.message_type === 'DT Completed' ||
// //             current.message_type === 'Direct Treatment' ||
// //             current.message_type === 'DT Followup') &&
// //           current.revenue !== 0 &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.revenue
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     setFieldValue('cunseltation', Consultation);
// //     setFieldValue('consultationcom', Consultationcompleted);
// //     setFieldValue('consutationrev', Consultationrev);
// //     setFieldValue('consultationrevcase', Consultationrevcases);

// //     setFieldValue('dtcase', dT);
// //     setFieldValue('dtcompleted', dTcompleted);
// //     setFieldValue('dtpaidcase', dTpaidcase);
// //     setFieldValue('dtpaid', dTpaid);

// //     setFieldValue('totalfrtcase', (frt / Totalcases).toFixed());
// //     setFieldValue('totalcase', Totalcases);
// //     setFieldValue('directCall', directCall);
// //     setFieldValue('regular', regular);

// //     setFieldValue('botcompleted', botcompleted);
// //     setFieldValue('bot', Botcase);
// //   };
// //   async function hasAndroidPermission() {
// //     if (Number(Platform.Version) >= 33) {
// //       return true;
// //     }

// //     const permission = PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;

// //     const hasPermission = await PermissionsAndroid.check(permission);
// //     if (hasPermission) {
// //       return true;
// //     }

// //     const status = await PermissionsAndroid.request(permission);
// //     return status === 'granted';
// //   }
// //   const generatecsv = async () => {
// //     const Values: any = [
// //       values.total_deals,
// //       values.open_deals,
// //       values.closed_deals,
// //       values.total_revenue,
// //       values.leads,
// //       values.prospects,
// //       values.customers,
// //     ];
// //     const headerString =
// //       'total_deals, open_deals, closed_deals, total_revenue, leads, prospects, customers\n';
// //     const rowString = Values.map((d: any) => `${d},`).join('');
// //     const csvString = `${headerString}${rowString}`;
// //     const title = salespersonName !== 'All' ? salespersonName : 'All';
// //     const pathToWrite = `${RNFetchBlob.fs.dirs.DownloadDir}/${title}_Dashboard_Deal_Report.csv`;
// //     // const granted = await PermissionsAndroid.request(
// //     //   PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
// //     // );
// //     const granted = await hasAndroidPermission();

// //     if (granted) {
// //       await RNFetchBlob.fs
// //         .writeFile(pathToWrite, csvString, 'utf8')
// //         .then(async () => {
// //           ToastAndroid.show(
// //             `File Downloaded ${RNFetchBlob.fs.dirs.DownloadDir}`,
// //             ToastAndroid.SHORT,
// //           );
// //         })
// //         .catch((error: any) =>
// //           ToastAndroid.show(
// //             'Downloaded Failed, please try after sometimes',
// //             ToastAndroid.SHORT,
// //           ),
// //         );
// //     } else {
// //      ToastAndroid.show('Permission not granted', ToastAndroid.BOTTOM);
// //     }
// //   };

// //   const getFilterUserData = async () => {
// //     const Tuser = detailUser?.total_count;
// //     const frt = detailUser?.avg_frt;

// //     const newUser =
// //       (await detailUser?.data?.reduce((previous: any, current: any) => {
// //         var num = current.type_of_user === 'New User' ? current.num_users : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const exUser =
// //       (await detailUser?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.type_of_user === 'Existing User' ? current.num_users : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     setFieldValue('totalfrtuser', frt?.toFixed());
// //     setFieldValue('totalUser', Tuser);
// //     setFieldValue('onewuser', newUser);
// //     setFieldValue('oexistinguser', exUser);
// //   };

// //   const getFilterUserDataCro = async () => {
// //     const Tuser =
// //       (await detailUser?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.assignee_id === currentSalesPerson ? current.num_users : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const newUser =
// //       (await detailUser?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.type_of_user === 'New User' &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_users
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const exUser =
// //       (await detailUser?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.type_of_user === 'Existing User' &&
// //           current.assignee_id === currentSalesPerson
// //             ? current.num_users
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const frt =
// //       (await detailUser?.data?.reduce((previous: any, current: any) => {
// //         var num = current.assignee_id === currentSalesPerson ? current.frt : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     setFieldValue('totalfrtuser', (frt / Tuser).toFixed());
// //     setFieldValue('totalUser', Tuser);
// //     setFieldValue('onewuser', newUser);
// //     setFieldValue('oexistinguser', exUser);
// //   };

// //   const getFilterCaseData = async () => {
// //     const totalfrt = caseReport?.avg_frt?.toFixed();
// //     const Totalcases = caseReport?.total_count;

// //     const Consultation =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num = current.message_type.includes('Consultation')
// //           ? current.num_cases
// //           : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const Botcase =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         // var num = current.message_type.includes('Bot') ? current.num_cases : 0;
// //         var num =
// //           current.message_type === 'Bot Followup' ||
// //           current.message_type === 'BT Completed'
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const Consultationcompleted =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type === 'Consultation Completed'
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const Consultationrev =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type.includes('Consultation') && current.revenue !== 0
// //             ? current.revenue
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const Consultationrevcases =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type.includes('Consultation') && current.revenue !== 0
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const dT =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type === 'DT Completed' ||
// //           current.message_type === 'Direct Treatment' ||
// //           current.message_type === 'DT Followup'
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const dTcompleted =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type === 'DT Completed' ||
// //           current.message_type === 'DT Followup'
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const botcompleted =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           current.message_type === 'Bot Treatment' ||
// //           current.message_type === 'Bot Followup' ||
// //           current.message_type === 'BT Completed' ||
// //           current.message_type === 'Bot-DT Completed' ||
// //           current.message_type === 'BotUnderInvestigation' ||
// //           current.message_type === 'Bot User Followup' ||
// //           current.message_type === 'Bot-Direct Treatment'
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     //dt -2 + 1 dt c - 18 + 14 + 3 + 1
// //     //cs-q - 4 + 9   , cs com - 1 + 3 cs - 1 + 6 + 7
// //     const dTpaidcase =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           (current.message_type === 'DT Completed' ||
// //             current.message_type === 'Direct Treatment' ||
// //             current.message_type === 'DT Followup') &&
// //           current.revenue !== 0
// //             ? current.num_cases
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const dTpaid =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num =
// //           (current.message_type === 'DT Completed' ||
// //             current.message_type === 'Direct Treatment' ||
// //             current.message_type === 'DT Followup') &&
// //           current.revenue !== 0
// //             ? current.revenue
// //             : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const directCall =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num = current.case_type === 'Direct Call' ? current.num_cases : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     const regular =
// //       (await caseReport?.data?.reduce((previous: any, current: any) => {
// //         var num = current.case_type === 'Regular' ? current.num_cases : 0;
// //         return previous + num;
// //       }, 0)) ?? 0;

// //     setFieldValue('cunseltation', Consultation);
// //     setFieldValue('consultationcom', Consultationcompleted);
// //     setFieldValue('consutationrev', Consultationrev);
// //     setFieldValue('consultationrevcase', Consultationrevcases);

// //     setFieldValue('dtcase', dT);
// //     setFieldValue('dtcompleted', dTcompleted);
// //     setFieldValue('dtpaidcase', dTpaidcase);
// //     setFieldValue('dtpaid', dTpaid);

// //     setFieldValue('bot', Botcase);
// //     setFieldValue('botcompleted', botcompleted);

// //     setFieldValue('totalfrtcase', totalfrt);
// //     setFieldValue('totalcase', Totalcases);
// //     setFieldValue('directCall', directCall);
// //     setFieldValue('regular', regular);
// //   };

// //   const getFilterData = async () => {
// //     const Totalorders = await orderReport?.total_count;
// //     // const promise = new Promise(()=>)
// //     const Totalrev =
// //       (await orderReport?.data.reduce((previous: any, current: any) => {
// //         return previous + current?.subtotal;
// //       }, 0)) ?? 0;

// //     const orderType0 =
// //       (await orderReport?.data?.reduce((previous: any, current: any) => {
// //         var total = current?.order_type === 0 ? current?.total_orders : 0;
// //         return previous + total;
// //       }, 0)) ?? 0;

// //     const revenueType0 =
// //       (await orderReport?.data?.reduce((previous: any, current: any) => {
// //         var total = current?.order_type === 0 ? current?.subtotal : 0;
// //         return previous + total;
// //       }, 0)) ?? 0;

// //     const orderType1 =
// //       (await orderReport?.data?.reduce((previous: any, current: any) => {
// //         var total = current?.order_type === 1 ? current?.total_orders : 0;
// //         return previous + total;
// //       }, 0)) ?? 0;

// //     const revenueType1 =
// //       (await orderReport?.data?.reduce((previous: any, current: any) => {
// //         var total = current?.order_type === 1 ? current?.subtotal : 0;
// //         return previous + total;
// //       }, 0)) ?? 0;

// //     const orderCompleted =
// //       (await orderReport?.data?.reduce((previous: any, current: any) => {
// //         var total = current?.payment_type !== 0 ? current?.total_orders : 0;
// //         return previous + total;
// //       }, 0)) ?? 0;

// //     setFieldValue('herbalOrders', orderType0);
// //     setFieldValue('feedOrders', orderType1);
// //     setFieldValue('orders', Totalorders);
// //     setFieldValue('totalcart', orderReport.total_carts);

// //     setFieldValue('ocompleted', orderCompleted);

// //     setFieldValue('herbalRevenue', revenueType0);
// //     setFieldValue('feedRevenue', revenueType1);
// //     setFieldValue('revenue', Totalrev);

// //     // setTimeout(() => {
// //     //   setLoading(false);
// //     // }, 50000);
// //   };

// //   useEffect(() => {
// //     if (orderReport && orderReport !== '') {
// //       getFilterData();
// //     }
// //   }, [orderReport]);

// //   useEffect(() => {
// //     if (caseReport && caseReport !== '' && currentSalesPerson === 0) {
// //       getFilterCaseData();
// //     } else if (caseReport && caseReport !== '' && currentSalesPerson !== 0) {
// //       filterBySalesperson();
// //     }
// //   }, [caseReport]);

// //   useEffect(() => {
// //     if (detailUser && detailUser !== '' && currentSalesPerson === 0) {
// //       getFilterUserData();
// //     } else if (detailUser && detailUser !== '' && currentSalesPerson !== 0) {
// //       getFilterUserDataCro();
// //     }
// //   }, [detailUser]);

// //   useEffect(() => {
// //     if (dataTime !== 'Custom') {
// //       setLoading(true);
// //       resetForm();
// //       getUpdatedData();
// //     }
// //   }, [dataTime]);

// //   const getUpdatedData = () => {
// //     getorderbyId(isAdmin);
// //     getCaseDetails();
// //     getStates();
// //     getUserDetails();
// //   };

// //   useEffect(() => {
// //     if (detailUser !== '' && orderReport !== '' && caseReport !== '') {
// //       setLoading(false);
// //     }
// //   }, [detailUser, orderReport, caseReport]);

// //   const setindicator = () => {
// //     setTimeout(() => {
// //       setLoading(false);
// //     }, 60000);
// //   };

// //   const onchangeSales = () => {
// //     return new Promise((resolve, reject) => {
// //       setLoading(true);
// //       getorderbyId(isAdmin);
// //       if (currentSalesPerson === 0) {
// //         getFilterCaseData();
// //         getFilterUserData();
// //         // setindicator();
// //         resolve('response');
// //       } else {
// //         filterBySalesperson();
// //         getFilterUserDataCro();
// //         // setindicator();
// //         resolve('response');
// //       }
// //     });
// //   };

// //   const getUserDetails = () => {
// //     const params = {
// //       from: fromdat.current,
// //       to: todat.current,
// //     };
// //     http
// //       .get('/v1/users/dashboard', {params})
// //       .then((response: any) => {
// //         setDetailUser(response);
// //       })
// //       .catch(err => {
// //         // setLoading(false)
// //         ToastAndroid.show('unable to fetch data', ToastAndroid.BOTTOM);
// //       });
// //   };

// //   const getorderbyId = async (admin: any) => {
// //     // setLoading(true)
// //     var params: any;
// //     if (admin) {
// //       if (
// //         currentSalesPerson === '' &&
// //         currentSalesPerson === 0 &&
// //         fromdat.current !== '' &&
// //         todat.current !== ''
// //       ) {
// //         params = {
// //           from: fromdat.current,
// //           to: todat.current,
// //         };
// //       } else if (
// //         fromdat.current !== '' &&
// //         todat.current !== '' &&
// //         currentSalesPerson !== '' &&
// //         currentSalesPerson !== 0
// //       ) {
// //         params = {
// //           from: fromdat.current,
// //           to: todat.current,
// //           sales_person: currentSalesPerson,
// //         };
// //       } else {
// //         params = {
// //           from: fromdat.current,
// //           to: todat.current,
// //           // sales_person:currentSalesPerson
// //         };
// //       }
// //     } else if (fromdat.current !== '' && todat.current !== '') {
// //       params = {
// //         from: fromdat.current,
// //         to: todat.current,
// //         sales_person: currentSalesPerson,
// //       };
// //     }
// //     if (selectedState.state_name !== 'All') {
// //       params.state_id = selectedState.id;
// //     }
// //     await http1
// //       .get('/v1/admin/orders/report/salespersons', {params})
// //       .then((response: any) => {
// //         setOrderReport(response);
// //         // setLoading(false)
// //       })
// //       .catch(err => {
// //         // setLoading(false)
// //         ToastAndroid.show('unable to fetch data', ToastAndroid.BOTTOM);
// //       });
// //   };

// //   const getCaseDetails = async () => {
// //     var params: any;
// //     params = {
// //       from: fromdat.current,
// //       to: todat.current,
// //     };
// //     if (selectedState.state_name !== 'All') {
// //       params.state_name = selectedState.state_name;
// //     }
// //     await http
// //       .get('/v1/deals/dashboard', {params})
// //       .then(async (response: any) => {
// //         const data = response.data;
// //         setFieldValue('total_deals', data.total_deals);
// //         setFieldValue('open_deals', data.open_deals);
// //         setFieldValue('closed_deals', data.closed_deals);
// //         setFieldValue('total_revenue', data.total_revenue);
// //         setFieldValue('leads', data.leads);
// //         setFieldValue('prospects', data.prospects);
// //         setFieldValue('customers', data.customers);
// //         setLoading(false);
// //       })
// //       .catch((error: any) => {
// //         ToastAndroid.show(`Somthing went wrong ${error}`, ToastAndroid.SHORT);
// //       });
// //   };

// //   useEffect(() => {
// //     getCaseDetails();
// //     onchangeSales();
// //     setOrderReport('');
// //     getCros();
// //     getorderbyId(isAdmin);
// //     setindicator();
// //   }, [currentSalesPerson, selectedState]);

// //   const getCros = async () => {
// //     const params: any = {
// //       page: 1,
// //       perPage: 50,
// //       web_admin_role: 'FSO',
// //       state:
// //         selectedState.state_name === 'All' ? null : selectedState.state_name,
// //     };
// //     await http
// //       .get('/v1/professors', {params})
// //       .then((response: any) => {
// //         // setCro([...cro, ...response?.professors]);
// //         setCro([
// //           {
// //             id: 0,
// //             role: 'Professor',
// //             name: 'All',
// //             web_admin_role: 'cro',
// //             state: selectedState.state_name,
// //           },
// //           ...response?.professors,
// //         ]);
// //       })
// //       .catch((error: any) => {
// //       });
// //   };

// //   const getStates = async () => {
// //     await http1.get('v1/states').then((res: any) => {
// //       setStates([{id: 0, state_name: 'All'}, ...res?.data]);
// //     });
// //   };

// //   const handleFromDate = async (date: any) => {
// //     const dateFormat = moment(date).format('YYYY-MM-DD');
// //     // const filterDate = moment(date).format('YYYY-MM-DD');
// //     setFromDate(dateFormat);
// //     fromdat.current = dateFormat;
// //     setFromDateVisible(!fromDateVisible);
// //   };

// //   const handleToDate = async (date: any) => {
// //     const dateFormat = moment(date).format('YYYY-MM-DD');
// //     // const filterDate = moment(date).format('YYYY-MM-DD');
// //     setToDate(dateFormat);
// //     setToDateVisible(!toDateVisible);
// //     todat.current = dateFormat;
// //     if (fromdat.current !== '') {
// //       setLoading(true);
// //       resetForm();
// //       getUpdatedData();
// //     }
// //   };

// //   return (
// //     <>
// //       {loading ? (
// //         <PageLoader />
// //       ) : (
// //         <ScrollView style={{backgroundColor: '#eff1f6'}}>
// //           {isAdmin && cro && cro.length !== 0 && (
// //             <>
// //               <View
// //                 style={{marginTop: 5, padding: 10, backgroundColor: 'white'}}>
// //                 <SelectDropdown
// //                   data={states}
// //                   onSelect={(selectedItem, index) => {
// //                     setSelectedState(selectedItem);
// //                     setCro([{id: 0, name: 'All'}]);
// //                   }}
// //                   defaultButtonText={'Select State'}
// //                   buttonTextAfterSelection={(selectedItem, index) => {
// //                     return selectedItem;
// //                   }}
// //                   rowTextForSelection={(item, index) => {
// //                     return item;
// //                   }}
// //                   buttonStyle={styles.dropdown1BtnStyle}
// //                   buttonTextStyle={styles.dropdown1BtnTxtStyle}
// //                   renderDropdownIcon={isOpened => {
// //                     return (
// //                       <FontAwesome
// //                         name={isOpened ? 'chevron-up' : 'chevron-down'}
// //                         color={'#444'}
// //                         size={18}
// //                       />
// //                     );
// //                   }}
// //                   dropdownIconPosition={'right'}
// //                   renderCustomizedButtonChild={(selectedItem, index) => {
// //                     return (
// //                       <View>
// //                         <Text
// //                           style={{
// //                             color: 'black',
// //                             paddingLeft: 7,
// //                             fontSize: 16,
// //                           }}>
// //                           {selectedState.state_name !== 'All'
// //                             ? selectedState.state_name
// //                             : 'Selected All States '}
// //                         </Text>
// //                       </View>
// //                     );
// //                   }}
// //                   dropdownStyle={styles.dropdown1DropdownStyle}
// //                   rowStyle={styles.dropdown1RowStyle}
// //                   rowTextStyle={styles.dropdown1RowTxtStyle}
// //                   renderCustomizedRowChild={(item, index) => {
// //                     return (
// //                       <View>
// //                         <Text>{item.state_name}</Text>
// //                       </View>
// //                     );
// //                   }}
// //                 />
// //               </View>
// //               <View
// //                 style={{
// //                   padding: 10,
// //                   backgroundColor: 'white',
// //                   justifyContent: 'center',
// //                   alignItems: 'center',
// //                 }}>
// //                 <SelectDropdown
// //                   data={cro}
// //                   // defaultValueByIndex={1}
// //                   // defaultValue={values.salesperson?.name}
// //                   onSelect={(selectedItem, index) => {
// //                     setSalespersonname(selectedItem.name);
// //                     // setFieldValue('docId',selectedItem.id)
// //                     setCurrentSalesPerson(selectedItem.id);
// //                   }}
// //                   defaultButtonText={'Select FSO'}
// //                   buttonTextAfterSelection={(selectedItem, index) => {
// //                     return selectedItem;
// //                   }}
// //                   rowTextForSelection={(item, index) => {
// //                     return item;
// //                   }}
// //                   buttonStyle={styles.dropdown1BtnStyle}
// //                   buttonTextStyle={styles.dropdown1BtnTxtStyle}
// //                   renderDropdownIcon={isOpened => {
// //                     return (
// //                       <FontAwesome
// //                         name={isOpened ? 'chevron-up' : 'chevron-down'}
// //                         color={'#444'}
// //                         size={18}
// //                       />
// //                     );
// //                   }}
// //                   dropdownIconPosition={'right'}
// //                   renderCustomizedButtonChild={(selectedItem, index) => {
// //                     return (
// //                       <View>
// //                         <Text
// //                           style={{
// //                             color: 'black',
// //                             paddingLeft: 7,
// //                             fontSize: 16,
// //                           }}>
// //                           {salespersonName !== 'All'
// //                             ? salespersonName
// //                             : 'Selected All FSO'}
// //                         </Text>
// //                       </View>
// //                     );
// //                   }}
// //                   dropdownStyle={styles.dropdown1DropdownStyle}
// //                   rowStyle={styles.dropdown1RowStyle}
// //                   rowTextStyle={styles.dropdown1RowTxtStyle}
// //                   renderCustomizedRowChild={(item, index) => {
// //                     return (
// //                       <View>
// //                         <Text>{item.name}</Text>
// //                       </View>
// //                     );
// //                   }}
// //                 />
// //               </View>
// //             </>
// //           )}
// //           {isCro && (
// //             <View style={{marginTop: 5, padding: 10, backgroundColor: 'white'}}>
// //               <SelectDropdown
// //                 data={breaks}
// //                 onSelect={(selectedItem, index) => {
// //                   // setPrevBreakstatus(selectedItem);
// //                   // getPrevStatus();
// //                   updateBreakstatus(selectedItem);
// //                 }}
// //                 defaultButtonText={'Select Break Type'}
// //                 buttonTextAfterSelection={(selectedItem, index) => {
// //                   return selectedItem;
// //                 }}
// //                 rowTextForSelection={(item, index) => {
// //                   return item;
// //                 }}
// //                 buttonStyle={styles.dropdown1BtnStyle}
// //                 buttonTextStyle={styles.dropdown1BtnTxtStyle}
// //                 renderDropdownIcon={isOpened => {
// //                   return (
// //                     <FontAwesome
// //                       name={isOpened ? 'chevron-up' : 'chevron-down'}
// //                       color={'#444'}
// //                       size={18}
// //                     />
// //                   );
// //                 }}
// //                 dropdownIconPosition={'right'}
// //                 renderCustomizedButtonChild={(selectedItem, index) => {
// //                   return (
// //                     <View>
// //                       <Text
// //                         style={{
// //                           color: 'black',
// //                           paddingLeft: 7,
// //                           fontSize: 16,
// //                         }}>
// //                         {selectedItem !== null
// //                           ? selectedItem
// //                           : 'Select Break Type'}
// //                       </Text>
// //                     </View>
// //                   );
// //                 }}
// //                 dropdownStyle={styles.dropdown1DropdownStyle}
// //                 rowStyle={styles.dropdown1RowStyle}
// //                 rowTextStyle={styles.dropdown1RowTxtStyle}
// //                 renderCustomizedRowChild={(item, index) => {
// //                   return (
// //                     <View>
// //                       <Text>{item}</Text>
// //                     </View>
// //                   );
// //                 }}
// //               />
// //             </View>
// //           )}

// //           {dataTime === 'Custom' && (
// //             <View style={{padding: 10, backgroundColor: 'white'}}>
// //               <View style={styles.dateFilterContainer}>
// //                 <View style={styles.inputWrap}>
// //                   <Item regular={true} style={styles.filterDateItem}>
// //                     <Input
// //                       placeholder="From Date"
// //                       disabled={true}
// //                       value={fromDate}
// //                     />
// //                     <MaterialIcons
// //                       name="date-range"
// //                       style={styles.filterDateIcon}
// //                       onPress={() => {
// //                         setFromDateVisible(!fromDateVisible);
// //                       }}
// //                     />
// //                     <DateTimePickerModal
// //                       isVisible={fromDateVisible}
// //                       mode="date"
// //                       onConfirm={handleFromDate}
// //                       onCancel={() => {
// //                         setFromDateVisible(!fromDateVisible);
// //                       }}
// //                       maximumDate={new Date()}
// //                     />
// //                   </Item>
// //                 </View>

// //                 <View style={styles.inputWrap}>
// //                   {/* {fromDate !== '' && ( */}
// //                   <Item regular={true} style={styles.filterDateItem}>
// //                     <Input
// //                       placeholder="To Date"
// //                       disabled={true}
// //                       value={toDate}
// //                     />
// //                     <MaterialIcons
// //                       name="date-range"
// //                       style={styles.filterDateIcon}
// //                       onPress={() => {
// //                         setToDateVisible(!toDateVisible);
// //                       }}
// //                     />
// //                     <DateTimePickerModal
// //                       isVisible={toDateVisible}
// //                       mode="date"
// //                       onConfirm={handleToDate}
// //                       onCancel={() => {
// //                         setToDateVisible(!toDateVisible);
// //                       }}
// //                       // minimumDate={minimDate}
// //                       maximumDate={new Date()}
// //                     />
// //                   </Item>
// //                   {/* )} */}
// //                 </View>
// //               </View>
// //             </View>
// //           )}

// //           <View
// //             style={{
// //               display: 'flex',
// //               justifyContent: 'space-between',
// //               alignItems: 'center',
// //               flexDirection: 'row',
// //               padding: 9,
// //               backgroundColor: 'white',
// //             }}>
// //             <View
// //               style={{flexDirection: 'row', paddingLeft: '5%', width: '40%'}}>
// //               <TouchableOpacity
// //                 style={{paddingRight: '5%'}}
// //                 onPress={() => {
// //                   generatecsv();
// //                 }}>
// //                 <FontAwesome
// //                   name="download"
// //                   size={26}
// //                   color="blue"
// //                   style={{fontWeight: '900'}}
// //                 />
// //               </TouchableOpacity>
// //             </View>
// //             <View style={{flexDirection: 'row', width: '50%'}}>
// //               <TouchableOpacity
// //                 style={{backgroundColor: Color.primaryButton, borderRadius: 5}}>
// //                 <Text
// //                   style={{
// //                     color: 'white',
// //                     fontSize: 18,
// //                     padding: 4,
// //                     paddingHorizontal: 8,
// //                   }}>
// //                   Deals
// //                 </Text>
// //               </TouchableOpacity>
// //             </View>
// //             <View style={{flexDirection: 'row', width: '10%'}} />
// //           </View>

// //           <View
// //             style={{
// //               display: 'flex',
// //               justifyContent: 'flex-end',
// //               alignItems: 'flex-end',
// //               width: '100%',
// //               backgroundColor: 'white',
// //               marginRight: 5,
// //             }}>
// //             {type === 'case' ? (
// //               <View
// //                 style={{display: 'flex', flexDirection: 'row', marginRight: 5}}>
// //                 <Text style={{fontSize: 17, marginRight: 5, color: 'black'}}>
// //                   Avg FRT :
// //                 </Text>
// //                 {Number(values.totalfrtcase) <= 60 && (
// //                   <Text
// //                     style={
// //                       values.totalfrtcase > 30
// //                         ? {fontSize: 17, fontWeight: 'bold', color: 'red'}
// //                         : {fontSize: 17, fontWeight: 'bold', color: 'green'}
// //                     }>
// //                     {Number(values.totalfrtcase) !== 0
// //                       ? `${values.totalfrtcase} min`
// //                       : '--'}
// //                   </Text>
// //                 )}
// //                 {Number(values.totalfrtcase) > 60 && (
// //                   <Text
// //                     style={{fontSize: 17, fontWeight: 'bold', color: 'red'}}>
// //                     {`${(Number(values.totalfrtcase) / 60).toFixed(2)} Hrs`}
// //                   </Text>
// //                 )}
// //               </View>
// //             ) : (
// //               <View
// //                 style={{display: 'flex', flexDirection: 'row', marginRight: 5}}>
// //                 <Text style={{fontSize: 17, marginRight: 5, color: 'black'}}>
// //                   Avg FRT :
// //                 </Text>
// //                 {Number(values.totalfrtuser) <= 60 && (
// //                   <Text
// //                     style={
// //                       values.totalfrtuser > 30
// //                         ? {fontSize: 17, fontWeight: 'bold', color: 'red'}
// //                         : {fontSize: 17, fontWeight: 'bold', color: 'green'}
// //                     }>
// //                     {Number(values.totalfrtuser) !== 0
// //                       ? `${values.totalfrtuser} min`
// //                       : '--'}
// //                   </Text>
// //                 )}
// //                 {Number(values.totalfrtuser) > 60 && (
// //                   <Text
// //                     style={{fontSize: 17, fontWeight: 'bold', color: 'red'}}>
// //                     {Number(values.totalfrtuser) !== 0
// //                       ? `${(Number(values.totalfrtuser) / 60 / 24).toFixed(
// //                           2,
// //                         )} Days`
// //                       : '--'}
// //                   </Text>
// //                 )}
// //               </View>
// //             )}
// //           </View>
// //           {type === 'case' && (
// //             <>
// //               <View style={{backgroundColor: '#7cc28f'}}>
// //                 <View style={styles.casedetail}>
// //                   <View
// //                     style={{
// //                       display: 'flex',
// //                       flexDirection: 'column',
// //                       justifyContent: 'center',
// //                       alignItems: 'center',
// //                       width: '33%',
// //                     }}>
// //                     <Text style={styles.numberText}>{values.total_deals}</Text>
// //                     <Text style={styles.desText}>Total Deals</Text>
// //                   </View>
// //                   <View
// //                     style={{
// //                       display: 'flex',
// //                       flexDirection: 'column',
// //                       justifyContent: 'center',
// //                       alignItems: 'center',
// //                       width: '33%',
// //                     }}>
// //                     <Text style={styles.numberText}>{values.open_deals}</Text>
// //                     <Text style={styles.desText}>Open Deals</Text>
// //                   </View>
// //                   <View
// //                     style={{
// //                       display: 'flex',
// //                       flexDirection: 'column',
// //                       justifyContent: 'center',
// //                       alignItems: 'center',
// //                       width: '33%',
// //                     }}>
// //                     <Text style={styles.numberText}>{values.closed_deals}</Text>
// //                     <Text style={styles.desText}>Closed Deals</Text>
// //                   </View>
// //                 </View>
// //               </View>

// //               <View style={{padding: 10, marginTop: 9}}>
// //                 <View style={{padding: 10}}>
// //                   <Text style={{fontSize: 18, color: 'green'}}>Deals</Text>
// //                 </View>
// //                 <View style={styles.casedetail}>
// //                   <View style={styles.orderCard}>
// //                     <Text style={styles.numberText}>{values.total_deals}</Text>
// //                     {/* <View style={{display:'flex',flexDirection:'row',justifyContent:'flex-end',alignItems:'flex-end'}}>
// //                    <Feather style={{marginRight:10}} name="phone" color={'#444'} size={20} /> */}
// //                     <Text style={styles.desText}>Total_revenue</Text>
// //                     {/* </View> */}
// //                   </View>
// //                   <View style={styles.orderCard}>
// //                     <Text style={styles.numberText}>{values.open_deals}</Text>
// //                     <Text style={styles.desText}>Leads</Text>
// //                   </View>

// //                   {/* <View style={styles.orderCard}>
// //                    <Text style={styles.numberText}>{values.regular}</Text>
// //                    <Text style={styles.desText}> 'Paid Consultation' </Text>
// //                 </View>

// //                 <View style={styles.orderCard}>
// //                    <Text style={styles.numberText}>{values.regular}</Text>
// //                    <Text style={styles.desText}> 'Revenue' </Text>
// //                 </View> */}
// //                 </View>
// //                 <View style={styles.casedetail}>
// //                   {/* <View style={styles.orderCard}>
// //                    <Text style={styles.numberText}>{values.cunseltation}</Text>
// //                    <View style={{display:'flex',flexDirection:'row',justifyContent:'flex-end',alignItems:'flex-end'}}>
// //                    <Feather style={{marginRight:10}} name="phone" color={'#444'} size={20} />
// //                    <Text style={styles.desText}>'Consultation Assigned'</Text>
// //                    </View>
// //                 </View> */}
// //                   {/* <View style={styles.orderCard}>
// //                    <Text style={styles.numberText}>{values.regular}</Text>
// //                    <Text style={styles.desText}> 'Consultation Completed ' </Text>
// //                 </View> */}

// //                   <View style={styles.orderCard}>
// //                     <Text style={styles.numberText}>{values.prospects}</Text>
// //                     <Text style={styles.desText}>Prospects</Text>
// //                   </View>

// //                   <View style={styles.orderCard}>
// //                     <Text style={styles.numberText}>{values.customers}</Text>
// //                     <View
// //                       style={{
// //                         display: 'flex',
// //                         flexDirection: 'row',
// //                         justifyContent: 'center',
// //                         alignItems: 'center',
// //                       }}>
// //                       {/* <FontAwesome
// //                         style={{marginRight: 10}}
// //                         name="rupee"
// //                         color={'#444'}
// //                         size={17}
// //                       /> */}
// //                       <Text style={styles.desText}>Customers</Text>
// //                     </View>
// //                   </View>
// //                 </View>
// //               </View>
// //             </>
// //           )}
// //           {type === 'order' && (
// //             <>
// //               <View style={{backgroundColor: '#7cc28f'}}>
// //                 <View style={styles.casedetail}>
// //                   <View
// //                     style={{
// //                       display: 'flex',
// //                       flexDirection: 'column',
// //                       justifyContent: 'center',
// //                       alignItems: 'center',
// //                       width: '33%',
// //                     }}>
// //                     <Text style={styles.numberText}>{values.totalUser}</Text>
// //                     <Text style={styles.desText}>Total Users</Text>
// //                   </View>
// //                   <View
// //                     style={{
// //                       display: 'flex',
// //                       flexDirection: 'column',
// //                       justifyContent: 'center',
// //                       alignItems: 'center',
// //                       width: '33%',
// //                     }}>
// //                     <Text style={styles.numberText}>{values.onewuser}</Text>
// //                     <Text style={styles.desText}>New Users</Text>
// //                   </View>
// //                   <View
// //                     style={{
// //                       display: 'flex',
// //                       flexDirection: 'column',
// //                       justifyContent: 'center',
// //                       alignItems: 'center',
// //                       width: '33%',
// //                     }}>
// //                     <Text style={styles.numberText}>
// //                       {values.oexistinguser}
// //                     </Text>
// //                     <Text style={styles.desText}>Existing Users</Text>
// //                   </View>
// //                 </View>
// //               </View>

// //               <View style={{padding: 10, marginTop: 9}}>
// //                 <View style={{padding: 10}}>
// //                   <Text style={{fontSize: 18, color: 'black'}}>Orders</Text>
// //                 </View>
// //                 <View style={styles.casedetail}>
// //                   <View style={styles.orderCard1}>
// //                     <Text style={styles.numberText}>{values.totalcart}</Text>
// //                     <Text style={styles.desText}>In Cart</Text>
// //                     {/* </View> */}
// //                   </View>
// //                   <View style={styles.orderCard1}>
// //                     <Text style={styles.numberText}>{values.orders}</Text>
// //                     <Text style={styles.desText}>Total orders</Text>
// //                     {/* </View> */}
// //                   </View>

// //                   <View style={styles.orderCard1}>
// //                     <Text style={styles.numberText}>{values.revenue}</Text>
// //                     {/* <View style={{display:'flex',flexDirection:'row',justifyContent:'flex-end',alignItems:'flex-end'}}>
// //                    <FontAwesome style={{marginRight:10}} name="rupee" color={'#444'} size={17} /> */}
// //                     <View
// //                       style={{
// //                         display: 'flex',
// //                         flexDirection: 'row',
// //                         justifyContent: 'center',
// //                         alignItems: 'center',
// //                       }}>
// //                       <FontAwesome
// //                         style={{marginRight: 10}}
// //                         name="rupee"
// //                         color={'#444'}
// //                         size={17}
// //                       />
// //                       <Text style={styles.desText}>Revenue</Text>
// //                     </View>

// //                     {/* </View> */}
// //                   </View>
// //                   {/* <View style={styles.orderCard}>
// //                    <Text style={styles.numberText}>{values.ocompleted}</Text> */}
// //                   {/* <View style={{display:'flex',flexDirection:'row',justifyContent:'flex-end',alignItems:'flex-end'}}>
// //                    <FontAwesome style={{marginRight:10}} name="rupee" color={'#444'} size={17} /> */}
// //                   {/* <Text style={styles.desText}>Completed</Text> */}
// //                   {/* </View> */}
// //                   {/* </View> */}
// //                 </View>

// //                 <View style={{padding: 10}}>
// //                   <Text style={{fontSize: 16, color: 'green'}}>
// //                     Herbal / Feed Suppliments
// //                   </Text>
// //                 </View>
// //                 <View style={styles.casedetail}>
// //                   <View style={styles.orderCard}>
// //                     <Text style={styles.numberText}>{values.herbalOrders}</Text>
// //                     <View
// //                       style={{
// //                         display: 'flex',
// //                         flexDirection: 'row',
// //                         justifyContent: 'flex-end',
// //                         alignItems: 'flex-end',
// //                       }}>
// //                       <Feather
// //                         style={{marginRight: 10}}
// //                         name="package"
// //                         color={'#444'}
// //                         size={22}
// //                       />
// //                       <Text style={styles.desText}>orders</Text>
// //                     </View>
// //                   </View>
// //                   <View style={styles.orderCard}>
// //                     <Text style={styles.numberText}>
// //                       {values.herbalRevenue}
// //                     </Text>
// //                     {/* <Text style={styles.desText}>Revenue</Text> */}
// //                     <View
// //                       style={{
// //                         display: 'flex',
// //                         flexDirection: 'row',
// //                         justifyContent: 'flex-end',
// //                         alignItems: 'flex-end',
// //                       }}>
// //                       <FontAwesome
// //                         style={{marginRight: 10}}
// //                         name="rupee"
// //                         color={'#444'}
// //                         size={17}
// //                       />
// //                       <Text style={styles.desText}>Revenue</Text>
// //                     </View>
// //                   </View>
// //                 </View>

// //                 <View style={{padding: 10}}>
// //                   <Text style={{fontSize: 16, color: 'green'}}>Feeds</Text>
// //                 </View>
// //                 <View style={styles.casedetail}>
// //                   <View style={styles.orderCard}>
// //                     <Text style={styles.numberText}>{values.feedOrders}</Text>
// //                     <View
// //                       style={{
// //                         display: 'flex',
// //                         flexDirection: 'row',
// //                         justifyContent: 'flex-end',
// //                         alignItems: 'flex-end',
// //                       }}>
// //                       <Feather
// //                         style={{marginRight: 10}}
// //                         name="package"
// //                         color={'#444'}
// //                         size={22}
// //                       />
// //                       <Text style={styles.desText}>orders</Text>
// //                     </View>
// //                   </View>
// //                   <View style={styles.orderCard}>
// //                     <Text style={styles.numberText}>{values.feedRevenue}</Text>
// //                     <View
// //                       style={{
// //                         display: 'flex',
// //                         flexDirection: 'row',
// //                         justifyContent: 'flex-end',
// //                         alignItems: 'flex-end',
// //                       }}>
// //                       <FontAwesome
// //                         style={{marginRight: 10}}
// //                         name="rupee"
// //                         color={'#444'}
// //                         size={17}
// //                       />
// //                       <Text style={styles.desText}>Revenue</Text>
// //                     </View>
// //                   </View>
// //                 </View>

// //                 {/* <View style={styles.casedetail}>
// //                 <View style={{display:"flex",flexDirection:"column",justifyContent:'center',alignItems:'center',width:'50%'}}>
// //                    <Text style={styles.numberText}>97</Text>
// //                    <Text style={styles.desText}>existing user</Text>
// //                 </View>
// //                 <View style={{display:"flex",flexDirection:"column",justifyContent:'center',alignItems:'center',width:'50%'}}>
// //                    <Text style={styles.numberText}>97</Text>
// //                    <Text style={styles.desText}>feed</Text>
// //                 </View>
// //             </View>

//             <View style={styles.casedetail}>
//                 <View style={{display:"flex",flexDirection:"column",justifyContent:'center',alignItems:'center',width:'50%'}}>
//                    <Text style={styles.numberText}>97</Text>
//                    <Text style={styles.desText}>herbal products</Text>
//                 </View>
//                 <View style={{display:"flex",flexDirection:"column",justifyContent:'center',alignItems:'center',width:'50%'}}>
//                    <Text style={styles.numberText}>97</Text>
//                    <Text style={styles.desText}>products</Text>
//                 </View>
//             </View>    
//               </View>
//             </>
//           )}
//           <View
//             style={{
//               display: 'flex',
//               justifyContent: 'center',
//               alignItems: 'center',
//               marginTop: '40%',
//             }}>
//             <Text style={{color: 'grey', fontSize: 15}}>
//               App Version : 1.14.0
//             </Text>
//           </View>
//         </ScrollView>
//       )}
//     </>
//   );
// };

// // function mapStatetoProps(state: any) {
// //   return {
// //     authData: state.auth,
// //   };
// // }

// // export default connect(mapStatetoProps)(DealDashboard);
