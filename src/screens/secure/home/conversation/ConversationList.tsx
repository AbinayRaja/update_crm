import {
  Container,
  Text,
  View,
  List,
  ListItem,
  Left,
  Body,
  Root,
  Item,
  Input,
  Right,
  ActionSheet,
  Badge,
  Button,
} from 'native-base';
import React, { Component, useEffect } from 'react';
import { Modal, Navigation } from 'react-native-navigation';
import {
  FlatList,
  TouchableOpacity,
  ToastAndroid,
  ActivityIndicator,
  Keyboard,
  BackHandler,
  Alert,
  Image,
  Clipboard,
} from 'react-native';
import { size, map, isUndefined, values } from 'lodash';
import { StateType } from './ConversationList.d';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import Ionicons from 'react-native-vector-icons/Ionicons';

import styles from './StyleSheet';
import { Color } from '../../../../styles';
import { connect } from 'react-redux';
import PageLoader from '../../../../components/PageLoader';
import { updateConversationCurrentPage } from '../../../../redux/actions/Conversation/UpdateConversationCurrentPage';
import {
  fetchCaseTypes,
  fetchConversationsData,
  fetchFilterTypes,
} from './Conversations.actions';
import {
  clearConversations,
  clearDateFilters,
  clearFilterType,
  clearSearchValue,
} from '../../../../redux/actions/Conversation/ClearConversations';
import moment from 'moment';
import {
  ACTION_SHEET_DATA,
  CASE_TYPE,
  AVATAR_TYPE,
  MOMENT_LOCALE,
  DEALS,
  MOBILE_APP_BOT,
  WHATSAPP_BOT,
} from '../../../../constants/constant';
import {
  addAssigneeId,
  addFilterType,
  addFromDate,
  addSearchText,
  addToDate,
  addCaseTypes,
  setSelectedCaseType,
} from '../../../../redux/actions/Conversation/FiterData';
import * as layout from '../../../../navigation/layouts';
import { ComponentIds } from '../../../../constants';
import { conversationLastSync } from '../../../../redux/actions/Conversation/ConversationLastSync';
import Icon from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import TextAvatar from 'react-native-text-avatar';
import RNFS from 'react-native-fs';
import XLSX from 'xlsx';
import { PermissionsAndroid } from 'react-native';
import { TrackScreen, TrackEvent } from '../../../../lib/analytics';
import { store } from '../../../../redux/store';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { publicScreens, secureScreens } from '../../../../navigation';
import { onLogout } from '../../setting/Setting.actions';
import { http } from '../../../../lib/http';
import AntDesign from 'react-native-vector-icons/AntDesign';
import RNFetchBlob from 'rn-fetch-blob';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

import { dealLastSync } from '../../../../redux/actions/Deals/Deals';
import { Platform } from 'react-native';
import { color } from '@rneui/base';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';

let timeoutId: any;
class ConversationListPage extends Component<any, StateType> {
  navigationEventListner: any;
  constructor(props: any) {
    super(props);
    TrackScreen('Conversation List');
    this.state = {
      isPageLoading: false,
      isReportDownloading: false,
      searchText: this.props.conversation.searchValue,
      filtertypes: this.props.conversation.filterTypes,
      caseTypes: ['All', ...this.props.conversation.caseTypes],

      auth: this.props.authData.data,
      toDatePickerVisible: false,
      fromDatePickerVisible: false,
      dateFilterVisible: false,
      fromDate: '',
      toDate: '',
      minimDate: new Date(),
      filterFromDate: '',
      isSub: [],
      closeRemainder: [],
      backclickcount: 0,
      cro: [],
      salespersonname: '',
      currentSalesPerson: 0,
      isDeal: false,
      FSO: [],
      showCaseTypeModal: false,
      caseType: '',
      // caseTypes: [
      //   'Regular',
      //   'Direct Call',
      //   'WhatsApp Bot',
      //   'Mobile App Bot',
      //   'Farm visit',
      // ],
    };
    // this.getCro.call(this);
    // this.getFso.call(this);
    // const conversation = store.getState().conversation;

    Navigation.events().bindComponent(this);

    Promise.all([Icon.getImageSource('sync', 22, 'white')]).then(values => {
      const adminAccess = [
        {
          id: 'refreshButton',
          icon: values[0],
        },
      ];
      const professorAccess = [
        {
          id: 'refreshButton',
          icon: values[0],
        },
      ];
      const visibleButtons =
        this.props.authData.data.role === 'Admin'
          ? adminAccess
          : professorAccess;
      Navigation.mergeOptions(this.props.componentId, {
        topBar: {
          rightButtons: visibleButtons,
        },
      });
    });

    Promise.all([AntDesign.getImageSource('download', 23, 'white')]).then(
      values => {
        const adminAccess = [
          {
            id: 'CasesListReport',
            icon: values[0],
          },
        ];
        Navigation.mergeOptions(this.props.componentId, {
          topBar: {
            leftButtons: adminAccess,
          },
        });
      },
    );

    Navigation.events().registerNavigationButtonPressedListener(
      ({ buttonId }) => {
        if (buttonId === 'CasesListReport') {
          TrackEvent('CasesListReport', {});
          this.generatecsv();
        }
      },
    );

    moment.updateLocale('en', { relativeTime: MOMENT_LOCALE });

    Navigation.events().registerComponentDidAppearListener(
      ({ componentId: compId }) => {
        // const convData = store.getState().conversation.data;
        if (props.componentId === compId) {
          if (size(this.props.conversation.data) === 0) {
            this.setState({ isPageLoading: true });
          }
          // if (this.state.filtertypes.length === 3) {
          this.addfiltertypes();

          // }

          // if (this.state.caseTypes.length === 3) {
          //   this.addCaseTypes();
          // }
          if (this.state.caseTypes.length <= 1) {
            this.addCaseTypes();
          }

          this.fetchData();
        }
      },
    );

    if (this.props.conversation.fromDate && this.props.conversation.toDate) {
      setTimeout(this.openDatePicker, 500);
    }
  }

  // Navigation.events().registerNavigationButtonPressedListener(
  //   this.buttonPressed
  // );

  // buttonPressed= ({buttonId}) => {
  //     if (buttonId === 'refreshButton') {
  //       TrackEvent('refresh_conversation', {});
  //       this.syncConversation();
  //     }   else if (buttonId === 'logout') {
  //       TrackEvent('logout', {});
  //       Alert.alert(`Logout`, `Are you sure you want to logout?`, [
  //         {
  //           text: `No`,
  //           style: 'cancel',
  //         },
  //         {text: `Yes`, onPress: () => this.logout()},
  //       ]);
  //     }
  //   }

  fetchpaydata = () => {
    this.props.conversation.data?.map((item: any) => {
      if (!this.state.isSub.includes(item.user_id)) {
        http
          .get(`/v1/users/${item.user_id}/check_whether_paid`)
          .then((response: any) => {
            if (
              response.message.includes('Subscription ends') &&
              !this.state.isSub.includes(item.user_id)
            ) {
              this.setState({
                isSub: [...this.state.isSub, item.user_id],
              });
            }
          })
          .catch((error: any) => { });
      }

      if (
        item.message_type === 'Bot Followup' ||
        item.message_type === 'BotUnderInvestigation' ||
        item.message_type === 'DT Followup' ||
        item.message_type === 'DTUnderInvestigation' ||
        item.message_type === 'Feedback Requested'
      ) {
        http
          .get(`v1/scheduled_jobs/${item.id}`)
          .then((response: any) => {
            if (
              response.count !== '0' &&
              !this.state.closeRemainder.some(e => {
                return e.id === item.id;
              })
            ) {
              this.setState({
                closeRemainder: [
                  ...this.state.closeRemainder,
                  { id: item.id, count: response.count },
                ],
              });
            }
          })
          .catch((error: any) => { });
      }
    });
  };

  public mergeFunction = (item: any) => {
    const chatLayout: any = layout.UserDetail;
    chatLayout.component.options.topBar.subtitle.text = item?.mobile_no;
    chatLayout.component.options.topBar.title.text = item.name;
    chatLayout.component.passProps.UserDetail = item;
    Navigation.push(ComponentIds.Users, chatLayout);
  };

  hasLoggedOut = false;

  buttonPressed = ({ buttonId }) => {
    if (this.hasLoggedOut) {
      return;
    }

    if (buttonId === 'refreshButton') {
      TrackEvent('refresh_conversation', {});
      this.syncConversation();
    } else if (buttonId === 'logout') {
      TrackEvent('logout', {});

      Alert.alert('Logout', 'Are you sure you want to logout?', [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: () => {
            if (!this.hasLoggedOut) {
              this.hasLoggedOut = true;
              this.logout();
            }
          },
        },
      ]);
    }
  };

  componentDidMount() {
    this.navigationEventListner =
      Navigation.events().registerNavigationButtonPressedListener(
        this.buttonPressed,
      );
    this.fetchCroAndFso();
  }

  componentWillUnmount(): void {
    if (this.navigationEventListner) {
      this.navigationEventListner.remove();
    }
    // this.props.dispatch(clearDateFilters());
    // this.setState({
    //   fromDate: '',
    //   toDate: '',
    //   dateFilterVisible: false,
    //   minimDate: new Date(),
    //   currentSalesPerson: 0,
    //   salespersonname: '',
    //   cro: '',
    // });
  }
  public mergeFunctionUsers = () => {
    Navigation.mergeOptions('onlineResourceListComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('professorListComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('conversationComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('rtuListComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('feedbackListComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('settingComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('chatComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('rtuDetailComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('onlineResourceDetailComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('feedbackDetailComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
    Navigation.mergeOptions('professorListComponent', {
      bottomTabs: {
        currentTabId: 'usersComponent',
      },
    });
  };

  backAction = () => {
    setTimeout(() => {
      this.setState({
        backclickcount: 0,
      });
    }, 2000);

    if (this.state.backclickcount == 0) {
      this.setState({
        backclickcount: this.state.backclickcount + 1,
      });
      ToastAndroid.show('press one more time to exit', ToastAndroid.SHORT);
    } else if (this.state.backclickcount === 1) {
      BackHandler.exitApp();
    }

    return true;
  };

  componentDidAppear() {
    BackHandler.addEventListener('hardwareBackPress', this.backAction);
    // this.props.dispatch(clearDateFilters());
    // this.setState({
    //   fromDate: '',
    //   toDate: '',
    //   dateFilterVisible: false,
    //   minimDate: new Date(),
    //   currentSalesPerson: 0,
    //   salespersonname: '',
    //   // cro: '',
    // });
  }

  componentDidDisappear() {
    BackHandler.removeEventListener('hardwareBackPress', this.backAction);
    // this.props.dispatch(clearDateFilters());
    // this.setState({
    //   fromDate: '',
    //   toDate: '',
    //   dateFilterVisible: false,
    //   minimDate: new Date(),
    //   currentSalesPerson: 0,
    //   salespersonname: '',
    //   // cro: '',
    // });
    // if (this.state.cro.length === 0) {
    //   this.getCro();
    // }
  }

  openDatePicker = () => {
    const fDate = moment(this.props.conversation.fromDate).format('DD-MM-YYYY');
    const tDate = moment(this.props.conversation.toDate).format('DD-MM-YYYY');
    this.setState({
      dateFilterVisible: true,
      fromDate: fDate,
      toDate: tDate,
    });
  };

  public gotoUserlist = (item: any) => {
    this.mergeFunction(item);
  };

  public gotoProfessorList = (id: number) => {
    TrackEvent('assign_professor', {
      conversation_id: id,
    });
    const professorLayout: any = layout.ProfessorList;
    const layoutProps: any = {
      passProps: {
        conversationId: id,
        page: 'Conversation',
        role: this.props.authData.data.role,
      },
    };
    Object.assign(professorLayout.component, layoutProps);
    // const listener = Navigation.events().registerComponentDidAppearListener(
    //   ({componentId: compId}) => {
    //     if (compId === professorLayout.component.id) {
    //       this.syncConversation();
    //       listener.remove();
    //     }
    //   },
    // );
    Navigation.push(ComponentIds.Conversation, professorLayout);
  };
  public gotoChatDetail = (item: any) => {
    if (!item || !item.id || !item.mobile_no) {
      ToastAndroid.show('Invalid case data', ToastAndroid.SHORT);
      return;
    }
    if (!layout.ChatDetail || !layout.ChatDetail.component) {
      ToastAndroid.show('ChatDetail layout not found', ToastAndroid.SHORT);
      return;
    }
    try {
      const chatLayout: any = layout.ChatDetail;
      chatLayout.component.options.topBar.title.text = item.mobile_no;
      chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;
      chatLayout.component.passProps.ChatDetail = item;
      chatLayout.component.passProps.gotoUser = this.gotoUser;
      Navigation.push(this.props.componentId, chatLayout);
    } catch (err) {
      ToastAndroid.show('Failed to open chat', ToastAndroid.SHORT);
      console.error(err);
    }
  };

  // public gotoaddcase = () => {
  //   const addCaseLayout: any = layout.Addcase;
  //   addCaseLayout.component.passProps.Addcase = {
  //     isDeal: false,
  //   };
  //   addCaseLayout.component.options.topBar.title.text = 'Add Case';

  //   Navigation.push(this.props.componentId, addCaseLayout);
  // };
  public gotoaddcase = () => {
    const addCaseLayout: any = layout.Addcase;

    addCaseLayout.component.passProps.Addcase = {
      isDeal: false,
      webAdminRole: this.props.authData.data.web_admin_role,
    };

    addCaseLayout.component.options.topBar.title.text = 'Add Case';

    Navigation.push(this.props.componentId, addCaseLayout);
  };

  public gotoEditPage = (props: any) => {
    const addCaseLayout: any = layout.EditPage;

    addCaseLayout.component.passProps.EditPage = {
      isDeal: false,
      webAdminRole: this.props.authData.data.web_admin_role,
      userDetails: props,
    };

    addCaseLayout.component.options.topBar.title.text = `Edit Case: ${props.id}`;

    Navigation.push(this.props.componentId, addCaseLayout);
  };

  public gotoViewPage = (props: any) => {
    const addCaseLayout: any = layout.ViewPage;

    addCaseLayout.component.passProps.ViewPage = {
      isDeal: false,
      webAdminRole: this.props.authData.data.web_admin_role,
      userDetails: props,
    };

    // addCaseLayout.component.options.topBar.title.text = `View Case: ${props.id}`;
    // addCaseLayout.component.options.topBar.subtitle.text = `Last synced on ${props.created_at}`;
    addCaseLayout.component.options = {
      topBar: {
        title: {
          text: `View Case: ${props.id}`,
          fontSize: 17,
          color: 'white',
          alignment: 'center',
        },
        subtitle: {
          text: `Created At ${moment(props.created_at).format(
            'DD-MM-YYYY,h:mm',
          )}`,
          fontSize: 11,
          color: 'white',
          alignment: 'center',
        },
        background: {
          color: 'green',
        },
      },
    };

    Navigation.push(this.props.componentId, addCaseLayout);
  };

  public gotoDealEdit = (data: any) => {
    data.isDealEdit = true;
    const addCaseLayout: any = layout.AddDeal;
    addCaseLayout.component.passProps.Editcase = { ...data };
    Navigation.push(this.props.componentId, addCaseLayout);
  };
  public getHai = () => { };

  public gotoUser = (mobile_no: string) => {
    const chatLayout: any = layout.UserDetail;
    chatLayout.component.options.topBar.subtitle.text = mobile_no;
    http
      .get(`/v1/users/mobile/${mobile_no}`)
      .then(async (response: any) => {
        chatLayout.component.options.topBar.title = {
          text: `   ${response.name}`,
        };
        chatLayout.component.passProps.UserDetail = response;
        Navigation.push(this.props.componentId, chatLayout);
      })
      .catch((err: any) => {
        ToastAndroid.show('Failed to fetch user details', ToastAndroid.SHORT);
      });
  };

  getUserNameById = (id: number, role: string) => {
    if (role === 'CRM') {
      const croUser = this.state?.cro.find((c: any) => c?.id === id);

      return croUser ? croUser.name : '';
    } else if (role === 'SM') {
      const fsoUser = this.state?.FSO.find((f: any) => f?.id === id);
      return fsoUser ? fsoUser.name : '';
    }
    return '';
  };

  public loadItem: any = (data: any) => {
    const isCaseClosed =
      data.item.message_type === 'BT Completed' ||
        data.item.message_type === 'DT Completed' ||
        data.item.message_type === 'Consultation Completed' ||
        data.item.message_type === 'NewFarm Completed' ||
        data.item.message_type === 'Case Closed'
        ? true
        : false;

    if (data.item.message_type !== 'Requested') {
      const avatar = AVATAR_TYPE[data.item.message_type];
      const mobileNumber =
        data.item.message_type === 'Deals'
          ? data.item.user?.mobile_no
          : data.item.mobile_no;
      return (
        <View style={styles.listItemStyle}>
          <List style={{ marginRight: 14 }}>
            <ListItem
              avatar={true}
              onPress={() => {
                if (data?.item?.message_type === DEALS) {
                  this.gotoDealEdit(data.item);
                } else if (
                  data?.item?.case_type === MOBILE_APP_BOT ||
                  data?.item?.case_type === WHATSAPP_BOT

                ) {
                  this.gotoChatDetail(data.item);
                } else {
                  this.gotoViewPage(data.item);
                }
              }}>
              <Left style={{ alignSelf: 'center' }}>
                <TextAvatar
                  backgroundColor={
                    avatar?.color === undefined
                      ? Color.type_requested
                      : avatar.color
                  }
                  size={60}
                  type={'circle'}>
                  {avatar?.text === undefined ? 'DV' : avatar.text}
                </TextAvatar>
              </Left>
              <Body>
                <Text numberOfLines={1}>
                  {data.item.message_type === 'Deals' ? 'Deal:' : 'Case:'}
                  {CASE_TYPE[data.item.message_type]
                    ? `${CASE_TYPE[data.item.message_type]}_`
                    : ''}
                  {data.item.id}
                </Text>
                <View style={{ display: 'flex', flexDirection: 'row' }}>
                  <TouchableOpacity
                    onPress={() => {
                      if (mobileNumber) {
                        this.gotoUser(mobileNumber);
                      }
                    }}
                    onLongPress={() => {
                      if (mobileNumber) {
                        Clipboard.setString(String(mobileNumber).trim());
                        ToastAndroid.show('Copied!', ToastAndroid.SHORT);
                      } else {
                        ToastAndroid.show(
                          'No number found!',
                          ToastAndroid.SHORT,
                        );
                      }
                    }}
                    activeOpacity={0.7}>
                    <Text
                      numberOfLines={1}
                      style={[
                        styles.itemSecondaryText,
                        { color: 'blue', textDecorationLine: 'underline' },
                      ]}>
                      {mobileNumber || '--'}
                    </Text>
                  </TouchableOpacity>
                  {this.state.closeRemainder.map((item, i) => {
                    if (item.id === data.item.id) {
                      return (
                        <View
                          key={i}
                          style={{ display: 'flex', flexDirection: 'row' }}>
                          <Icon name="bells" size={23} color="black" />
                          <Badge style={styles.remainderbadge}>
                            <Text
                              style={
                                item.count < 10
                                  ? styles.remaindertext
                                  : styles.remaindertextdouble
                              }>
                              {item.count}
                            </Text>
                          </Badge>
                        </View>
                      );
                    }
                  })}
                </View>

                <Text
                  note={true}
                  numberOfLines={1}
                  style={styles.itemSecondaryText}>
                  {data.item.message_type}
                </Text>
                {(this.props.authData.data.web_admin_role === 'CRM' ||
                  this.props.authData.data.web_admin_role === 'SM') && (
                    <View style={styles.assignContainer}>
                      <MaterialIcons
                        name="assignment-ind"
                        color="grey"
                        size={13}
                      />
                      <Text
                        note={true}
                        numberOfLines={1}
                      // style={styles.itemSecondaryText}
                      >
                        {this.getUserNameById(
                          data?.item?.assignee_id,
                          this.props?.authData?.data?.web_admin_role,
                        )}
                      </Text>
                    </View>
                  )}

                {/* {this.props.authData.data.role === 'Admin' &&
                  data.item.assigned_to === null &&
                  !isCaseClosed &&
                  data.item.message_type !== 'Deals' && (
                    <Button
                      onPress={this.gotoProfessorList.bind(this, data.item.id)}
                      style={styles.assignButton}>
                      <Text style={{fontSize: 9}}>Assign To</Text>
                    </Button>
                  )}
                {this.props.authData.data.role === 'Admin' &&
                  data.item.assigned_to !== null &&
                  data.item.message_type !== 'Deals' && (
                    <View style={styles.assignContainer}>
                      <MaterialIcons
                        name="assignment-ind"
                        color="grey"
                        size={13}
                      />
                      <Text
                        note={true}
                        numberOfLines={1}
                        style={styles.asssignText}>
                        {data.item.assigned_to}
                      </Text>
                    </View>
                  )} */}
                {(this.props.authData.data.web_admin_role === 'CRO' ||
                  this.props.authData.data.web_admin_role === 'CRM') &&
                  !isCaseClosed &&
                  data.item.message_type !== 'Deals' && (
                    <Button
                      onPress={this.gotoProfessorList.bind(this, data.item.id)}
                      style={styles.assignButton}>
                      <Text style={{ fontSize: 9 }}>Reassign To</Text>
                    </Button>
                  )}
              </Body>

              <Right>
                <View style={{ flexDirection: 'column' }}>
                  <Text style={styles.timeStyle}>
                    {moment(data.item.updated_at).fromNow()}
                  </Text>
                  {/* <View style={{alignSelf: 'flex-end'}}>
                    {data.item.unread_message_count !== 0 && (
                      <Badge style={styles.badgeStyle}>
                        <Text>
                          {data?.item?.unread_message_count < 100
                            ? data?.item?.unread_message_count
                            : '99+'}
                        </Text>
                      </Badge>
                    )}
                    {this.state.isSub.includes(data.item.user_id) ? (
                      <Badge style={styles.paidStyle}>
                        <Text>₹</Text>
                      </Badge>
                    ) : null}
                  </View> */}
                </View>
                {/* {[
                  'Dairy Farm Visit',
                  'DT Followup',
                  'Direct Treatment',
                  'Consultation',
                ].includes(data.item.message_type) && (
                  <View
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'flex-end',
                      alignItems: 'flex-end',
                    }}>
                    <MaterialCommunityIcons
                      name="file-document-edit-outline"
                      color="green"
                      size={30}
                      onPress={() => this.gotoEditPage(data.item)}
                    />
                  </View>
                )} */}
                {data?.item?.language.length > 0 && (
                  <View
                    style={{
                      flexDirection: 'row',
                      // alignItems: 'center',
                      // alignSelf: 'flex-end',
                      // marginRight: 5,
                      padding: 2,
                    }}>
                    <View>
                      <Image
                        source={require('../../../../assets/translate.png')}
                        style={{
                          width: 20,
                          height: 20,
                          tintColor: 'green',
                          marginRight: 5,
                        }}
                      />
                    </View>
                    <Text style={{ color: 'green', fontSize: 13 }}>
                      {data?.item?.language}
                    </Text>
                  </View>
                )}
                {data?.item?.case_type ? (
                  <View style={styles.tagBox}>
                    <Text style={styles.tagText}>{data?.item?.case_type}</Text>

                    {/* <Text style={styles.tagText}>Farm Visit</Text> */}
                  </View>
                ) : null}
              </Right>
            </ListItem>
          </List>
        </View >
      );
    }
  };

  public itemId = (data: any) => {
    return data.id.toString();
  };

  public loadMore = () => {
    const isLastPage = this.props.conversation.pagination.isLastPage;
    const currentPage = this.props.conversation.pagination.currentPage;
    if (!isLastPage) {
      this.props.dispatch(updateConversationCurrentPage(currentPage + 1));
      this.fetchData();
    }
  };

  // public loadmoredeals = () => {
  //   const isLastPage = this.props.conversation.pagination.isLastPage;
  //   const currentPage = this.props.conversation.pagination.currentPage;
  //   if (!isLastPage) {
  //     this.props.dispatch(updateDealCurrentPage(currentPage + 1));
  //     this.fetchDeals();
  //   }
  // }

  public addfiltertypes = () => {
    this.props.dispatch(fetchFilterTypes()).then((res: any) => {
      const combined = [...this.state.filtertypes, ...res.conversations];
      this.setState({
        filtertypes: [...new Set(combined)],
      });
    });
  };
  public addCaseTypes = () => {
    this.props.dispatch(fetchCaseTypes()).then((res: any) => {
      this.setState({
        caseTypes: ['All', ...(res.conversations || [])],
      });
    });
  };
  public fetchData = () => {
    if (this.state.currentSalesPerson !== 0) {
      this.props.dispatch(addAssigneeId(this.state.currentSalesPerson));
    }

    this.props
      .dispatch(fetchConversationsData())
      .then((response: any) => {
        this.setState({ isPageLoading: false });
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(conversationLastSync(dateTime));
      })
      .catch((error: string) => {
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(conversationLastSync(dateTime));
        // ToastAndroid.show(error, ToastAndroid.BOTTOM); 
        this.setState({ isPageLoading: false });
      });
  };

  // handleActionSheet = (filterType: string) => {
  //   TrackEvent('conversation_filter_clicked', {});

  //   const { web_admin_role } = this.props.authData.data;
  //   let filteredTypes;

  //   // if (
  //   //   web_admin_role === 'SM' ||
  //   //   web_admin_role === 'FSO' ||
  //   //   web_admin_role === 'Admin'
  //   // ) {
  //   //   filteredTypes = (this.state.filtertypes || ACTION_SHEET_DATA).filter(
  //   //     type =>
  //   //       type === 'Prospect Followup' ||

  //   //       type === 'Dairy Farm Visit' ||
  //   //       type === 'General Enquiry' ||
  //   //       type === 'New User' ||
  //   //       type === 'Existing User' ||
  //   //       type === 'All',
  //   //   );
  //   // } else {
  //   filteredTypes = this.state.filtertypes || ACTION_SHEET_DATA;
  //   // }

  //   const ACTION_TYPES = [];
  //   map(
  //     filteredTypes.length > 0 ? filteredTypes : ACTION_SHEET_DATA,
  //     (type, i) => {
  //       if (type === 'All') {
  //         ACTION_TYPES.push({
  //           text: type,
  //           icon:
  //             this.props.conversation.filterType === '' &&
  //               this.props.conversation.searchValue === ''
  //               ? 'ios-radio-button-on'
  //               : 'ios-radio-button-off',
  //           iconColor: Color.primary,
  //         });
  //       } else {
  //         ACTION_TYPES.push({
  //           text: type,
  //           icon:
  //             this.props.conversation.filterType === type
  //               ? 'ios-radio-button-on'
  //               : 'ios-radio-button-off',
  //           iconColor: Color.primary,
  //         });
  //       }
  //     },
  //   );

  //   ActionSheet.show(
  //     {
  //       options: ACTION_TYPES,
  //       title: 'Filter',
  //     },
  //     buttonValue => {
  //       const typeName =
  //         filteredTypes.length > 1
  //           ? filteredTypes[buttonValue]
  //           : ACTION_SHEET_DATA[buttonValue];
  //       if (typeName === 'All') {
  //         this.setState({ isDeal: false });
  //         this.filterAll();
  //       } else {
  //         this.setState({ isDeal: false });
  //         this.filterType(typeName);
  //       }
  //     },
  //   );
  // };

  handleActionSheet = (type: string) => {
    TrackEvent('conversation_filter_clicked', {});

    let data = [];

    if (type === 'caseType') {
      data = this.state.caseTypes;
    } else {
      // default (message_type)
      data = this.state.filtertypes || ACTION_SHEET_DATA;
    }

    const ACTION_TYPES: any = [];

    data.forEach((item: string) => {
      ACTION_TYPES.push({
        text: item,
        icon: (
          type === 'caseType'
            ? this.props.conversation.selectedCaseType === item
            : this.props.conversation.filterType === item
        )
          ? 'radio-button-on'
          : 'radio-button-off',
        iconColor: Color.primary,
      });
    });

    ActionSheet.show(
      {
        options: ACTION_TYPES,
        title: type === 'caseType' ? 'Case Type Filter' : 'Filter',
      },
      buttonIndex => {
        const selected = data[buttonIndex];

        if (type === 'caseType') {
          this.filterType(selected, 'caseType');
        } else {
          this.filterType(selected, 'messageType');
        }
      },
    );
  };

  filterAll = () => {
    this.setState({ salespersonname: '' });
    this.setState({ currentSalesPerson: 0 });
    this.props.dispatch(clearFilterType());
    this.setState({ isPageLoading: true });
    this.props.dispatch(clearConversations());
    this.fetchData();
    // this.syncConversation();
  };

  // var isSM = this.props.authData.data.role === 'SM';

  filterType = (type: string, filterKey?: string) => {
    if (!isUndefined(type)) {
      this.setState({ isPageLoading: true });
      this.props.dispatch(clearConversations());
      if (filterKey === 'caseType') {
        this.props.dispatch(setSelectedCaseType(type));
      } else {
        this.props.dispatch(addFilterType(type));
      }
      this.state.currentSalesPerson !== 0
        ? this.props.dispatch(addAssigneeId(this.state.currentSalesPerson))
        : null;
      this.fetchData();
    }
  };

  setSearchText = (text: string) => {
    if (text !== null) {
      this.setState({ searchText: text });
      if (text?.length >= 2) {
        this.setState({ isPageLoading: true });
        this.props.dispatch(clearFilterType());
        if (timeoutId) {
          clearTimeout(timeoutId);
        }
        timeoutId = setTimeout(this.doSearch, 500);
      }
      if (text?.length === 0) {
        this.clearFilter();
      }
    }
  };

  doSearch = async () => {
    const text = this.state.searchText;
    await this.props.dispatch(clearConversations());
    await this.props.dispatch(addSearchText(text));
    await this.fetchData();
  };

  clearFilter = () => {
    Keyboard.dismiss();
    this.setState({ isPageLoading: true });
    this.setState({ searchText: '' });
    this.props.dispatch(clearConversations());
    this.props.dispatch(clearSearchValue());
    this.fetchData();
  };
  syncConversation = () => {
    this.setState({ isPageLoading: true });
    this.props.dispatch(clearConversations());

    const assigneeId =
      this.state.currentSalesPerson || this.props.conversation.assigneeId || 0;

    if (assigneeId !== 0) {
      this.props.dispatch(addAssigneeId(assigneeId));
    }

    this.fetchData();
  };

  updateLastSync = (lastSync: any) => {
    const { authData, conversation, componentId } = this.props;
    const titleText =
      authData.data.web_admin_role === 'SM' ||
        authData.data.web_admin_role === 'FSO'
        ? `Total Visits: ${conversation.pagination.totalCount}`
        : `Total Cases: ${conversation.pagination.totalCount}`;

    Navigation.mergeOptions(componentId, {
      topBar: {
        title: {
          text: titleText,
        },
        subtitle: {
          text: `Last synced on ${lastSync}`,
          fontSize: 10,
        },
      },
    });
  };

  // {this.props.authData.data.web_admin_role === 'SM' ? (

  // {conversation.data.filter(e => e.message_type === 'General Enquiry').length

  hasAndroidPermission = async () => {
    if (Number(Platform.Version) >= 33) {
      return true;
    }

    const permission = PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;
    const hasPermission = await PermissionsAndroid.check(permission);
    if (hasPermission) {
      return true;
    }

    const status = await PermissionsAndroid.request(permission);
    return status === 'granted';
  };

  //   generatecsv = async () => {
  //     // const {conversation} = this.props;

  //     if (
  //       this.props.conversation.fromDate.length !== 0 &&
  //       this.props.conversation.toDate.length !== 0
  //     ) {
  //       var params: any;
  //       params = {
  //         from: this.props.conversation.fromDate,
  //         to: this.props.conversation.toDate,
  //         assignee_id: this.state.currentSalesPerson,

  //       };
  //       if (this.props.conversation.filterType !== '') {
  //         params.userType = this.props.conversation.filterType;
  //       }
  //       if (this.state.searchText && this.state.searchText.length >= 2) {
  //     params.mobile_no = this.state.searchText;
  //   }

  //       const data = await http
  //         .get('/v1/conversations/report', {params})
  //         .then(res => {
  //           return res?.data;
  //         })
  //         .catch(error => {
  //           ToastAndroid.show(`${error}`, ToastAndroid.SHORT);
  //         });

  //       const csvValues: any = [];

  //       data.map((d: any) => {
  //         let data = d;
  //         if (d.cro_comments !== '') {
  //           data.cro_comments = `"${d.cro_comments}"`;
  //         }
  //         if (d.prescription !== '') {
  //           data.prescription = `"${d.prescription}"`;
  //         }

  //         let val = Object.values(data).join(',');
  //         csvValues.push([val]);
  //       });

  //       var headerString: any = Object.keys(data[0]).join(',');
  //       headerString += '\n';

  //       const rowString = csvValues.map((d: any) => `${d}\r\n`).join('');
  //       const csvString = `${headerString}${rowString}`;
  //       const Fromdate: any = this.props.conversation.fromDate;
  //       const Todate = this.props.conversation.toDate;
  //       const pathToWrite = `${RNFetchBlob.fs.dirs.DownloadDir}/Cases_Report_${Fromdate}_to_${Todate}.csv`;
  //       // const granted = await PermissionsAndroid.request(
  //       //   PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  //       // );
  //       const granted = await this.hasAndroidPermission();

  //       if (granted) {
  //         RNFetchBlob.fs
  //           .writeFile(pathToWrite, csvString, 'utf8')
  //           .then(() => {
  //             ToastAndroid.show(
  //               `File Downloaded ${RNFetchBlob.fs.dirs.DownloadDir}`,
  //               ToastAndroid.SHORT,
  //             );
  //           })
  //           .catch((error: any) =>
  //             ToastAndroid.show(
  //               'Downloaded Failed, please try after sometimes',
  //               ToastAndroid.SHORT,
  //             ),
  //           );
  //       } else {
  //         ToastAndroid.show('Permission not granted', ToastAndroid.BOTTOM);
  //       }
  //     } else {
  //       // ToastAndroid.show('Please Select The Date Range', ToastAndroid.BOTTOM);
  //     }
  //   };
  generatecsv = async () => {
    const { conversation, authData } = this.props;
    const { searchText, currentSalesPerson } = this.state;

    if (
      conversation.fromDate.length === 0 ||
      conversation.toDate.length === 0
    ) {
      ToastAndroid.show('Please select the date range', ToastAndroid.BOTTOM);
      return;
    }

    const params: any = {
      from: conversation.fromDate,
      to: conversation.toDate,
    };

    if (currentSalesPerson !== null) {
      params.assignee_id = currentSalesPerson;
    }

    if (conversation.filterType !== '') {
      params.userType = conversation.filterType;
    }

    if (searchText && searchText.length >= 2) {
      params.mobile_no = '+91' + searchText;
    }

    try {
      const response = await http.get('/v1/conversations/report', { params });

      const data = response?.data;

      if (!data || data.length === 0) {
        ToastAndroid.show(
          'No data available for the selected filters',
          ToastAndroid.BOTTOM,
        );
        return;
      }

      const csvValues: any = [];
      data.forEach((d: any) => {
        let dataRow = { ...d };
        if (d.cro_comments) {
          dataRow.cro_comments = `"${d.cro_comments.replace(/"/g, '""')}"`;
        }
        if (d.prescription) {
          dataRow.prescription = `"${d.prescription.replace(/"/g, '""')}"`;
        }
        csvValues.push(Object.values(dataRow).join(','));
      });

      const headerString = Object.keys(data[0]).join(',') + '\n';
      const rowString = csvValues.join('\n');
      const csvString = headerString + rowString;

      const fromDateFormatted = conversation.fromDate.replace(/-/g, '');
      const toDateFormatted = conversation.toDate.replace(/-/g, '');
      const fileName = searchText
        ? `Cases_Report_${fromDateFormatted}_to_${toDateFormatted}_mobile_${searchText}.csv`
        : `Cases_Report_${fromDateFormatted}_to_${toDateFormatted}.csv`;
      const pathToWrite = `${RNFetchBlob.fs.dirs.DownloadDir}/${fileName}`;

      const granted = await this.hasAndroidPermission();
      if (!granted) {
        ToastAndroid.show(
          'Storage permission not granted',
          ToastAndroid.BOTTOM,
        );
        return;
      }

      await RNFetchBlob.fs.writeFile(pathToWrite, csvString, 'utf8');
      ToastAndroid.show(
        `File downloaded to ${RNFetchBlob.fs.dirs.DownloadDir}/${fileName}`,
        ToastAndroid.LONG,
      );
    } catch (error: any) {
      ToastAndroid.show(
        error.message || 'Download failed, please try again later',
        ToastAndroid.BOTTOM,
      );
    }
  };

  Opensidebar = () => {
    useEffect(() => {
      Navigation.popTo(ComponentIds.Conversation);
    }, []);
  };

  logout = () => {
    this.props
      .dispatch(onLogout())
      .then((msg: string) => {
        ToastAndroid.show(msg, ToastAndroid.BOTTOM);
        Navigation.dismissAllModals();
        publicScreens();
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        publicScreens();
      });
  };

  createExcelReport = (data: any) => {
    if (
      size(data.botTreatment) < 1 &&
      size(data.directTreatment) < 1 &&
      size(data.consultation) < 1 &&
      size(data.newFarm) < 1
    ) {
      this.setState({ isReportDownloading: false });
      ToastAndroid.show(
        'Data is not available to download',
        ToastAndroid.BOTTOM,
      );
    } else {
      const treatmentData = map(data.botTreatment, botData => {
        const bot: any = {
          'Case No': botData.id,
          Date: moment(botData.created_at).format('DD-MM-YYYY'),
          MobileNumber: botData.mobile_no,
          Pincode: botData.pincode,
          Animal: botData.cattle_type,
          AnimalCount: botData.no_of_cattle,
        };
        if (size(botData.solution_detail) > 0) {
          for (let i = 0; i < botData.solution_detail.length; i++) {
            const solutionDetail = botData.solution_detail;
            const solutionName =
              (solutionDetail[i] && solutionDetail[i].name) || '';
            const feebackStatus =
              (solutionDetail[i] && solutionDetail[i].feedback) || '';
            const diagnoseName = `Diagnose${i + 1}`;
            const feedback = `Feedback${i + 1}`;
            bot[diagnoseName] = solutionName;
            bot[feedback] = feebackStatus;
          }
        }
        return bot;
      });

      const DirectTreatmentData = map(
        data.directTreatment,
        directTreatmentData => {
          const directTrmnt: any = {
            'Case No': directTreatmentData.id,
            Date: moment(directTreatmentData.created_at).format('DD-MM-YYYY'),
            MobileNumber: directTreatmentData.mobile_no,
            Pincode: directTreatmentData.pincode,
            Animal: directTreatmentData.cattle_type,
            AnimalCount: directTreatmentData.no_of_cattle,
          };
          if (size(directTreatmentData.solution_detail) > 0) {
            for (
              let i = 0;
              i < directTreatmentData.solution_detail.length;
              i++
            ) {
              const solutionDetail = directTreatmentData.solution_detail;
              const solutionName =
                (solutionDetail[i] && solutionDetail[i].name) || '';
              const feebackStatus =
                (solutionDetail[i] && solutionDetail[i].feedback) || '';
              const diagnoseName = `Diagnose${i + 1}`;
              const feedback = `Feedback${i + 1}`;
              directTrmnt[diagnoseName] = solutionName;
              directTrmnt[feedback] = feebackStatus;
            }
          }
          return directTrmnt;
        },
      );

      const ConsultationData = map(data.consultation, consultationData => {
        return {
          'Case No': consultationData.id,
          Date: moment(consultationData.created_at).format('DD-MM-YYYY'),
          MobileNumber: consultationData.mobile_no,
          Pincode: consultationData.pincode,
          Animal: consultationData.cattle_type,
          Consultation: consultationData.consultation_type,
        };
      });

      const NewFarmData = map(data.newFarm, newFarmData => {
        return {
          'Case No': newFarmData.id,
          Date: moment(newFarmData.created_at).format('DD-MM-YYYY'),
          MobileNumber: newFarmData.mobile_no,
          Pincode: newFarmData.pincode,
          Animal: newFarmData.cattle_type,
          LandDetails: newFarmData.land_details,
          Investment: newFarmData.investment,
        };
      });

      const wb = XLSX.utils.book_new();
      if (size(treatmentData) > 0) {
        const botTreatment = XLSX.utils.json_to_sheet(treatmentData);
        XLSX.utils.book_append_sheet(wb, botTreatment, 'BotTreatment');
      }
      if (size(DirectTreatmentData) > 0) {
        const directTreatment = XLSX.utils.json_to_sheet(DirectTreatmentData);
        XLSX.utils.book_append_sheet(wb, directTreatment, 'DirectTreatment');
      }

      if (size(ConsultationData) > 0) {
        const consultation = XLSX.utils.json_to_sheet(ConsultationData);
        XLSX.utils.book_append_sheet(wb, consultation, 'Consultation');
      }

      if (size(NewFarmData) > 0) {
        const newFarm = XLSX.utils.json_to_sheet(NewFarmData);
        XLSX.utils.book_append_sheet(wb, newFarm, 'NewFarm');
      }
      const wbout = XLSX.write(wb, { type: 'binary', bookType: 'xlsx' });

      const file =
        RNFS.ExternalStorageDirectoryPath +
        '/YourFarm/' +
        `/yourfarm-${moment().format('DD-MM-YYYY')}-${moment().unix()}.xlsx`;
      RNFS.writeFile(file, wbout, 'ascii')
        .then(() => {
          this.setState({ isReportDownloading: false });
          ToastAndroid.show(
            `Report downloaded at ${RNFS.ExternalStorageDirectoryPath}/YourFarm`,
            ToastAndroid.BOTTOM,
          );
        })
        .catch(() => {
          this.setState({ isReportDownloading: false });
          ToastAndroid.show('Report not downloaded', ToastAndroid.BOTTOM);
        });
    }
  };

  public showFromDatePicker = () => {
    this.setState({ fromDatePickerVisible: true });
  };

  public showToDatePicker = () => {
    this.setState({ toDatePickerVisible: true });
  };

  public hideFromDatePicker = () => {
    this.setState({ fromDatePickerVisible: false });
  };

  public hideToDatePicker = () => {
    this.setState({ toDatePickerVisible: false });
  };

  public handleFromDate = async (date: any) => {
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    const toDate = this.props.conversation.toDate;
    this.setState({
      fromDate: dateFormat,
      minimDate: date,
      filterFromDate: filterDate,
    });
    this.hideFromDatePicker();
    this.showToDatePicker();
    // if (toDate !== '') {
    //   this.setState({isPageLoading: true});
    //   await this.props.dispatch(addFromDate(filterDate));
    //   await this.fetchData();
    // }
  };

  public handleToDate = async (date: any) => {
    this.props.dispatch(clearConversations());
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    await this.props.dispatch(addFromDate(this.state.filterFromDate));
    await this.props.dispatch(addToDate(filterDate));
    this.state.currentSalesPerson !== 0
      ? this.props.dispatch(addAssigneeId(this.state.currentSalesPerson))
      : null;
    this.setState({ toDate: dateFormat, isPageLoading: true });
    await this.fetchData();
    this.hideToDatePicker();
  };

  public getCro = async () => {
    const params: any = {
      page: 1,
      perPage: 50,
      // web_admin_role: 'Cro',
    };
    await http
      .get('/v1/team_members', { params })
      .then((response: any) => {
        this.setState({
          cro: [
            {
              id: 0,
              role: 'Professor',
              name: 'All',
              web_admin_role: 'cro',
            },
            ...this.state.cro,
            ...response?.data,
          ],
        });
      })
      .catch((error: any) => { });
  };

  public getFso = async () => {
    const params: any = {
      page: 1,
      perPage: 50,
      // web_admin_role: 'FSO',
    };
    await http
      .get('/v1/team_members', { params })
      .then((response: any) => {
        this.setState({
          FSO: [
            {
              id: 0,
              role: 'Professor',
              name: 'All',
              web_admin_role: 'FSO',
            },
            // ...this.state.cro,
            ...response?.data,
          ],
        });
      })
      .catch((error: any) => {
        ToastAndroid.show(error, ToastAndroid.SHORT);
      });
  };

  async fetchCroAndFso() {
    const { web_admin_role, role } = this.props.authData.data;
    const isAdmin = role === 'Admin';

    if (web_admin_role !== 'SM' && isAdmin) {
      await this.getCro();
    }

    if (web_admin_role === 'SM' && isAdmin) {
      await this.getFso();
    }
  }

  selectedCro_Id = (id: number) => {
    this.setState({ currentSalesPerson: id, isPageLoading: true }, () => {
      this.props.dispatch(clearConversations());
      this.props.dispatch(addAssigneeId(id));
      this.fetchData();
    });
  };

  showDateFilter = () => {
    this.setState({
      dateFilterVisible: !this.state.dateFilterVisible,
      fromDate: '',
      toDate: '',
      minimDate: new Date(),
      // currentSalesPerson: 0,
      // salespersonname: '',
    });
    if (this.props.conversation.fromDate || this.props.conversation.toDate) {
      this.props.dispatch(clearDateFilters());
      this.setState({ isPageLoading: true });
      this.fetchData();
    }
  };

  public render() {
    const { conversation } = this.props;


    // useEffect(()=>{
    //   MessageType
    // },[])
    const { isDeal } = this.state;
    var isAdmin = this.props.authData.data.role === 'Admin';
    if (this.state.isDeal) {
      // const deals:any = this.fetchDeals()
      // conversation.data =
      // conversation.pagination =
    }
    const {
      isPageLoading,
      isReportDownloading,
      searchText,
      toDatePickerVisible,
      fromDatePickerVisible,
      dateFilterVisible,
      fromDate,
      toDate,
      minimDate,
    } = this.state;

    return (
      <Root>
        {conversation.lastSync !== '' &&
          this.updateLastSync(conversation.lastSync)}

        <View style={styles.searchViewStyle}>
          {/* Search Input - takes remaining space but leaves room for icons */}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Item regular={true} style={styles.itemStyle}>
              <Input
                placeholder="Enter Mobile / Case No"
                value={searchText}
                onChangeText={this.setSearchText.bind(this.props)}
                keyboardType={'number-pad'}
              />
              {searchText !== '' ? (
                <MaterialCommunityIcon
                  name="close"
                  size={28}
                  color={Color.primary}
                  style={{ marginRight: 8 }}
                  onPress={this.clearFilter.bind(this.props)}
                />
              ) : (
                <MaterialIcons
                  name="search"
                  size={28}
                  color={Color.primary}
                  style={{ marginRight: 8 }}
                />
              )}
            </Item>
          </View>

          {/* Filter Icon with label */}
          <TouchableOpacity
            onPress={() => this.handleActionSheet('caseType')}
            style={[styles.iconWrapper]}>
            <Ionicons name="filter" color="green" size={28} />
            <Text style={styles.iconLabel}>CaseTypes</Text>
          </TouchableOpacity>

          {/* Date Range Icon with label */}
          <TouchableOpacity
            onPress={this.showDateFilter}
            style={([styles.iconWrapper, { marginBottom: 10 }])}>
            <MaterialIcons
              name="date-range"
              size={32}
              color={dateFilterVisible ? Color.iconColor : Color.badgeColor}
            />
          </TouchableOpacity>
        </View>

        {this.props.authData.data.web_admin_role === 'SM' && isAdmin && (
          <View
            style={{
              flexDirection: 'column',
              width: '101%',
              // height: '10%',
              alignItems: 'center',
              paddingLeft: 15,
              paddingRight: 20,
              paddingTop: 5,
            }}>
            <SelectDropdown
              data={this.state.FSO}
              onSelect={(selectedItem: any, index: any) => {
                this.setState({ salespersonname: selectedItem.name });
                this.setState({ currentSalesPerson: selectedItem.id });
                this.selectedCro_Id(selectedItem.id);
              }}
              defaultButtonText={'Select FSO'}
              buttonTextAfterSelection={(selectedItem: any, index: any) => {
                return selectedItem.name;
              }}
              rowTextForSelection={(item: any, index: any) => {
                return item.name;
              }}
              buttonStyle={{
                width: '101%',
                height: 50,
                backgroundColor: '#FFF',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: 'lightgreen',
              }}
              buttonTextStyle={{ color: '#444', textAlign: 'left' }}
              renderDropdownIcon={(isOpened: any) => {
                return (
                  <FontAwesome
                    name={isOpened ? 'chevron-up' : 'chevron-down'}
                    color={'#444'}
                    size={18}
                  />
                );
              }}
              dropdownIconPosition={'right'}
              renderCustomizedButtonChild={(selectedItem: any, index: any) => {
                return (
                  <View>
                    <Text
                      style={{
                        color: 'black',
                        paddingLeft: 7,
                        fontSize: 16,
                      }}>
                      {this.state.salespersonname !== ''
                        ? this.state.salespersonname
                        : 'Select FSO'}
                    </Text>
                  </View>
                );
              }}
              dropdownStyle={{ backgroundColor: '#EFEFEF' }}
              rowStyle={{
                backgroundColor: '#EFEFEF',
                borderBottomColor: '#C5C5C5',
              }}
              rowTextStyle={{ color: '#444', textAlign: 'left' }}
              renderCustomizedRowChild={(item: any, index: any) => {
                return (
                  <View>
                    <Text>{item.name}</Text>
                  </View>
                );
              }}
            />
          </View>
        )}

        {this.props.authData.data.web_admin_role !== 'SM' && isAdmin && (
          <View
            style={{
              flexDirection: 'column',
              width: '100%',
              height: '10%',
              alignItems: 'center',
              paddingLeft: 15,
              paddingRight: 20,
              paddingTop: 5,
            }}>
            <SelectDropdown
              data={this.state.cro}
              // onSelect={this.handleSelectCro}
              onSelect={(selectedItem: any, index: any) => {
                this.setState({ salespersonname: selectedItem.name });
                this.setState({ currentSalesPerson: selectedItem.id });
                this.selectedCro_Id(selectedItem.id);
              }}
              defaultButtonText={'Select CRO'}
              buttonTextAfterSelection={selectedItem => selectedItem.name}
              rowTextForSelection={item => item.name}
              buttonStyle={{
                width: '100%',
                height: 60,
                backgroundColor: '#FFF',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: 'lightgreen',
              }}
              buttonTextStyle={{ color: '#444', textAlign: 'left' }}
              renderDropdownIcon={isOpened => (
                <FontAwesome
                  name={isOpened ? 'chevron-up' : 'chevron-down'}
                  color={'#444'}
                  size={18}
                />
              )}
              dropdownIconPosition={'right'}
              renderCustomizedButtonChild={() => (
                <View>
                  <Text
                    style={{
                      color: 'black',
                      paddingLeft: 7,
                      fontSize: 16,
                    }}>
                    {this.state.salespersonname || 'Select CRO'}
                  </Text>
                </View>
              )}
              dropdownStyle={{ backgroundColor: '#EFEFEF' }}
              rowStyle={{
                backgroundColor: '#EFEFEF',
                borderBottomColor: '#C5C5C5',
              }}
              rowTextStyle={{ color: '#444', textAlign: 'left' }}
              renderCustomizedRowChild={item => (
                <View>
                  <Text>{item.name}</Text>
                </View>
              )}
            />
          </View>
        )}

        {dateFilterVisible && (
          <View style={styles.dateFilterContainer}>
            <View style={styles.inputWrap}>
              <Item regular={true} style={styles.filterDateItem}>
                <Input
                  placeholder="From Date"
                  disabled={true}
                  value={fromDate}
                />
                <MaterialIcons
                  name="date-range"
                  style={styles.filterDateIcon}
                  onPress={this.showFromDatePicker}
                />
                <DateTimePickerModal
                  isVisible={fromDatePickerVisible}
                  mode="date"
                  onConfirm={this.handleFromDate}
                  onCancel={this.hideFromDatePicker}
                  maximumDate={new Date()}
                />
              </Item>
            </View>

            <View style={styles.inputWrap}>
              {fromDate !== '' && (
                <Item regular={true} style={styles.filterDateItem}>
                  <Input placeholder="To Date" disabled={true} value={toDate} />
                  <MaterialIcons
                    name="date-range"
                    style={styles.filterDateIcon}
                    onPress={this.showToDatePicker}
                  />
                  <DateTimePickerModal
                    isVisible={toDatePickerVisible}
                    mode="date"
                    onConfirm={this.handleToDate}
                    onCancel={this.hideToDatePicker}
                    minimumDate={minimDate}
                    maximumDate={new Date()}
                  />
                </Item>
              )}
            </View>
          </View>
        )}

        {/* <View
          style={{
            flexDirection: 'row',
            paddingTop: '2%',
            paddingBottom: '1%',
            width:'100%',
            justifyContent:'center'
          }}>
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '40%',
            }}
            onPress={()=>{
              generatecsv()
            }}
            >
            <Text style={{fontSize: 16}}>Download Report</Text>
            <AntDesign name="download" size={22} />
          </TouchableOpacity>
        </View> */}
        <Container>
          {isPageLoading && <PageLoader />}
          {!isPageLoading && size(conversation.data) > 0 && (
            <View>
              <List style={styles.listStyle}>
                {/* {conversation.data.map((e)=>e.message_type === 'General Enquiry'} */}
                {/* {this.props.authData.data.role === 'Admin' && */}
                <FlatList
                  data={conversation.data}
                  renderItem={this.loadItem.bind(this.props)}
                  keyExtractor={this.itemId.bind(this.props)}
                  onEndReached={this.loadMore}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    conversation.pagination.isLastPage ? null : PageLoader
                  }
                />
              </List>
            </View>
          )}
          {/* {this.props.authData.data.web_admin_role !== 'SM' &&
            this.props.authData.data.web_admin_role !== 'FSO' && ( */}
          <TouchableOpacity
            style={styles.fabButton}
            onPress={() => this.handleActionSheet('MessageType')}>
            <MaterialCommunityIcon
              name={
                conversation.filterType === ''
                  ? 'filter-outline'
                  : 'filter-remove-outline'
              }
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity>
          {/* )} */}
          {/* {this.props.authData.data.web_admin_role !== 'CRM' && ( */}
          <TouchableOpacity
            style={styles.fabButton1}
            onPress={this.gotoaddcase}>
            <MaterialCommunityIcon
              name="plus"
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity>
          {/* )} */}

          {!isPageLoading && size(conversation.data) <= 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>No conversations available</Text>
            </View>
          )}
          {isReportDownloading && (
            <View style={styles.overLayLoader}>
              <ActivityIndicator
                size="large"
                color={Color.secondaryLoader}
                style={{ backgroundColor: 'rgba(0,0,0,0)' }}
              />
              <Text style={{ color: Color.lightText }}>
                Downloading report please wait...
              </Text>
            </View>
          )}
        </Container>
      </Root>
    );
  }
}

function mapStatetoProps(state: any) {
  return {
    conversation: state.conversation,
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(ConversationListPage);
