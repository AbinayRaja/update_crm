import { isUndefined, map } from 'lodash';
import moment from 'moment';
import {
  ActionSheet,
  Badge,
  Body,
  Button,
  Container,
  Input,
  Item,
  Left,
  List,
  ListItem,
  Right,
  Root,
  Text,
  View,
} from 'native-base';
import React, { Component } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  Modal,
  PermissionsAndroid,
  ScrollView,
  ToastAndroid,
  TouchableOpacity,
} from 'react-native';
import { Navigation } from 'react-native-navigation';
import { connect } from 'react-redux';
import { usersLastSync } from '../../../../redux/actions/Users/UsersLastSync';
import { fetchComments, fetchUser, fetchUsersData } from './Users.actions';
import styles from './StyleSheet';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Icon from 'react-native-vector-icons/Fontisto';
import {
  AVATAR_TYPE,
  CASE_TYPE,
  DATE_AND_TIME,
  DATE_FORMAT,
  DATE_FORMAT1,
  NO_LEADS,
  USER_ACTION_SHEET,
  USER_AVATAR_TYPE,
} from '../../../../../src/constants/constant';
import TextAvatar from 'react-native-text-avatar';
import { Color } from '../../../../styles';
import PageLoader from '../../../../components/PageLoader';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import * as layout from '../../../../navigation/layouts';
import { TrackEvent } from '../../../../lib/analytics';
import { updateUsersCurrentPage } from '../../../../redux/actions/Users/UpdateUsersCurrentPage';
import {
  clearDateFilters,
  clearFilterType,
  clearSearchValue,
  clearUsers,
} from '../../../../../src/redux/actions/Users/ClearUsers';
import {
  addUserAssigneeId,
  addFilterType,
  addFromDate,
  addSearchText,
  addToDate,
} from '../../../../redux/actions/Users/FiterData';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { ComponentIds } from '../../../../constants';
import AntDesign from 'react-native-vector-icons/AntDesign';
import RNFetchBlob from 'rn-fetch-blob';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { Platform } from 'react-native';
import { http, http1 } from '../../../../lib/http';

let timeoutId: any;

interface StateType {
  selectedButton: string | null;
  isPageLoading: boolean;
  isReportDownloading: boolean;
  searchText: string;
  dateFilterVisible: boolean;
  fromDatePickerVisible: boolean;
  toDatePickerVisible: boolean;
  fromDate1: string;
  toDate1: string;
  minimDate: Date;
  filterFromDate1: string;
  isSub: any[];
  closeRemainder: any[];
  backclickcount: number;
  popUp: boolean;
  croComments: string;
  cro: any[];
  salespersonname: string;
  currentSalesPerson: number;
  usersData: any[];
  assignedCount: number;
  croassignment: boolean;
  checked: any[];
  pagination: {};
  isSelectCro: boolean;
  allComments: any[];
  commentsLoading: boolean;
  currentCommentUserId: number | null;
  selectedFromDate: Date | null;
  selectedToDate: Date | null;
  filterToDate1: string;
}

const { height, width } = Dimensions.get('window');
const baseHeight = height;
const baseWidth = width;
const horizontalScale = (size: any) => baseWidth / size;
const verticalScale = (size: any) => baseHeight / size;

class UsersList extends Component<any, StateType> {
  _isMounted: boolean;
  _navButtonListenerSync: any;
  _navButtonListenerReport: any;
  _didAppearListener: any;

  constructor(props: any) {
    super(props);
    this.state = {
      selectedButton: 'open',
      isPageLoading: false,
      isReportDownloading: false,
      searchText: this.props.users.searchValue || '',
      toDatePickerVisible: false,
      fromDatePickerVisible: false,
      dateFilterVisible: false,
      fromDate1: '',
      toDate1: '',
      minimDate: new Date(),
      filterFromDate1: '',
      isSub: [],
      closeRemainder: [],
      backclickcount: 0,
      popUp: false,
      croComments: '',
      cro: [],
      salespersonname: '',
      currentSalesPerson: 0,
      usersData: this.props.users.data || [],
      assignedCount: 0,
      croassignment: false,
      checked: [],
      pagination: {},
      isSelectCro: false,
      allComments: [],
      commentsLoading: false,
      currentCommentUserId: null,
      selectedFromDate: null,
      selectedToDate: null,
      filterToDate1: '',
    };
    this._isMounted = false;

    this.getCros();

    Navigation.events().bindComponent(this);

    Promise.all([AntDesign.getImageSource('sync', 22, 'white')]).then(
      values => {
        const adminAccess = [
          {
            id: 'refreshButton',
            icon: values[0],
          },
        ];

        Navigation.mergeOptions(this.props.componentId, {
          topBar: {
            rightButtons: adminAccess,
          },
        });
      },
    );

    this._navButtonListenerSync = Navigation.events().registerNavigationButtonPressedListener(
      ({ buttonId }) => {
        if (buttonId === 'refreshButton') {
          TrackEvent('refresh_conversation', {});
          this.syncUsers();
        }
      },
    );

    Promise.all([AntDesign.getImageSource('download', 23, 'white')]).then(
      values => {
        const adminAccess = [
          {
            id: 'UserListReport',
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

    this._navButtonListenerReport = Navigation.events().registerNavigationButtonPressedListener(
      ({ buttonId }) => {
        if (buttonId === 'UserListReport') {
          TrackEvent('UserListReport', {});
          this.generatecsv();
        }
      },
    );

    this._didAppearListener = Navigation.events().registerComponentDidAppearListener(
      ({ componentId: compId }) => {
        if (props.componentId === compId) {
          if (!this.props.users.data || this.props.users.data.length === 0) {
            this.setState({ isPageLoading: true });
            this.syncUsers();
          } else {
            this.setState({ usersData: this.props.users.data || [] });
          }
        }
      },
    );
  }

  componentDidMount() {
    this._isMounted = true;
    this.props.dispatch(clearDateFilters());
    this.setState(
      { fromDate1: '', toDate1: '', filterFromDate1: '' },
      () => this.fetchData()
    );
  }
  componentDidUpdate(prevProps: any) {
    if (prevProps.users.data !== this.props.users.data) {
      this.setState({ usersData: this.props.users.data || [] });
    }
  }

  componentWillUnmount() {
    this._isMounted = false;
    if (timeoutId) {
      clearTimeout(timeoutId);
    }
    try {
      if (this._navButtonListenerSync && this._navButtonListenerSync.remove) {
        this._navButtonListenerSync.remove();
      }
    } catch (e) { }
    try {
      if (this._navButtonListenerReport && this._navButtonListenerReport.remove) {
        this._navButtonListenerReport.remove();
      }
    } catch (e) { }
    try {
      if (this._didAppearListener && this._didAppearListener.remove) {
        this._didAppearListener.remove();
      }
    } catch (e) { }
  }

  public fetchData = (statusParam?: number, assigneeId?: number) => {
    let fromDate = ""
    let toDate = ""
    if (this?.state?.fromDate1 && this?.state?.toDate1) {
      fromDate = moment(this?.state?.fromDate1, DATE_FORMAT1).format(DATE_FORMAT);
      toDate = moment(this?.state?.toDate1, DATE_FORMAT1).format(DATE_FORMAT);
    }


    const status =
      typeof statusParam !== 'undefined'
        ? statusParam
        : this.state.selectedButton === 'open'
          ? 1
          : 0;

    return this.props
      .dispatch(fetchUsersData(status, fromDate, toDate))
      .then(() => {

        this.setState({ isPageLoading: false });
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(usersLastSync(dateTime));
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        this.setState({ isPageLoading: false });
        throw error;
      });
  };

  public fetchComments = (userId: number) => {
    this.setState({ commentsLoading: true, allComments: [] });
    this.props
      .dispatch(fetchComments(userId))
      .then((response: any) => {
        const comments = Array.isArray(response) ? response : [response];
        this.setState({ allComments: comments, commentsLoading: false });
      })
      .catch(() => {
        this.setState({ commentsLoading: false });
      });
  };

  public fetchUsersInSearch = () => {
    this.setState({ isPageLoading: true });

    this.props
      .dispatch(fetchUser())
      .then((response: any) => {
        const usersData = Array.isArray(response) ? response : [response];
        this.setState({
          isPageLoading: false,
          usersData: usersData,
        });
        this.syncUsers();

        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(usersLastSync(dateTime));
      })
      .catch((error: any) => {
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(usersLastSync(dateTime));
        ToastAndroid.show(
          error.message || 'Failed to search users',
          ToastAndroid.BOTTOM,
        );
        this.setState({ isPageLoading: false, usersData: [] });
      });
  };



  public handleOpen = (button: string) => {
    const { filterFromDate1, filterToDate1 } = this.state;
    const overrideDates =
      filterFromDate1 !== '' && filterToDate1 !== ''
        ? { fromDate: filterFromDate1, toDate: filterToDate1 }
        : { fromDate: '', toDate: '' };

    this.setState({ isPageLoading: true });
    this.props.dispatch(clearUsers());
    if (this.state.currentSalesPerson !== 0) {
      this.props.dispatch(addUserAssigneeId(this.state.currentSalesPerson));
    }
    this.fetchData(1)
      .then(() => {
        this.setState({ selectedButton: button });
      })
      .catch((error: any) => { });
  };

  public handleClose = (button: string) => {
    const { filterFromDate1, filterToDate1 } = this.state;
    const overrideDates =
      filterFromDate1 !== '' && filterToDate1 !== ''
        ? { fromDate: filterFromDate1, toDate: filterToDate1 }
        : { fromDate: '', toDate: '' };

    this.setState({ isPageLoading: true });
    this.props.dispatch(clearUsers());
    if (this.state.currentSalesPerson !== 0) {
      this.props.dispatch(addUserAssigneeId(this.state.currentSalesPerson));
    }
    this.fetchData(0,)
      .then(() => {
        this.setState({ selectedButton: button });
      })
      .catch((error: any) => { });
  };

  public gotoProfessorList = (id: number) => {
    TrackEvent('assign_professor', { conversation_id: id });
    const professorLayout: any = layout.ProfessorList;
    const layoutProps: any = {
      passProps: {
        conversationId: id,
        page: 'User',
        role: this.props.authData.data.role,
      },
    };

    Object.assign(professorLayout.component, layoutProps);

    const listener = Navigation.events().registerComponentDidAppearListener(
      ({ componentId: compId }) => {
        if (compId === professorLayout.component.id) {
          this.syncUsers();
          listener.remove();
        }
      },
    );

    Navigation.push(ComponentIds.Users, professorLayout);
  };

  public loadMore = () => {
    const isLastPage = this.props.users.pagination.isLastPage;
    const currentPage = this.props.users.pagination.currentPage;
    if (!isLastPage && !this.state.searchText) {
      this.props.dispatch(updateUsersCurrentPage(currentPage + 1));
      const { filterFromDate1, filterToDate1 } = this.state;
      this.fetchData();
    }
  };

  public mergeFunctionUsers = () => {
    const components = [
      'onlineResourceListComponent',
      'professorListComponent',
      'conversationComponent',
      'rtuListComponent',
      'feedbackListComponent',
      'settingComponent',
      'chatComponent',
      'rtuDetailComponent',
      'onlineResourceDetailComponent',
      'feedbackDetailComponent',
      'professorListComponent',
    ];
    components.forEach(component => {
      Navigation.mergeOptions(component, {
        bottomTabs: {
          currentTabId: 'usersComponent',
        },
      });
    });
  };

  public mergeFunction = (item: any) => {
    this.mergeFunctionUsers();
    const chatLayout: any = layout.UserDetail;
    chatLayout.component.options.topBar.title.text =
      item.name === undefined || item.name === '' ? 'Unnamed' : item.name;
    chatLayout.component.options.topBar.subtitle.text = item.mobile_no;
    chatLayout.component.passProps.UserDetail = item;
    Navigation.push(ComponentIds.Users, chatLayout);
  };

  public gotoUserlist = (item: any) => {
    http
      .get(`/v1/users/mobile/+${item}`)
      .then((response: any) => {
        this.mergeFunction(response);
      })
      .catch((err: any) => {
        ToastAndroid.show('Failed to fetch user', ToastAndroid.BOTTOM);
      });
  };

  public gotoChatDetail = (item: any) => {
    TrackEvent('chat_detail_clicked', { users_id: item.id });
    const chatLayout: any = layout.UserDetail;
    chatLayout.component.options.topBar.title.text =
      item.name === undefined || item.name === '' ? 'Unnamed' : item.name;
    chatLayout.component.options.topBar.subtitle.text = `${item.mobile_no}`;
    chatLayout.component.passProps.UserDetail = item;
    chatLayout.component.passProps.UserDetail.auth = this.props.authData.data;
    Navigation.push(this.props.componentId, chatLayout);
  };

  public handleActionSheet = () => {
    TrackEvent('users', {});
    const ACTION_TYPES: any = [];
    map(USER_ACTION_SHEET, (type, i) => {
      ACTION_TYPES.push({
        text: type,
        icon:
          this.props.users.filterType === type ||
            (type === 'All' && this.props.users.filterType === '')
            ? 'ios-radio-button-on'
            : 'ios-radio-button-off',
        iconColor: Color.primary,
      });
    });

    ActionSheet.show(
      {
        options: ACTION_TYPES,
        title: 'Filter',
      },
      buttonValue => {
        const typeName = USER_ACTION_SHEET[buttonValue];
        if (typeName === 'All') {
          this.filterAll();
        } else {
          this.filterType(typeName);
        }
      },
    );
  };

  public filterAll = () => {
    const { filterFromDate1, filterToDate1 } = this.state;
    const overrideDates =
      filterFromDate1 !== '' && filterToDate1 !== ''
        ? { fromDate: filterFromDate1, toDate: filterToDate1 }
        : { fromDate: '', toDate: '' };
    this.props.dispatch(clearFilterType());
    this.setState({ isPageLoading: true });
    this.props.dispatch(clearUsers());
    this.fetchData();
  };

  public syncUsers = () => {
    const { filterFromDate1, filterToDate1 } = this.state;
    const overrideDates =
      filterFromDate1 !== '' && filterToDate1 !== ''
        ? { fromDate: filterFromDate1, toDate: filterToDate1 }
        : undefined;

    this.setState({ isPageLoading: true });
    this.props.dispatch(clearUsers());

    if (this.state.currentSalesPerson !== 0) {
      this.props.dispatch(addUserAssigneeId(this.state.currentSalesPerson));
    }

    const status = this.state.selectedButton === 'open' ? 1 : 0;
    this.fetchData(status);
  };

  public filterType = (type: string) => {
    if (!isUndefined(type)) {
      const { filterFromDate1, filterToDate1 } = this.state;
      const overrideDates =
        filterFromDate1 !== '' && filterToDate1 !== ''
          ? { fromDate: filterFromDate1, toDate: filterToDate1 }
          : { fromDate: '', toDate: '' };
      this.setState({ isPageLoading: true });
      this.props.dispatch(clearUsers());
      this.props.dispatch(addFilterType(type));
      if (this.state.currentSalesPerson !== 0) {
        this.props.dispatch(addUserAssigneeId(this.state.currentSalesPerson));
      }
      this.fetchData();
    }
  };

  public setSearchText = (text: string) => {
    this.setState({ searchText: text });
    this.props.dispatch(addSearchText(text));

    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    if (text.length >= 10) {
      timeoutId = setTimeout(() => {
        this.setState({ isPageLoading: true });
        this.props.dispatch(clearUsers());
        this.fetchUsersInSearch();
      }, 500);
    } else if (text.length === 0) {
      this.clearFilter();
    }
  };

  public clearFilter = () => {
    Keyboard.dismiss();
    this.setState({ isPageLoading: true, searchText: '' });
    this.props.dispatch(clearUsers());
    this.props.dispatch(clearSearchValue());
    this.fetchData();
  };

  public showDateFilter = () => {
    const fromDate = this.props.users.fromDate;
    const toDate = this.props.users.toDate;
    const isFilterActive = fromDate !== '' && toDate !== '';

    if (isFilterActive) {
      this.props.dispatch(clearDateFilters());
      this.setState({
        dateFilterVisible: false,
        fromDate1: '',
        toDate1: '',
        filterFromDate1: '',
        filterToDate1: '',
        minimDate: new Date(),
        isPageLoading: true,
      });
      const status = this.state.selectedButton === 'open' ? 1 : 0;

      setTimeout(() => {
        this.fetchData(status);
      }, 200)

    } else {
      this.setState({ dateFilterVisible: !this.state.dateFilterVisible });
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

  public handleToDate = async (date: any) => {
    const dateFormat = moment(date).format(DATE_FORMAT1);
    const filterDate1 = moment(date).format(DATE_FORMAT);
    const filterFromDate = this.state.filterFromDate1;

    if (!filterFromDate) {
      this.hideToDatePicker();
      return;
    }

    this.props.dispatch(clearUsers());
    await this.props.dispatch(addFromDate(filterFromDate));
    await this.props.dispatch(addToDate(filterDate1));
    if (this.state.currentSalesPerson !== 0) {
      await this.props.dispatch(
        addUserAssigneeId(this.state.currentSalesPerson),
      );
    }
    this.setState({ toDate1: dateFormat, filterToDate1: filterDate1, isPageLoading: true, selectedFromDate: date });
    await this.fetchData();
    this.hideToDatePicker();
  };

  public handleFromDate = async (date: any) => {
    const dateFormat = moment(date).format(DATE_FORMAT1);
    const filterDate = moment(date).format(DATE_FORMAT);
    this.setState({
      fromDate1: dateFormat,
      minimDate: date,
      filterFromDate1: filterDate,
      selectedFromDate: date,
    });
    this.hideFromDatePicker();
    this.showToDatePicker();
  };

  public isFSO =
    this.props?.authData?.data?.web_admin_role === 'SM' ||
      this.props?.authData?.data?.web_admin_role === 'FSO'
      ? true
      : false;

  public getCros = async () => {
    const web_admin_role = this.isFSO ? 'FSO' : 'Cro';

    const params: any = {
      page: 1,
      perPage: 50,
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
              web_admin_role: web_admin_role,
            },
            ...response?.data,
          ],
        });
      })
      .catch((error: any) => { });
  };

  public selectedCro_Id = async (data: any) => {
    this.setState({ currentSalesPerson: data });
    this.props.dispatch(clearUsers());
    if (data !== 0) {
      this.props.dispatch(addUserAssigneeId(data));
      this.fetchData();
    } else {
      this.fetchData();
    }
  };

  public hasAndroidPermission = async () => {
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

  public generatecsv = async () => {
    if (
      this.props.users.fromDate.length === 0 ||
      this.props.users.toDate.length === 0
    ) {
      ToastAndroid.show(
        'Please select the date range',
        ToastAndroid.SHORT,
      );
      return;
    }

    const params: any = {
      from: this.props.users.fromDate,
      to: this.props.users.toDate,
    };

    if (this.props.users.filterType !== '') {
      params.userType = this.props.users.filterType;
    }

    this.setState({ isReportDownloading: true });

    try {

      const response = await http.get('/v1/users/report', {
        params,
      });

      const reportData = response?.data || [];

      if (!Array.isArray(reportData) || reportData.length === 0) {
        ToastAndroid.show('No data found', ToastAndroid.SHORT);
        return;
      }

      const headerString = Object.keys(reportData[0]).join(',') + '\n';

      const rows = reportData.map((item: any) => {
        return Object.values(item)
          .map(value => {
            const strValue = String(value ?? '').replace(/"/g, '""');
            return `"${strValue}"`;
          })
          .join(',');
      });

      const csvString = headerString + rows.join('\n');

      const fromDate = this.props.users.fromDate;
      const toDate = this.props.users.toDate;

      const pathToWrite =
        `${RNFetchBlob.fs.dirs.DownloadDir}/users_Report_${fromDate}_to_${toDate}.csv`;

      const granted = await this.hasAndroidPermission();


      if (!granted) {
        ToastAndroid.show(
          'Permission not granted',
          ToastAndroid.SHORT,
        );
        return;
      }

      await RNFetchBlob.fs.writeFile(
        pathToWrite,
        csvString,
        'utf8',
      );

      ToastAndroid.show(
        `File Downloaded Successfully`,
        ToastAndroid.LONG,
      );
    } catch (error: any) {

      ToastAndroid.show(
        error?.response?.data?.message ||
        error?.message ||
        'Download failed',
        ToastAndroid.SHORT,
      );
    } finally {
      this.setState({ isReportDownloading: false });
    }
  };



  public handleAssign = async () => {
    const ids = this.state.usersData.filter(item => item.selected === true);
    const idArray = ids.map((ids: any) => ids.id);
    const params = {
      user_ids: idArray,
      assignee_id: this.state.currentSalesPerson,
    };
    if (idArray.length === 0) {
      ToastAndroid.show('Please select the users', ToastAndroid.SHORT);
      return;
    }
    try {
      await http.put('/v1/users/bulkassign_cro', params);
      ToastAndroid.show(
        `${idArray.length} users assigned to ${this.state.salespersonname}`,
        ToastAndroid.SHORT,
      );
      this.syncUsers();
      this.setState({
        croassignment: false,
        usersData: this.state.usersData.map(item => ({
          ...item,
          selected: false,
        })),
      });
    } catch (error: any) {
      ToastAndroid.show(
        error.message || 'Assignment failed',
        ToastAndroid.SHORT,
      );
    }
  };

  public handleSelect = (item: any, index: any) => {
    const data = [...this.state.usersData];
    data[index].selected = !data[index].selected;
    this.setState({ usersData: data });
    const selectedIds = data.filter(item => item.selected === true);
    this.setState({ assignedCount: selectedIds.length });
  };

  public loadItem = (data: any) => {
    const msDiff =
      new Date(data.item.followup_time).getTime() - new Date().getTime();
    const isexpired = Math.floor(msDiff / (1000 * 60 * 60 * 24));
    const isCaseClosed = [
      'BT Completed',
      'DT Completed',
      'Consultation Completed',
      'NewFarm Completed',
      'Case Closed',
    ].includes(data.item.message_type);
    const avatar = USER_AVATAR_TYPE[data.item.type_of_user] || {
      text: 'UD',
      color: Color.type_requested,
    };

    const viewComments = () => {
      this.setState({ popUp: true, currentCommentUserId: data?.item?.id });
      this.fetchComments(data?.item?.id);

    };


    return (
      <View style={styles.listItemStyle}>
        <List style={{ marginRight: 14 }}>
          <ListItem
            avatar={true}
            onPress={
              this.state.croassignment
                ? this.handleSelect.bind(this, data.item, data.index)
                : this.gotoChatDetail.bind(this, data.item)
            }
            style={{
              backgroundColor:
                this.state.croassignment && data?.item.selected
                  ? '#69ff8e'
                  : null,
            }}>
            <Left style={{ alignSelf: 'center' }}>
              <TextAvatar
                backgroundColor={avatar.color}
                size={60}
                type={'circle'}>
                {avatar.text}
              </TextAvatar>
            </Left>
            <Body>
              <View style={{ flexDirection: 'row' }}>
                <View
                  style={{ flexDirection: 'column', width: horizontalScale(2) }}>
                  <Text numberOfLines={1} style={{ fontSize: 17 }}>
                    {CASE_TYPE[data.item.message_type]
                      ? `${CASE_TYPE[data.item.message_type]}_`
                      : ''}
                    {data.item.name === '' ? 'Unnamed' : data.item.name}
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{ fontSize: 15, color: 'green' }}>
                    {data.item.mobile_no}
                  </Text>
                  <View style={styles.assignContainer}>
                    {data?.item?.assigned_to !== null && (
                      <Image
                        source={require('../../../../assets/customer-service-headset.png')}
                        style={{
                          width: 15,
                          height: 15,
                          tintColor: 'green',
                          marginRight: 2,
                        }}
                      />
                    )}
                    <Text
                      note={true}
                      numberOfLines={1}
                      style={styles.asssignText}>
                      {data?.item?.assigned_to !== null &&
                        data?.item?.assigned_to}
                    </Text>
                  </View>

                  {this.props.authData.data.role === 'Admin' &&
                    data.item.assigned_to === null &&
                    !isCaseClosed && (
                      <Button
                        onPress={this.gotoProfessorList.bind(
                          this,
                          data.item.id,
                        )}
                        style={styles.assignButton}>
                        <Text style={{ fontSize: 9 }}>Assign To</Text>
                      </Button>
                    )}
                  {data.item.followup_time !== '' && (
                    <View
                      style={{
                        display: 'flex',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                        flexDirection: 'row',
                        marginTop: 3,
                      }}>

                      {(() => {
                        const isFuture = moment(data.item.followup_time).isAfter(moment());
                        const timeColor = isFuture ? 'blue' : 'grey';

                        return (
                          <>
                            <Image
                              source={require('../../../../assets/time.png')}
                              style={{
                                width: 17,
                                height: 17,
                                tintColor: timeColor,
                                marginRight: 2,
                              }}
                            />

                            <View>
                              <Text style={{ fontSize: 14, color: timeColor }}>
                                {moment(data.item.followup_time).format(
                                  DATE_AND_TIME,
                                )}
                              </Text>
                            </View>
                          </>
                        );
                      })()}
                    </View>
                  )}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      width: '140%',
                    }}>
                    {data.item.assigned_to !== null && !isCaseClosed && (
                      <Button
                        onPress={this.gotoProfessorList.bind(
                          this,
                          data.item.id,
                        )}
                        style={styles.assignButton}>
                        <Text style={{ fontSize: 9 }}>Reassign to</Text>
                      </Button>
                    )}
                    {data?.item?.cro_comments?.trim() ? (
                      <View
                        style={{
                          flexDirection: 'column',
                          paddingRight: horizontalScale(30),
                          marginTop: -15,
                        }}>
                        <TouchableOpacity onPress={viewComments}>
                          <View style={{ flexDirection: 'row', display: 'flex', alignSelf: 'flex-end' }}>
                            <Text
                              style={{
                                color: 'blue',
                                fontSize: 14,

                                marginRight: 5,


                              }}>
                              Comments
                            </Text>
                            <Image
                              source={require('../../../../assets/down.png')}
                              style={{
                                width: 13,
                                height: 13,
                                tintColor: 'blue',
                                marginRight: -5,
                                marginTop: 5,
                                alignSelf: 'flex-end',



                              }}
                            />
                          </View>
                        </TouchableOpacity>
                        <Text
                          numberOfLines={1}
                          style={
                            {
                              fontSize: 13,
                              marginTop: 5,
                              alignSelf: 'flex-end',
                            }
                          }>
                          {moment(data?.item?.commented_at).format(DATE_AND_TIME)}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
                <View
                  style={{
                    flexDirection: 'column',
                    width: horizontalScale(5),
                    paddingRight: horizontalScale(40),
                  }}>
                  <Text numberOfLines={2} style={styles.timeStyle}>
                    {moment(data.item.updated_at).fromNow()}
                  </Text>

                  <View
                    style={{
                      flexDirection: 'row',
                      padding: 2,
                      minHeight: 24,
                      justifyContent: 'flex-end',
                    }}>
                    {data?.item?.language?.length > 0 && (
                      <>
                        <Image
                          source={require('../../../../assets/translate.png')}
                          style={{
                            width: 20,
                            height: 20,
                            tintColor: 'green',
                            marginRight: 5,
                          }}
                        />
                        <Text style={{ color: 'green', fontSize: 13 }}>
                          {data?.item?.language}
                        </Text>
                      </>
                    )}
                  </View>
                </View>
              </View>
            </Body>
          </ListItem>
        </List>
      </View>
    );
  };

  public updateLastSync = (lastSync: any, count: any) => {
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: {
          text: `Total Leads: ${this.state.searchText ? this.state.usersData.length : count
            }`,
        },
        subtitle: {
          text: `Last synced on ${lastSync}`,
          fontSize: 10,
        },
      },
    });
  };

  public render() {
    const { users } = this.props;
    const isAdmin = this.props.authData.data.role === 'Admin';
    const {
      isPageLoading,
      isReportDownloading,
      searchText,
      toDatePickerVisible,
      fromDatePickerVisible,
      dateFilterVisible,
      fromDate1,
      toDate1,
      minimDate,
    } = this.state;

    return (
      <Root>
        {users.lastSync !== '' &&
          this.updateLastSync(users.lastSync, users.pagination.totalCount)}

        <View style={styles.searchViewStyle}>
          <View style={{ flex: 1 }}>
            <Item regular={true} style={styles.itemStyle}>
              <Input
                placeholder="Search by mobile number..."
                value={searchText}
                onChangeText={this.setSearchText.bind(this)}
                keyboardType={'number-pad'}
              />
              {searchText !== '' ? (
                <MaterialCommunityIcon
                  name="close"
                  size={28}
                  color={Color.primary}
                  style={{ marginRight: 8 }}
                  onPress={this.clearFilter.bind(this)}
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
        {dateFilterVisible && (
          <View style={styles.dateFilterContainer}>
            <View style={styles.inputWrap}>
              <Item regular={true} style={styles.filterDateItem}>
                <Input
                  placeholder="From Date"
                  disabled={true}
                  value={fromDate1}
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
              {fromDate1 !== '' && (
                <Item regular={true} style={styles.filterDateItem}>
                  <Input
                    placeholder="To Date"
                    disabled={true}
                    value={toDate1}
                  />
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
        {!this.state.croassignment && isAdmin && (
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
                this.setState({
                  salespersonname: selectedItem.name,
                  currentSalesPerson: selectedItem.id,
                });
                this.selectedCro_Id(selectedItem.id);
              }}
              defaultButtonText={'Select Cro'}
              buttonTextAfterSelection={(selectedItem: any) =>
                selectedItem.name
              }
              rowTextForSelection={(item: any) => item.name}
              buttonStyle={{
                width: '100%',
                height: 60,
                backgroundColor: '#FFF',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: 'lightgreen',
              }}
              buttonTextStyle={{ color: '#444', textAlign: 'left' }}
              renderDropdownIcon={(isOpened: any) => (
                <FontAwesome
                  name={isOpened ? 'chevron-up' : 'chevron-down'}
                  color={'#444'}
                  size={18}
                />
              )}
              dropdownIconPosition={'right'}
              renderCustomizedButtonChild={(selectedItem: any) => (
                <View>
                  <Text style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                    {this.props.authData.data.web_admin_role === 'SM'
                      ? this.state.salespersonname !== ''
                        ? this.state.salespersonname
                        : 'Select FSO'
                      : this.state.salespersonname !== ''
                        ? this.state.salespersonname
                        : 'Select Cro'}
                  </Text>
                </View>
              )}
              dropdownStyle={{ backgroundColor: '#EFEFEF' }}
              rowStyle={{
                backgroundColor: '#EFEFEF',
                borderBottomColor: '#C5C5C5',
              }}
              rowTextStyle={{ color: '#444', textAlign: 'left' }}
              renderCustomizedRowChild={(item: any) => (
                <View>
                  <Text>{item.name}</Text>
                </View>
              )}
            />
          </View>
        )}
        <View
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'center',
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          <TouchableOpacity
            onPress={() => this.handleOpen('open')}
            style={{
              backgroundColor:
                this.state.selectedButton === 'open' ? 'green' : 'gray',
              marginRight: 5,
              marginBottom: this.state.dateFilterVisible ? 20 : 7,
              marginTop: 10,
              width: '30%',
              height: 40,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 5,
            }}>
            <Text style={{ fontSize: 16, textAlign: 'center', color: 'white' }}>
              Open
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => this.handleClose('close')}
            style={{
              backgroundColor:
                this.state.selectedButton === 'close' ? 'green' : 'gray',
              marginRight: 5,
              marginBottom: this.state.dateFilterVisible ? 20 : 7,
              width: '30%',
              height: 40,
              justifyContent: 'center',
              alignItems: 'center',
              borderRadius: 5,
              marginTop: 10,
            }}>
            <Text style={{ fontSize: 16, textAlign: 'center', color: 'white' }}>
              Closed
            </Text>
          </TouchableOpacity>
        </View>

        {this.state.croassignment && (
          <View
            style={{
              flexDirection: 'column',
              width: '100%',
              height: this.state.salespersonname === '' ? '10%' : '15%',
              alignItems: 'center',
              paddingLeft: 15,
              paddingRight: 20,
              paddingTop: 5,
            }}>
            <SelectDropdown
              data={this.state.cro}
              onSelect={(selectedItem: any, index: any) => {
                this.setState({
                  salespersonname: selectedItem.name,
                  currentSalesPerson: selectedItem.id,
                });
              }}
              defaultButtonText={'Select Cro'}
              buttonTextAfterSelection={(selectedItem: any) =>
                selectedItem.name
              }
              rowTextForSelection={(item: any) => item.name}
              buttonStyle={{
                width: '100%',
                height: 60,
                backgroundColor: '#FFF',
                borderRadius: 8,
                borderWidth: 1,
                borderColor: 'lightgreen',
              }}
              buttonTextStyle={{ color: '#444', textAlign: 'left' }}
              renderDropdownIcon={(isOpened: any) => (
                <FontAwesome
                  name={isOpened ? 'chevron-up' : 'chevron-down'}
                  color={'#444'}
                  size={18}
                />
              )}
              dropdownIconPosition={'right'}
              renderCustomizedButtonChild={(selectedItem: any) => (
                <View>
                  <Text style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                    {this.state.salespersonname || 'Select Cro'}
                  </Text>
                </View>
              )}
              dropdownStyle={{ backgroundColor: '#EFEFEF' }}
              rowStyle={{
                backgroundColor: '#EFEFEF',
                borderBottomColor: '#C5C5C5',
              }}
              rowTextStyle={{ color: '#444', textAlign: 'left' }}
              renderCustomizedRowChild={(item: any) => (
                <View>
                  <Text>{item.name}</Text>
                </View>
              )}
            />
            {this.state.salespersonname !== '' && (
              <TouchableOpacity onPress={this.handleAssign}>
                <View
                  style={{
                    flexDirection: 'row',
                    backgroundColor: 'green',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginTop: '3%',
                    borderRadius: 10,
                    width: horizontalScale(1.1),
                    height: '50%',
                  }}>
                  <Text
                    style={{ color: '#fff', fontSize: 17, fontWeight: '800' }}>
                    Assign [{this.state.assignedCount}]
                  </Text>
                </View>
              </TouchableOpacity>
            )}
          </View>
        )}
        <Container >
          {isPageLoading && <PageLoader />}
          {!isPageLoading && this.state?.usersData?.length > 0 && (
            <View>
              <List style={styles.listStyle}>
                <FlatList
                  data={this.state.usersData}
                  renderItem={this.loadItem}
                  keyExtractor={item => item.id.toString()}
                  onEndReached={this.loadMore}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    this.props?.users?.pagination?.isLastPage ? null : (
                      <ActivityIndicator size="small" color="#0000ff" />
                    )
                  }
                />
              </List>
            </View>
          )}
          <Modal animationType="slide" visible={this.state.popUp} transparent>
            <View
              style={{
                justifyContent: 'flex-start',
                alignItems: 'center',
                marginTop: verticalScale(2),
                height: verticalScale(2),
                paddingTop: verticalScale(50),
                backgroundColor: '#eeffeb',
                borderWidth: 1,
                borderTopLeftRadius: 30,
                borderTopRightRadius: 30,
                borderColor: 'green',
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  width: '100%',
                  paddingRight: horizontalScale(20),
                  paddingLeft: horizontalScale(20),
                }}>
                <Text>CRO Comments</Text>
                <TouchableOpacity
                  onPress={() => this.setState({ popUp: false, allComments: [] })}>
                  <Icon name="caret-down" size={20} />
                </TouchableOpacity>
              </View>

              <View
                style={{
                  flexDirection: 'column',
                  justifyContent: 'flex-start',
                  height: verticalScale(2.5),
                  width: horizontalScale(1.07),
                  marginTop: 20,
                  backgroundColor: '#fff',
                  paddingLeft: horizontalScale(20),
                  paddingTop: verticalScale(50),
                }}>

                {/* Loading state */}
                {this.state.commentsLoading && (
                  <ActivityIndicator size="small" color="#0000ff" />
                )}

                {/* Comments list */}
                <ScrollView>
                  {!this.state.commentsLoading && this.state.allComments.length > 0
                    ? this.state.allComments.map((comment: any, index: number) => (
                      <View
                        key={index}
                        style={{
                          marginBottom: 12,
                          paddingBottom: 10,
                          borderBottomWidth: 1,
                          borderBottomColor: '#e0e0e0',
                        }}>
                        <Text style={{ fontSize: 14, color: '#333' }}>
                          {comment?.data?.cro_comments}
                        </Text>
                        {comment.updated_at && (
                          <Text style={{ fontSize: 11, color: 'grey', marginTop: 4 }}>
                            {moment(comment.updated_at).format(DATE_AND_TIME)}
                          </Text>
                        )}
                      </View>
                    ))
                    : !this.state.commentsLoading && (
                      <Text style={{ color: 'grey' }}>No comments found.</Text>
                    )}
                </ScrollView>

              </View>
            </View>
          </Modal>
          {/* {isAdmin && (
            <TouchableOpacity
              style={[
                styles.fabButton1,
                {
                  backgroundColor: !this.state.croassignment
                    ? Color.primaryButton
                    : 'red',
                },
              ]}
              onPress={() =>
                this.setState({croassignment: !this.state.croassignment})
              }>
              <MaterialIcons
                name="assignment-ind"
                size={32}
                color={Color.secondary}
              />
            </TouchableOpacity>
          )} */}
          <TouchableOpacity
            style={styles.fabButton}
            onPress={this.handleActionSheet}>
            <MaterialCommunityIcon
              name={
                this.props.users.filterType === ''
                  ? 'filter-outline'
                  : 'filter-remove-outline'
              }
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity>
          {!isPageLoading && this.state.usersData.length <= 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>{NO_LEADS}</Text>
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
    users: state.users,
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(UsersList);