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
import { Navigation } from 'react-native-navigation';
import {
  FlatList,
  TouchableOpacity,
  ToastAndroid,
  ActivityIndicator,
  Keyboard,
  BackHandler,
  Alert,
  Platform,
  Image,
} from 'react-native';
import { size, map, isUndefined, values } from 'lodash';
import { StateType } from './DealList.d';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import styles from './StyleSheet';
import { Color } from '../../../styles';
import { connect } from 'react-redux';
import PageLoader from '../../../components/PageLoader';
import moment from 'moment';
import {
  ACTION_SHEET_DATA,
  CASE_TYPE,
  AVATAR_TYPE,
  MOMENT_LOCALE,
  DEAL_ACTION_SHEET_DATA,
} from '../../../constants/constant';

import * as layout from '../../../navigation/layouts';
import { ComponentIds } from '../../../constants';
import Icon from 'react-native-vector-icons/AntDesign';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import TextAvatar from 'react-native-text-avatar';
import RNFS from 'react-native-fs';
import XLSX from 'xlsx';
import { PermissionsAndroid } from 'react-native';
import { TrackScreen, TrackEvent } from '../../../lib/analytics';
import { store } from '../../../redux/store';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { publicScreens, secureScreens } from '../../../navigation';
import { onLogout } from '../setting/Setting.actions';
import { http } from '../../../lib/http';
import AntDesign from 'react-native-vector-icons/AntDesign';
import RNFetchBlob from 'rn-fetch-blob';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { fetchDealData } from '../deals/Deals.actions';
import { dealLastSync } from '../../../redux/actions/Deals/Deals';
import { updateDealCurrentPage } from '../../../redux/actions/Deals/UpdatedDealCurrentPage';
import {
  clearDeal,
  clearDealFilters,
  clearDealFilterType,
  clearDealSearchValue,
} from '../../../redux/actions/Deals/ClearDeals';
import {
  addAssigneeId,
  addFilterType,
  addFilterTypes,
  addFromDate,
  addSearchDealText,
  addToDate,
} from '../../../redux/actions/Deals/FilterDeal';
import { color } from '@rneui/base';
import fsoIcon from '../../../assets/salesman.png';

let timeoutId: any;
class DealList extends Component<any, StateType> {
  navigationEventListner: any;
  constructor(props: any) {
    super(props);
    TrackScreen('Deal List');
    this.state = {
      isPageLoading: false,
      isReportDownloading: false,
      searchText: this.props.deal.searchValue,
      filtertypes: this.props.deal.filterTypes,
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
      cro: '',
      salespersonname: '',
      currentSalesPerson: 0,
      isDeal: false,
    };

    // setTimeout(() => {
    //   this.syncConversation;
    //   ;
    // }, 700);

    this.syncConversation.bind(this);
    this.getCros.call(this);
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
            id: 'DealListReport',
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
        if (buttonId === 'DealListReport') {
          TrackEvent('DealListReport', {});
          this.generatecsv();
        }
      },
    );

    moment.updateLocale('en', { relativeTime: MOMENT_LOCALE });

    Navigation.events().registerComponentDidAppearListener(
      ({ componentId: compId }) => {
        const dealData = store.getState().deals;
        if (props.componentId === compId) {
          if (size(this.props.deal) === 0) {
            this.setState({ isPageLoading: true });
          }
          // f
          this.fetchDeals();
          // this.syncConversation();
        }
      },
    );

    if (this.props.fromDate && this.props.toDate) {
      setTimeout(this.openDatePicker, 500);
    }
  }

  fetchpaydata = () => {
    this.props.deal.data?.map((item: any) => {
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
  hasLoggedOut = false;

  // buttonPressed = ({buttonId}) => {
  //   if (this.hasLoggedOut) return;

  //   if (buttonId === 'refreshButton') {
  //     TrackEvent('refresh_conversation', {});
  //     this.syncConversation();
  //   } else if (buttonId === 'logout') {
  //     TrackEvent('logout', {});

  //     Alert.alert('Logout', 'Are you sure you want to logout?', [
  //       {
  //         text: 'No',
  //         style: 'cancel',
  //       },
  //       {
  //         text: 'Yes',
  //         onPress: () => {
  //           if (!this.hasLoggedOut) {
  //             this.hasLoggedOut = true;
  //             this.logout();
  //           }
  //         },
  //       },
  //     ]);
  //   }
  // };

  // componentDidMount() {
  //   this.navigationEventListner =
  //     Navigation.events().registerNavigationButtonPressedListener(
  //       this.buttonPressed,
  //     );
  // }

  componentWillUnmount(): void {
    if (this.navigationEventListner) {
      this.navigationEventListner.remove();
    }
  }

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
  }
  componentDidDisappear() {
    BackHandler.removeEventListener('hardwareBackPress', this.backAction);
  }

  openDatePicker = () => {
    const fDate = moment(this.props.fromDate).format('DD-MM-YYYY');
    const tDate = moment(this.props.toDate).format('DD-MM-YYYY');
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
        // karthi
        page: 'Home',
        role: this.props.authData.data.role,
      },
    };
    Object.assign(professorLayout.component, layoutProps);
    Navigation.push(ComponentIds.Conversation, professorLayout);
  };

  public gotoChatDetail = (item: any) => {
    TrackEvent('chat_detail_clicked', {
      conversation_id: item.id,
    });
    const chatLayout: any = layout.ChatDetail;
    chatLayout.component.options.topBar.title.text = item.mobile_no;
    chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;
    chatLayout.component.passProps.ChatDetail = item;
    chatLayout.component.passProps.gotoUser = this.gotoUser;
    Navigation.push(this.props.componentId, chatLayout);
  };
  // public gotoaddcase = (item: any) => {
  //   const addCaseLayout: any = layout.Addcase;

  //   // Assign this.props to passProps and merge it with existing properties
  //   addCaseLayout.component.passProps = {
  //     ...addCaseLayout.component.passProps,
  //     Addcase: {
  //       isDeal: true,
  //     },
  //     Editcase: {
  //       isDealEdit: false,
  //       // id:
  //     },
  //     // Passing this.props
  //     parentProps: this.props,
  //   };

  //   addCaseLayout.component.options.topBar.title.text = 'Add Deal';

  //   // Log this.props to check the structure

  //   // Navigate to the layout
  //   Navigation.push(this.props.componentId, addCaseLayout);
  // };

  public gotoaddcase = (item: any) => {
    const addCaseLayout: any = layout.AddDeal;
    addCaseLayout.component.passProps = {
      ...addCaseLayout.component.passProps,
      Addcase: {
        isDeal: true,
      },
      Editcase: {
        isDealEdit: false,
      },
       mobile_no: this.props.authData.data.mobile_no,
    };

    addCaseLayout.component.options.topBar.title.text = 'Add Deal';

    Navigation.push(this.props.componentId, addCaseLayout);
  };

  public gotoViewPage = async (props: any) => {
    const convResponse = await http.get(
      `/v1/conversations/${props?.conversation_id}`,
    );
    const addCaseLayout: any = layout.ViewPage;

    if (convResponse) {

      addCaseLayout.component.passProps.ViewPage = {
        isDeal: false,
        webAdminRole: this.props.authData.data.web_admin_role,
        userDetails: convResponse,
        // conversation_id: props.conversation_id,
      };
    }

    // addCaseLayout.component.options.topBar.title.text = `View Case: ${props.id}`;
    // addCaseLayout.component.options.topBar.subtitle.text = `Last synced on ${props.created_at}`;
    addCaseLayout.component.options = {
      topBar: {
        title: {
          text: `View Case: ${props.conversation_id}`,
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
    data.isDeal = true;

    data.admin_id = this.props.authData.data.id;
    const addCaseLayout: any = layout.AddDeal;
    addCaseLayout.component.passProps.Editcase = { ...data };
    addCaseLayout.component.options.topBar.title.text = `Edit Deal : ${data.id}`;
    Navigation.push(this.props.componentId, addCaseLayout);
  };

  public gotoUser = (item: any) => {
    Navigation.popTo(ComponentIds.Conversation).then(() => {
      this.mergeFunctionUsers();

      http
        .get(`/v1/users/mobile/${item}`)
        .then(async response => {
          this.mergeFunction(response);
        })
        .catch(err => {
          ToastAndroid.show(err, ToastAndroid.SHORT);
        });
    });
  };

  public loadItem: any = (data: any) => {
    const avatar = AVATAR_TYPE[data.item.message_type];

    return (
      <View style={styles.listItemStyle}>
        <List style={{ marginRight: 14 }}>
          <ListItem
            avatar={true}
            onPress={this.gotoDealEdit.bind(this, data.item)}>
            <Left style={{ alignSelf: 'center' }}>
              <TextAvatar
                backgroundColor={'#d020b0ff'}
                size={60}
                type={'circle'}>
                DL
              </TextAvatar>
            </Left>
            <Body>
              <Text numberOfLines={1}>
                Deal:
                {data.item.id}
              </Text>
              <View style={{ display: 'flex', flexDirection: 'row' }}>
                <Text
                  note={true}
                  numberOfLines={1}
                  style={styles.itemSecondaryText}>
                  {data.item.user.mobile_no}
                </Text>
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
                style={
                  (styles.itemSecondaryText,
                    { color: data.item.status === 'Open' ? 'red' : 'green' })
                }
              // {{ color: data.item.status === 'Open' ? 'red' : 'green' }}
              >
                {data.item.status}
              </Text>
              {this.props.authData.data.role === 'Admin' &&
                data.item.assigned_to !== null && (
                  <View style={styles.assignContainer}>
                    <Image
                      source={fsoIcon}
                      style={{
                        width: 17,
                        height: 17,
                        tintColor: 'green',
                        marginRight: 2,
                      }}
                    />
                    <Text
                      note={true}
                      numberOfLines={1}
                      style={styles.asssignText}>
                      {data?.item?.admin?.name}
                    </Text>
                  </View>
                )}
            </Body>
            <Right>
              <View style={{ flexDirection: 'column' }}>
                {/* <Text style={styles.updateText}>Updated at</Text> */}
                <Text style={styles.timeStyle}>
                  {moment(data.item.updated_at).fromNow()}
                </Text>
                <View style={{ flexDirection: 'row' }}>
                  {/* Label */}
                  {data.item.conversation_id &&   data.item.conversation_id != 0 ? (
                    <>
                      <Text style={styles.asssignText}>Case #</Text>
                      <TouchableOpacity
                        style={[
                          styles.orderIdText,
                        ]}
                        onPress={() => this.gotoViewPage(data.item)}>
                        <Text style={[styles.orderIdText, { textDecorationLine: 'underline' }]}>
                          {data.item.conversation_id}
                        </Text>
                      </TouchableOpacity>
                    </>
                  ) : (
                    <>
                      {!data.item.conversation_id && data.item.prescription_obj?.order_id && data.item.prescription_obj?.order_id != 0 ? (
                        <>
                          <Text style={styles.asssignText}>Order #</Text>
                          <Text style={styles.orderIdText}>
                            {data.item.prescription_obj.order_id}
                          </Text>
                        </>
                      ) : null}
                    </>
                  )}

                  {/* ID Value */}
                </View>

                <View style={{ alignSelf: 'flex-end' }}>
                  {this.state.isSub.includes(data.item.user_id) && (
                    <Badge style={styles.paidStyle}>
                      <Text>₹</Text>
                    </Badge>
                  )}
                </View>
              </View>

              {/* <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  justifyContent: 'flex-end',
                  alignItems: 'flex-end',
                }}>
                <TouchableOpacity
                  onPress={() => {
                    this.gotoViewPage();
                  }}>
                  <Text
                    style={{
                      color: 'blue',
                      textDecorationLine: 'underline',
                      fontWeight: 'bold',
                      fontSize: 15,
                      marginTop: 5,
                      alignSelf: 'flex-end',
                    }}>
                    Edit Case
                  </Text>
                </TouchableOpacity>
              </View> */}
            </Right>
          </ListItem>
        </List>
      </View>
    );
  };

  public itemId = (data: any) => {
    return data.id.toString();
  };

  public loadmoredeals = () => {
    const isLastPage = this.props.deal.pagination.isLastPage;
    const currentPage = this.props.deal.pagination.currentPage;
    if (!isLastPage) {
      this.props.dispatch(updateDealCurrentPage(currentPage + 1));
      this.fetchDeals();
    }
  };

  public fetchDeals = () => {
    const data = this.state.dateFilterVisible === false;
    this.props
      .dispatch(fetchDealData())
      .then((res: any) => {
        this.setState({ isPageLoading: false });
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(dealLastSync(dateTime));
        // return res;
      })
      .catch((error: any) => {
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(dealLastSync(dateTime));
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        this.setState({ isPageLoading: false });
      });
  };

  handleActionSheet = async () => {
    TrackEvent('conversation_filter_clicked', {});

    try {
      const response = await http.get('/v1/users/user_types');
      const apiFilterOptions = response?.user_types || [];

      const existingOptions =
        this.state.filtertypes?.length > 0
          ? this.state.filtertypes.filter(opt => opt !== 'All')
          : DEAL_ACTION_SHEET_DATA.filter(opt => opt !== 'All');

      const combinedOptions = [
        'All',
        ...new Set([...existingOptions, ...apiFilterOptions]),
      ];

      const ACTION_TYPES = combinedOptions.map(type => ({
        text: type,
        icon: this.isOptionActive(type)
          ? 'ios-radio-button-on'
          : 'ios-radio-button-off',
        iconColor: Color.primary,
      }));

      ActionSheet.show(
        {
          options: ACTION_TYPES,
          title: 'Filter',
        },
        buttonIndex => {
          const selectedType = combinedOptions[buttonIndex];
          this.handleFilterSelection(selectedType);
        },
      );
    } catch (error) {
      console.error('Failed to load filter options:', error);
      this.showFallbackActionSheet();
    }
  };

  isOptionActive = (type: string) => {
    if (type === 'All') {
      return (
        this.props.deal.filterType === '' && this.props.deal.searchValue === ''
      );
    }
    return this.props.deal.filterType === type;
  };

  handleFilterSelection = (selectedType: string) => {
    if (selectedType === 'All') {
      this.setState({ isDeal: false });
      this.filterAll();
    } else {
      this.setState({ isDeal: true });
      this.filterType(selectedType);
    }
  };

  showFallbackActionSheet = () => {
    const fallbackOptions =
      this.state.filtertypes?.length > 0
        ? this.state.filtertypes
        : DEAL_ACTION_SHEET_DATA;

    const ACTION_TYPES = fallbackOptions.map(type => ({
      text: type,
      icon: this.isOptionActive(type)
        ? 'ios-radio-button-on'
        : 'ios-radio-button-off',
      iconColor: Color.primary,
    }));

    ActionSheet.show(
      {
        options: ACTION_TYPES,
        title: 'Filter',
      },
      buttonIndex => {
        const selectedType = fallbackOptions[buttonIndex];
        this.handleFilterSelection(selectedType);
      },
    );
  };

  filterAll = () => {
    this.setState({ salespersonname: '' });
    this.setState({ currentSalesPerson: 0 });
    this.props.dispatch(clearDealFilterType());
    this.setState({ isPageLoading: true });
    this.props.dispatch(clearDeal());
    this.fetchDeals();
    this.syncConversation();
  };

  filterType = (type: string) => {
    if (!isUndefined(type)) {
      this.setState({ isPageLoading: true });
      this.props.dispatch(clearDeal());
      this.props.dispatch(addFilterType(type));
      this.state.currentSalesPerson !== 0
        ? this.props.dispatch(addAssigneeId(this.state.currentSalesPerson))
        : null;
      this.fetchDeals();
      this.syncConversation();
    }
  };

  setSearchText = (text: string) => {
    if (text !== null) {
      this.setState({ searchText: text });
      if (text?.length >= 2) {
        this.setState({ isPageLoading: true });
        this.props.dispatch(clearDealFilterType());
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
    await this.props.dispatch(clearDeal());
    await this.props.dispatch(addSearchDealText(text));
    await this.fetchDeals();
  };

  clearFilter = () => {
    Keyboard.dismiss();
    this.setState({ isPageLoading: true });
    this.setState({ searchText: '' });
    this.props.dispatch(clearDeal());
    this.props.dispatch(clearDealSearchValue());
    this.fetchDeals();
  };

  syncConversation = () => {
    this.setState({ isPageLoading: true });

    const salesPersonNames = this.state.cro.map(e => e.name);
    // this.props.dispatch(clearDeal());

    if (salesPersonNames === 'All') {
      this.props.dispatch(clearDeal());
    }

    this.props.dispatch(clearDealFilters());
    this.fetchDeals();
    this.props.dispatch(clearDeal());
  };

  updateLastSync = (lastSync: any, count: any) => {
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: {
          text: `Total Deals:${count}`,
        },
        subtitle: {
          text: `Last synced on ${lastSync}`,
          fontSize: 10,
        },
      },
    });
  };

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
  generatecsv = async () => {
    if (this.state.fromDate.length !== 0 && this.state.toDate.length !== 0) {
      let params: any = {
        from: this.props.deal.fromDate,
        to: this.props.deal.toDate,
      };

      if (this.props.deal.filterType !== '') {
        params.status = this.props.deal.filterType;
      }

      if (this.state.currentSalesPerson !== 0) {
        params.assignee_id = this.state.currentSalesPerson;
      }

      try {
        const response = await http.get('/v1/deals/report', { params });

        const data = response?.data;

        if (!data || data.length === 0) {
          ToastAndroid.show('No data available', ToastAndroid.SHORT);
          return;
        }

        const csvValues: any = [];

        data.forEach((d: any) => {
          let dataRow = { ...d };

          let userName = d.user.name ? `"${d.user.name}"` : '"No Name"';
          let userMobile = d.user.mobile_no
            ? `"${d.user.mobile_no}"`
            : '"No Mobile Number"';
          dataRow.user_name = userName;
          dataRow.user_mobile = userMobile;

          delete dataRow.user;

          if (d.admin.name) {
            dataRow.admin = `"${d.admin.name}"`;
          }

          if (d.comments) {
            dataRow.comments = `"${d.comments}"`;
          }

          let row = Object.values(dataRow).join(',');
          csvValues.push([row]);
        });

        const headerKeys = Object.keys(data[0]);
        const updatedHeaderKeys = headerKeys
          .filter(key => key !== 'user')
          .concat(['user_name', 'user_mobile']);
        const headerString = updatedHeaderKeys.join(',') + '\n';

        const rowString = csvValues.map((d: any) => `${d}\r\n`).join('');
        const csvString = `${headerString}${rowString}`;

        const Fromdate = this.props.deal.fromDate;
        const Todate = this.props.deal.toDate;
        const pathToWrite = `${RNFetchBlob.fs.dirs.DownloadDir}/Deals_Report_${Fromdate}_to_${Todate}.csv`;

        // const granted = await PermissionsAndroid.request(
        //   PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        // );
        const granted = await this.hasAndroidPermission();

        if (granted) {
          await RNFetchBlob.fs.writeFile(pathToWrite, csvString, 'utf8');
          ToastAndroid.show(
            `File Downloaded to ${RNFetchBlob.fs.dirs.DownloadDir}`,
            ToastAndroid.SHORT,
          );
        } else {
          ToastAndroid.show('Permission not granted', ToastAndroid.BOTTOM);
        }
      } catch (error) {
        ToastAndroid.show(
          'Download failed, please try again',
          ToastAndroid.SHORT,
        );
      }
    } else {
      ToastAndroid.show('Please Select The Date Range', ToastAndroid.BOTTOM);
    }
  };

  // generatecsv = async () => {
  //   if (this.state.fromDate.length !== 0 && this.state.toDate.length !== 0) {
  //     var params: any = {
  //       from: this.props.deal.fromDate,
  //       to: this.props.deal.toDate,
  //     };
  //     if (this.props.deal.filterType !== '') {
  //       params.status = this.props.deal.filterType;
  //     }
  //     if (this.state.currentSalesPerson !== 0) {
  //       params.assignee_id = this.state.currentSalesPerson;
  //     }

  //     const data = await http
  //       .get('/v1/deals/report', {params})
  //       .then(res => {
  //         return res?.data;
  //       })
  //       .catch(error => {
  //         ToastAndroid.show(`${error}`, ToastAndroid.SHORT);
  //       });

  //     const csvValues: any = [];

  //     data.map((d: any) => {
  //       let csvRow = {...d};

  //       // Remove user-related fields
  //       delete csvRow.user;

  //       if (d.admin.name !== '') {
  //         csvRow.admin = `"${d.admin.name}"`;
  //       }

  //       if (d.comments !== '') {
  //         csvRow.comments = `"${d.comments}"`;
  //       }

  //       let val = Object.values(csvRow).join(',');
  //       csvValues.push([val]);
  //     });

  //     // Define the header without user-related fields
  //     var headerString: any = Object.keys({
  //       ...data[0],
  //      ...data.user.user_mobile: '',
  //      ...data.user.user_name: '',
  //     })
  //       .filter(key => key !== 'user')
  //       .join(',');
  //     headerString += '\n';

  //     const rowString = csvValues.map((d: any) => `${d}\r\n`).join('');
  //     const csvString = `${headerString}${rowString}`;

  //     const Fromdate: any = this.props.deal.fromDate;
  //     const Todate = this.props.deal.toDate;
  //     const pathToWrite = `${RNFetchBlob.fs.dirs.DownloadDir}/Deals_Report_${Fromdate}_to_${Todate}.csv`;
  //     const granted = await PermissionsAndroid.request(
  //       PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  //     );

  //     if (granted === PermissionsAndroid.RESULTS.GRANTED) {
  //       RNFetchBlob.fs
  //         .writeFile(pathToWrite, csvString, 'utf8')
  //         .then(() => {
  //           ToastAndroid.show(
  //             `File Downloaded ${RNFetchBlob.fs.dirs.DownloadDir}`,
  //             ToastAndroid.SHORT,
  //           );
  //         })
  //         .catch((error: any) =>
  //           ToastAndroid.show(
  //             'Download Failed, please try again',
  //             ToastAndroid.SHORT,
  //           ),
  //         );
  //     } else {
  //       ToastAndroid.show('Permission not granted', ToastAndroid.BOTTOM);
  //     }
  //   } else {
  //     ToastAndroid.show('Please Select The Date Range', ToastAndroid.BOTTOM);
  //   }
  // };

  Opensidebar = () => {
    useEffect(() => {
      Navigation.popTo(ComponentIds.deal);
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
    // this.props.dispatch(clearDealFilters())
  };

  public hideToDatePicker = () => {
    this.setState({ toDatePickerVisible: false });
  };

  public handleFromDate = async (date: any) => {
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    const toDate = this.props.deal.toDate;
    this.setState({
      fromDate: dateFormat,
      minimDate: date,
      filterFromDate: filterDate,
    });
    this.hideFromDatePicker();
    if (toDate !== '') {
      this.setState({ isPageLoading: true });
      await this.props.dispatch(addFromDate(filterDate));
      await this.fetchDeals();
    }
  };

  public handleToDate = async (date: any) => {
    this.props.dispatch(clearDeal());
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    await this.props.dispatch(addFromDate(this.state.filterFromDate));
    await this.props.dispatch(addToDate(filterDate));
    this.state.currentSalesPerson !== 0
      ? this.props.dispatch(addAssigneeId(this.state.currentSalesPerson))
      : null;
    this.setState({ toDate: dateFormat, isPageLoading: true });
    await this.fetchDeals();
    this.hideToDatePicker();
    // this.syncConversation();
  };

  public getCros = async () => {
    const params: any = {
      page: 1,
      perPage: 50,
      // web_admin_role: 'FSO',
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
              // web_admin_role: 'cro',
            },
            ...this.state.cro,
            ...response?.data,
          ],
        });
      })
      .catch((error: any) => {
        // ToastAndroid.show(error, ToastAndroid.SHORT);
      });
  };

  public selectedCro_Id = async (data: any) => {
    if (data !== 0) {
      this.setState({ isPageLoading: true });
      this.props.dispatch(clearDeal());
      this.props.dispatch(addAssigneeId(data));
      this.fetchDeals();
    } else {
      this.syncConversation();
    }
  };

  showDateFilter = () => {
    const fromDate = this.props.deal.fromDate;
    const toDate = this.props.deal.toDate;

    this.setState({
      dateFilterVisible: !this.state.dateFilterVisible,
      fromDate: '',
      toDate: '',
      minimDate: new Date(),
    });
    if (fromDate !== '' && toDate !== '') {
      // this.props.dispatch(clearDateFilters());
      this.setState({ isPageLoading: true });
      this.fetchDeals();
    }
    this.syncConversation();
  };

  public render() {
    const { deal } = this.props;

    const { isDeal } = this.state;
    var isAdmin = this.props.authData.data.role === 'Admin';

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
        {deal.lastSync !== '' &&
          this.updateLastSync(deal.lastSync, deal.pagination.totalCount)}
        <View style={styles.searchViewStyle}>
          <View style={{ flex: 1 }}>
            <Item regular={true} style={styles.itemStyle}>
              <Input
                placeholder="Search by mobile number..."
                value={searchText}
                onChangeText={this.setSearchText.bind(this.props)}
                maxLength={10}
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
          <MaterialIcons
            name="date-range"
            size={30}
            style={styles.dateIcon}
            color={dateFilterVisible ? Color.iconColor : Color.badgeColor}
            onPress={this.showDateFilter}
          />
        </View>
        {isAdmin && (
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
              onSelect={(selectedItem: any, index: any) => {
                this.setState({ salespersonname: selectedItem.name });
                this.setState({ currentSalesPerson: selectedItem.id });
                this.selectedCro_Id(selectedItem.id);
              }}
              defaultButtonText={'Select FSO'}
              buttonTextAfterSelection={(selectedItem: any, index: any) => {
                return selectedItem;
              }}
              rowTextForSelection={(item: any, index: any) => {
                return item;
              }}
              buttonStyle={{
                width: '100%',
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
          {!isPageLoading && size(deal.data) > 0 && (
            // {!isPageLoading && (
            <View>
              <List style={styles.listStyle}>
                <FlatList
                  data={deal.data}
                  renderItem={this.loadItem.bind(this.props)}
                  keyExtractor={this.itemId.bind(this.props)}
                  onEndReached={this.loadmoredeals}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    deal.pagination.isLastPage ? null : PageLoader
                  }
                />
              </List>
            </View>
          )}

          <TouchableOpacity
            style={styles.fabButton}
            onPress={this.handleActionSheet}>
            <MaterialCommunityIcon
              name={
                deal.filterType === ''
                  ? 'filter-outline'
                  : 'filter-remove-outline'
              }
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.fabButton1}
            onPress={this.gotoaddcase}>
            <MaterialCommunityIcon
              name="plus"
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity>

          {!isPageLoading && size(deal.data) <= 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>No deals available</Text>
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
    deal: state.deals,
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(DealList);
