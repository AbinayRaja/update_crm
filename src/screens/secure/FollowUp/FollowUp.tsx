import React, { Component } from 'react';
import { Input, Item, Root, View } from 'native-base';
import {
  FlatList,
  Text,
  Modal,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
  Image,
  Linking,
  ActivityIndicator,
  Clipboard,
  ScrollView,
} from 'react-native';
import { Color } from '../../../../src/styles';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import styles from './StyleSheet';
import moment from 'moment';
import SelectDropdown from 'react-native-select-dropdown';
import { http, http1 } from '../../../lib/http';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { Navigation } from 'react-native-navigation';
import { connect } from 'react-redux';
import PageLoader from '../../../../src/components/PageLoader';
import AntDesign from 'react-native-vector-icons/AntDesign';
import farmer from '../../../assets/game-icons_farmer.png';
import DatePicker from 'react-native-date-picker';
import { ComponentIds } from '../../../constants';
import { layouts } from '../../../navigation';
import {
  addAssigneeId,
  addFromDate,
  addToDate,
  addFilterType,
  addFilterStatus,
} from '../../../redux/actions/FollowUp/FiterData';
import { fetchFollowupsData } from './FollowUp.actions';
import { clearFollowUp } from './../../../redux/actions/FollowUp/ClearFollow';
import { StateType } from './FollowUp';
import { CASE_STATUS, DATE_FORMAT, FILTER_FOLLOWUPS, FILTER_STATUS, FILTER_TYPE, LOCAL_FILTERS, NO_FOLLOWUP, SELECT_ALL, STATUS } from '../../../constants/constant';

import Ionicons from 'react-native-vector-icons/Ionicons';



class FollowUp extends Component<any, StateType> {
  navigationListener: any;
  _isLoadingMore: boolean = false;
  _endReachedTimeout: any = null;

  constructor(props: any) {
    super(props);
    this.state = {
      isFSO:
        props?.authData?.data?.web_admin_role === 'SM' ||
        props?.authData?.data?.web_admin_role === 'FSO' ||
        props?.authData?.data?.web_admin_role === 'Admin',
      dataTime: 'This Week',
      total: 0,
      open: false,
      fromDate: moment().startOf('isoWeek').format(DATE_FORMAT),
      toDate: moment().endOf('isoWeek').format(DATE_FORMAT),
      fromDateVisible: false,
      toDateVisible: false,
      apiTotal: 0,
      page: 1,
      isRefreshing: false,
      cro: [{ id: 0, name: 'All' }],
      croNames: [],
      selectedFollowupType: '',
      followUpTypes: [],
      detailUser: [],
      showAddFollowup: false,
      date: new Date(),
      formData: {
        mobileNo: '',
        name: '',
        location: '',
        pincode: '',
        user_type: '',
        user_id: null,
      },
      loading: false,
      loadingMore: false,
      currentSalesPerson: 0,
      CroPerson: null,
      cropersonName: '',
      filteredData: [],
      salespersonName: SELECT_ALL,
      selectedFilter: '',
      selectedTypeFilter: '',
      modalVisible: false,
      error: false,
      skip: 1,
      hasMore: true,
      isPageLoading: false,
      searchMobile: '',
      activeSection: '',
    };
  }

  componentDidMount() {
    this.getCros();
    this.getCrosNames();
    this.followUpType();
    this.getfollowups();
    this.setupNavigationButtons();
    this.props.dispatch(addFilterStatus(null));
    this.props.dispatch(addFilterType(null));
  }

  componentDidUpdate(prevProps: any, prevState: any) {

    const filterChanged = prevState.detailUser !== this.state.detailUser;

    if (filterChanged) {
      this.getFilterData();
    }

    const titleShouldUpdate =
      !this.state.isPageLoading &&
      (prevState.total !== this.state.total ||
        prevState.dataTime !== this.state.dataTime);

    if (titleShouldUpdate) {
      this.updateNavigationTitle();
    }
  }

  componentWillUnmount() {
    if (this.navigationListener) {
      this.navigationListener.remove();
    }
    if (this._endReachedTimeout) {
      clearTimeout(this._endReachedTimeout);
    }
  }

  updateNavigationTitle = () => {
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: {
          text: `${this.state.dataTime || 'This Week'} : ${this.state.total}`,
        },
      },
    });
  };

  setupNavigationButtons = () => {
    AntDesign.getImageSource('sync', 22, 'white').then(() => {
      const adminAccessRight = [
        { id: 'followup_custom', text: 'Custom', color: Color.secondary, showAsAction: 'never' },
        { id: 'followup_month', text: 'This Month', color: Color.secondary, showAsAction: 'never' },
        { id: 'followup_week', text: 'This Week', color: Color.secondary, showAsAction: 'never' },
        { id: 'followup_tomorrow', text: 'Tomorrow', color: Color.secondary, showAsAction: 'never' },
        { id: 'followup_today', text: 'Today', color: Color.secondary, showAsAction: 'never' },
      ];
      Navigation.mergeOptions(this.props.componentId, {
        topBar: { rightButtons: adminAccessRight },
      });
    });

    this.navigationListener =
      Navigation.events().registerNavigationButtonPressedListener(
        ({ buttonId }) => {
          let newFromDate = this.state.fromDate;
          let newToDate = this.state.toDate;
          let newDataTime = this.state.dataTime;

          switch (buttonId) {
            case 'followup_today':
              newDataTime = 'Today';
              newFromDate = moment().format(DATE_FORMAT);
              newToDate = moment().format(DATE_FORMAT);
              break;
            case 'followup_tomorrow':
              newDataTime = 'Tomorrow';
              newFromDate = moment().add(1, 'day').format(DATE_FORMAT);
              newToDate = moment().add(1, 'day').format(DATE_FORMAT);
              break;
            case 'followup_week':
              newDataTime = 'This Week';
              newFromDate = moment().startOf('isoWeek').format(DATE_FORMAT);
              newToDate = moment().endOf('isoWeek').format(DATE_FORMAT);
              break;
            case 'followup_month':
              newDataTime = 'This Month';
              newFromDate = moment().startOf('month').format(DATE_FORMAT);
              newToDate = moment().endOf('month').format(DATE_FORMAT);
              break;
            case 'followup_custom':
              this.setState({ fromDateVisible: true });
              return;
          }

          this.setState(
            { dataTime: newDataTime, fromDate: newFromDate, toDate: newToDate, page: 1 },
            () => this.getfollowups(),
          );
        },
      );
  };

  resetLoadingMore = () => {
    this._isLoadingMore = false;
    this._endReachedTimeout = null;
  };

  getfollowups = async (isLoadMore = false, isRefresh = false) => {
    const { page, detailUser, searchMobile } = this.state;

    this.setState({
      isPageLoading: !isLoadMore && !isRefresh,
      loadingMore: isLoadMore,
      isRefreshing: isRefresh,
    });

    if (!isLoadMore) {
      await this.props.dispatch(addFromDate(this.state.fromDate));
      await this.props.dispatch(addToDate(this.state.toDate));
    }

    if (this.state.currentSalesPerson !== 0) {
      await this.props.dispatch(addAssigneeId(this.state.currentSalesPerson));
    }

    try {
      const response: any = await this.props.dispatch(
        fetchFollowupsData(page, searchMobile),
      );

      const newData = response?.data || [];
      const totalCount = response?.total_count || 0;
      const mergedData = isLoadMore ? [...detailUser, ...newData] : newData;
      const hasMore = newData.length > 0 && mergedData.length < totalCount;

      this.setState(
        {
          detailUser: mergedData,
          total: totalCount,
          apiTotal: totalCount,
          loadingMore: false,
          isRefreshing: false,
          isPageLoading: false,
          hasMore,
        },
        this.resetLoadingMore,
      );
    } catch {
      this.setState(
        { loadingMore: false, isRefreshing: false, isPageLoading: false, hasMore: false },
        this.resetLoadingMore,
      );
    }
  };

  getCros = async () => {
    try {
      const response = await http.get('/v1/team_members', {
        params: { page: 1, perPage: 100 },
      });
      this.setState({ cro: [{ id: 0, name: SELECT_ALL }, ...response?.data] });
    } catch (error) {
    }
  };

  getCrosNames = async () => {
    try {
      const response = await http.get('/v1/team_members', {
        params: { page: 1, perPage: 100 },
      });
      this.setState({ croNames: response?.data });
    } catch (error) {
    }
  };

  followUpType = async () => {
    try {
      const response = await http1.get('v1/admin/status/type/followup_type');
      const data = response.data?.map((e: any) => e.title) || [];
      this.setState({ followUpTypes: data }, () => this.getFilterData());
    } catch (err) {
    } finally {
      this.setState({ loading: false });
    }
  };


  getFilterData = () => {
    const {
      detailUser,
      currentSalesPerson,
      apiTotal,
    } = this.state;

    const filtered = detailUser?.filter(item => {
      if (currentSalesPerson !== 0 && item.assignee_id !== currentSalesPerson) {
        return false;
      }
      return true;
    });

    this.setState({ filteredData: filtered, total: apiTotal });
  };


  applySelectedFilter = async (filter: string, section: string) => {
    const isAll = filter === '' || filter === SELECT_ALL;

    if (section === 'status') {
      await this.props.dispatch(addFilterStatus(isAll ? null : filter));
    } else {
      await this.props.dispatch(addFilterType(isAll ? null : filter));
    }

    this.setState({ page: 1 }, () => this.getfollowups());
  };

  handleFromDate = (date: Date) => {
    const formatted = moment(date).format(DATE_FORMAT);
    this.setState({
      fromDate: formatted,
      fromDateVisible: false,
      toDateVisible: true,
    });
  };

  handleToDate = async (date: Date) => {
    const formatted = moment(date).format(DATE_FORMAT);
    this.setState(
      {
        toDate: formatted,
        fromDateVisible: false,
        toDateVisible: false,
        dataTime: 'Custom',
        page: 1,
      },
      async () => {
        await this.props.dispatch(addFromDate(this.state.fromDate));
        await this.props.dispatch(addToDate(formatted));
        if (this.state.currentSalesPerson !== 0) {
          await this.props.dispatch(addAssigneeId(this.state.currentSalesPerson));
        }
        this.getfollowups();
      },
    );
  };

  handleNextFollowUp = async (formData: any) => {
    const { selectedFollowupType, date, CroPerson } = this.state;

    if (!selectedFollowupType || !date) {
      ToastAndroid.show('Please fill all required fields.', ToastAndroid.SHORT);
      return;
    }

    this.setState({ loading: true });

    const assigneeId = ['SM', 'CRM', 'Admin'].includes(
      this.props?.authData?.data?.web_admin_role,
    )
      ? CroPerson
      : this.props?.authData?.data?.id;

    const params = {
      assignee_id: assigneeId,
      followup_time: date.toISOString(),
      followup_type: selectedFollowupType,
      user_id: formData?.user_id,
    };

    try {
      await http1.post('v1/admin/followups', params);
      ToastAndroid.show('Follow-up created successfully!', ToastAndroid.SHORT);
      this.setState(
        {
          showAddFollowup: false,
          formData: {
            mobileNo: '',
            name: '',
            location: '',
            pincode: '',
            user_type: '',
            user_id: null,
          },
          selectedFollowupType: '',
          date: new Date(),
          CroPerson: null,
          cropersonName: '',
          page: 1,
        },
        () => this.getfollowups(),
      );
    } catch (err: any) {
      ToastAndroid.show(
        err.response?.data?.message || 'Unable to create follow-up.',
        ToastAndroid.SHORT,
      );
    } finally {
      this.setState({ loading: false });
    }
  };

  setAndCheckMobileNo = async (numb: string) => {
    this.setState((prev: any) => ({
      formData: { ...prev.formData, mobileNo: numb },
    }));

    if (numb.length === 10) {
      try {
        const response = await http.get(`/v1/users/mobile/+91${numb}`);
        if (response) {
          ToastAndroid.show('User already exists', ToastAndroid.LONG);
          this.setState((prev: any) => ({
            formData: {
              ...prev.formData,
              name: response?.name || '',
              location: response?.location || '',
              pincode: response?.pincode || '',
              user_type: response?.user_type || '',
              user_id: response?.id,
            },
          }));
        }
      } catch {
        ToastAndroid.show('Check the Mobile Number', ToastAndroid.LONG);
      }
    }
  };

  mergeFunction = (item: any, componentId: string) => {
    Navigation.push(componentId, {
      component: {
        name: 'FollowDetail',
        passProps: {
          item,
          webAdminRole: this.props?.authData?.data?.web_admin_role,
          onRefresh: () => this.getfollowups(),
        },
        options: { topBar: { title: { text: 'View Followup' } } },
      },
    });
  };

  gotoUserPage = (mobile_no: string) => {
    http
      .get(`/v1/users/mobile/${mobile_no}`)
      .then(response => {
        Navigation.push(this.props.componentId, {
          component: {
            name: 'UserDetail',
            options: {
              topBar: {
                title: { text: response?.name },
                subtitle: { text: mobile_no },
              },
            },
            passProps: { UserDetail: response?.name },
          },
        });
      })
      .catch(() =>
        ToastAndroid.show('Failed to fetch user details', ToastAndroid.SHORT),
      );
  };

  handleCaseList = (item: any) => {
    if (!item) return;
    const addCaseLayout: any = {
      ...layouts.ViewPage,
      component: {
        ...layouts.ViewPage.component,
        passProps: {
          ViewPage: {
            isDeal: false,
            webAdminRole: this.props?.authData?.data?.web_admin_role,
            userDetails: {
              id: item?.ref_id,
              mobile_no: item?.user?.mobile_no || '',
              name: item?.user?.name || '',
              location: item?.user?.location || '',
              pincode: item?.user?.pincode || '',
              age: item?.user?.age || 0,
              gender: item?.user?.gender || '',
              user_type: item?.user?.user_type || '',
            },
          },
        },
        options: {
          topBar: { title: { text: `View Case: ${item?.ref_id}` } },
        },
      },
    };
    Navigation.push(ComponentIds.FollowUp, addCaseLayout);
  };


  handleOnEndReached = () => {
    if (this._endReachedTimeout) return;
    if (this._isLoadingMore) return;

    const { hasMore, searchMobile } = this.state;
    if (!hasMore) return;

    if (searchMobile && searchMobile.length === 10) return;

    this._isLoadingMore = true;
    this._endReachedTimeout = setTimeout(() => {
      this._endReachedTimeout = null;
    }, 500);

    this.setState(
      prev => ({ page: prev.page + 1 }),
      () => this.getfollowups(true),
    );
  };

  handleRefresh = () => {
    this._isLoadingMore = false;
    if (this._endReachedTimeout) {
      clearTimeout(this._endReachedTimeout);
      this._endReachedTimeout = null;
    }
    this.setState({ page: 1 }, () => this.getfollowups(false, true));
  };

  renderItem = ({ item }: any) => (
    <TouchableOpacity
      onPress={() => this.mergeFunction(item, this.props.componentId)}>
      <View
        style={{
          padding: 15,
          marginVertical: 8,
          backgroundColor: '#f9f9f9',
          borderRadius: 10,
          borderWidth: 1,
          borderColor: '#ddd',
          height: 235,
        }}>
        <View style={styles.userDetailsContainer}>
          <View style={styles.rowContainer}>
            <TouchableOpacity
              onPress={() => this.gotoUserPage(item?.user?.mobile_no)}>
              <View style={styles.rowItem}>
                <MaterialIcons name="person" style={styles.userIcon} />
                <Text style={styles.phone}>{item?.user?.name}</Text>
              </View>
            </TouchableOpacity>
            <View style={styles.rowItem}>
              <MaterialIcons name="call" style={styles.userIcon} />
              <TouchableOpacity
                onLongPress={() => {
                  if (item.user.mobile_no) {
                    Clipboard.setString(String(item.user.mobile_no).trim());
                    ToastAndroid.show('Copied!', ToastAndroid.SHORT);
                  }
                }}
                onPress={() =>
                  Linking.openURL(`tel:${item?.user?.mobile_no}`)
                }>
                <Text style={styles.phone}>{item.user.mobile_no}</Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.rowContainer}>
            <View style={styles.rowItem}>
              {item.followup_type === 'Case Status Followup' ? (
                <>
                  <MaterialIcons name="assessment" style={styles.userIcon} />
                  <Text
                    style={[styles.value, { textDecorationLine: 'underline' }]}
                    onPress={() => this.handleCaseList(item)}>
                    {item.ref_id}
                  </Text>
                </>
              ) : (
                <>
                  <MaterialIcons name="location-on" style={styles.userIcon} />
                  <Text style={styles.value}>{item.user.location}</Text>
                </>
              )}
            </View>
            <View style={styles.rowItem}>
              <Image source={farmer} style={styles.userTypeIcon} />
              <Text style={styles.userTypeText}>{item.user.user_type}</Text>
            </View>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 15 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Followup Type</Text>
            <Text style={{ fontSize: 16 }}>{item.followup_type}</Text>
          </View>
          <View style={{ flex: 1, alignItems: 'flex-end' }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Followup Time</Text>
            <Text style={{ color: 'green', fontSize: 16 }}>
              {moment(item.followup_time).format('DD-MM-YY HH:mm')}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingTop: 15 }}>
          {item.completed_at !== '' ? (
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', paddingBottom: 5 }}>
                <Text style={{ fontSize: 16, fontWeight: 'bold' }}>Completed</Text>
                <Text style={{ fontSize: 16, color: 'green', marginLeft: 10 }}>✅</Text>
              </View>
              <Text style={{ fontSize: 16 }}>
                {moment(item.completed_at).format('DD-MM-YY HH:mm')}
              </Text>
            </View>
          ) : (
            <Text
              style={{
                backgroundColor:
                  item.followup_time && new Date(item.followup_time) < new Date()
                    ? '#ff6b6b'
                    : 'green',
                paddingVertical: 12,
                paddingHorizontal: 15,
                color: '#fff',
                borderRadius: 5,
                textAlign: 'center',
              }}>
              Mark As Complete
            </Text>
          )}
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ fontWeight: 'bold', fontSize: 16 }}>Created On</Text>
            <Text style={{ fontSize: 16 }}>
              {moment(item.created_at).format('DD-MM-YY HH:mm')}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  renderFooter = () => {
    const { loadingMore, hasMore } = this.state;
    if (!loadingMore || !hasMore) return null;
    return (
      <View style={{ padding: 20, alignItems: 'center' }}>
        <ActivityIndicator size="small" color="#000" />
        <Text>Loading more...</Text>
      </View>
    );
  };

  render() {
    const {
      loading,
      loadingMore,
      fromDate,
      toDate,
      fromDateVisible,
      toDateVisible,
      cro,
      salespersonName,
      isFSO,
      filteredData,
      dataTime,
      modalVisible,
      selectedFilter,
      selectedTypeFilter,
      followUpTypes,
      showAddFollowup,
      cropersonName,
      formData,
      croNames,
      selectedFollowupType,
      error,
      open,
      date,
      isPageLoading,
      searchMobile,
    } = this.state;


    const statusOptions = LOCAL_FILTERS;
    const typeOptions = [SELECT_ALL, ...followUpTypes.filter((t: string) => t !== CASE_STATUS)];
    return (
      <Root>
        {(loading || isPageLoading) && !loadingMore ? (
          <PageLoader />
        ) : (
          <View style={{ backgroundColor: '#eff1f6', flex: 1 }}>
            <View style={{ padding: 10, backgroundColor: 'white' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <TextInput
                  placeholder="Search by Mobile Number"
                  style={{
                    flex: 1,
                    backgroundColor: '#fff',
                    borderWidth: 1,
                    borderColor: 'lightgreen',
                    borderRadius: 8,
                    paddingHorizontal: 10,
                    paddingVertical: 10,
                  }}
                  keyboardType="numeric"
                  value={searchMobile}
                  onChangeText={text => {
                    let cleaned = text.replace(/\D/g, '');
                    if (cleaned.startsWith('91') && cleaned.length > 10) {
                      cleaned = cleaned.slice(-10);
                    }
                    this.setState({ searchMobile: cleaned, page: 1 }, () => {
                      if (cleaned.length === 10 || cleaned.length === 0) {
                        this.getfollowups();
                      }
                    });
                  }}
                />
                {searchMobile !== '' ? (
                  <MaterialCommunityIcon
                    name="close"
                    size={28}
                    color={Color.primary}
                    style={{ position: 'absolute', right: 75 }}
                    onPress={() => {
                      this.setState({ searchMobile: '', page: 1 }, () =>
                        this.getfollowups(),
                      );
                    }}
                  />
                ) : (
                  <MaterialIcons
                    name="search"
                    size={28}
                    color={Color.primary}
                    style={{
                      position: 'absolute', right: 75,
                    }}
                  />
                )}
                <TouchableOpacity
                  onPress={() => this.setState({ modalVisible: true, activeSection: 'status' })}
                  style={[styles.iconWrapper]}>
                  <Ionicons name="filter" color="green" size={28} />
                  <Text style={styles.iconLabel}>Status</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.dateFilterContainer}>
                <View style={styles.inputWrap}>
                  <Item regular style={styles.filterDateItem}>
                    <Input placeholder="From Date" disabled value={fromDate} />
                    <MaterialIcons
                      name="date-range"
                      style={styles.filterDateIcon}
                      onPress={() => this.setState({ fromDateVisible: true })}
                    />
                    <DateTimePickerModal
                      isVisible={fromDateVisible}
                      mode="date"
                      onConfirm={this.handleFromDate}
                      onCancel={() => this.setState({ fromDateVisible: false })}
                    />
                  </Item>
                </View>
                <View style={styles.inputWrap}>
                  <Item regular style={styles.filterDateItem}>
                    <Input placeholder="To Date" disabled value={toDate} />
                    <MaterialIcons
                      name="date-range"
                      style={styles.filterDateIcon}
                      onPress={() => this.setState({ toDateVisible: true })}
                    />
                    <DateTimePickerModal
                      isVisible={toDateVisible}
                      mode="date"
                      onConfirm={this.handleToDate}
                      onCancel={() => this.setState({ toDateVisible: false })}
                    />
                  </Item>
                </View>
              </View>
            </View>

            {['CRM', 'SM', 'Admin'].includes(
              this.props?.authData?.data?.web_admin_role,
            ) && (
                <View style={{ padding: 10, backgroundColor: 'white', marginTop: -10 }}>
                  <SelectDropdown
                    data={cro}
                    onSelect={selectedItem =>
                      this.setState(
                        {
                          salespersonName: selectedItem.name,
                          currentSalesPerson: selectedItem.id,
                          page: 1,
                        },
                        () => {
                          if (selectedItem.id === 0) {
                            this.props.dispatch(clearFollowUp());
                          } else {
                            this.props.dispatch(addAssigneeId(selectedItem.id));
                          }
                          this.getfollowups();
                        },
                      )
                    }
                    defaultValueByIndex={0}
                    defaultButtonText="All"
                    buttonTextAfterSelection={selectedItem => selectedItem.name}
                    rowTextForSelection={item => item.name}
                    buttonStyle={styles.dropdown1BtnStyle}
                    buttonTextStyle={styles.dropdown1BtnTxtStyle}
                    renderDropdownIcon={isOpened => (
                      <FontAwesome
                        name={isOpened ? 'chevron-up' : 'chevron-down'}
                        color="#444"
                        size={18}
                      />
                    )}
                    dropdownIconPosition="right"
                    renderCustomizedButtonChild={() => (
                      <Text style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                        {salespersonName}
                      </Text>
                    )}
                    dropdownStyle={styles.dropdown1DropdownStyle}
                    rowStyle={styles.dropdown1RowStyle}
                    rowTextStyle={styles.dropdown1RowTxtStyle}
                  />
                </View>
              )}

            <View style={{ flex: 1, backgroundColor: 'white', marginTop: -10 }}>
              {filteredData.length > 0 ? (
                <FlatList
                  data={filteredData}
                  keyExtractor={(item, index) => `${item?.id}-${index}`}
                  renderItem={this.renderItem}
                  onEndReachedThreshold={0.1}
                  onEndReached={this.handleOnEndReached}
                  refreshing={this.state.isRefreshing}
                  onRefresh={this.handleRefresh}
                  ListFooterComponent={this.renderFooter}
                  contentContainerStyle={{ padding: 10, paddingBottom: 140 }}
                />
              ) : (
                <Text style={{ color: 'red', textAlign: 'center', marginTop: 70 }}>
                  {NO_FOLLOWUP} {selectedFilter}
                </Text>
              )}
            </View>

            <TouchableOpacity
              style={styles.fabButton}
              onPress={() => this.setState({ showAddFollowup: true })}>
              <MaterialCommunityIcon name="plus" size={38} color={Color.secondary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.fabButton1}
              onPress={() => this.setState({ modalVisible: true, activeSection: 'type' })}>
              <MaterialCommunityIcon
                name={
                  selectedFilter === '' ? 'filter-outline' : 'filter-remove-outline'
                }
                size={38}
                color="white"
              />
            </TouchableOpacity>

            {/* Filter Modal */}
            <Modal
              animationType="slide"
              transparent={true}
              visible={modalVisible}
              onRequestClose={() => this.setState({ modalVisible: false })}>
              <View style={styles.modalOverlay}>
                <View style={styles.bottomSheet}>
                  <View style={styles.headerLine} />
                  <Text style={styles.title}>
                    {this.state.activeSection === STATUS ? FILTER_STATUS : FILTER_TYPE}
                  </Text>

                  {this.state.activeSection === STATUS ? (
                    <>
                      {statusOptions.map((item, i) => {
                        const filterValue = item === 'All' ? '' : item;
                        const isSelected = this.state.selectedFilter === filterValue;
                        return (
                          <TouchableOpacity
                            key={`status-${i}`}
                            onPress={() => {
                              this.setState(
                                { selectedFilter: filterValue, modalVisible: false, page: 1 },
                                () => this.applySelectedFilter(filterValue, 'status'),
                              );
                            }}
                            style={styles.option}>
                            <View style={styles.radioContainer}>
                              <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                                {isSelected && <View style={styles.radioInner} />}
                              </View>
                              <Text style={styles.optionText}>{item}</Text>
                            </View>
                          </TouchableOpacity>
                        );
                      })}
                    </>
                  ) : (
                    <>

                      <ScrollView style={{ maxHeight: 300 }}>
                        {typeOptions.map((item: string, i: number) => {
                          const filterValue = item === SELECT_ALL ? '' : item;
                          const isSelected = this.state.selectedTypeFilter === filterValue;
                          return (
                            <TouchableOpacity
                              key={`type-${i}`}
                              onPress={() => {
                                this.setState(
                                  { selectedTypeFilter: filterValue, modalVisible: false, page: 1 },
                                  () => this.applySelectedFilter(filterValue, 'type'),
                                );
                              }}
                              style={styles.option}>
                              <View style={styles.radioContainer}>
                                <View style={[styles.radioOuter, isSelected && styles.radioOuterSelected]}>
                                  {isSelected && <View style={styles.radioInner} />}
                                </View>
                                <Text style={styles.optionText}>{item}</Text>
                              </View>
                            </TouchableOpacity>
                          );
                        })}
                      </ScrollView>
                    </>
                  )}

                </View>
              </View>
            </Modal>

            {showAddFollowup && (
              <Modal>
                <View style={{ marginTop: 10, width: '100%', padding: 10 }}>
                  <View style={{ marginTop: -25, width: '100%' }}>
                    <View style={styles.container}>
                      <Text
                        style={{
                          textAlign: 'center',
                          fontSize: 16,
                          fontWeight: 'bold',
                          backgroundColor: 'green',
                          padding: 10,
                          color: '#fff',
                          width: '120%',
                          marginTop: 10,
                        }}>
                        Add Followup
                      </Text>

                      {['SM', 'CRM'].includes(
                        this.props?.authData?.data?.web_admin_role,
                      ) && (
                          <View
                            style={{
                              backgroundColor: 'white',
                              justifyContent: 'center',
                              alignItems: 'center',
                              marginTop: 10,
                            }}>
                            <SelectDropdown
                              data={croNames}
                              onSelect={selectedItem =>
                                this.setState({
                                  cropersonName: selectedItem.name,
                                  CroPerson: selectedItem.id,
                                })
                              }
                              defaultButtonText={isFSO ? 'Select All FSO' : 'Select All Cro'}
                              buttonTextAfterSelection={selectedItem => selectedItem.name}
                              rowTextForSelection={item => item.name}
                              buttonStyle={styles.dropdown1BtnStyle}
                              buttonTextStyle={styles.dropdown1BtnTxtStyle}
                              renderDropdownIcon={isOpened => (
                                <FontAwesome
                                  name={isOpened ? 'chevron-up' : 'chevron-down'}
                                  color="#444"
                                  size={18}
                                />
                              )}
                              dropdownIconPosition="right"
                              renderCustomizedButtonChild={() => (
                                <Text style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                                  {cropersonName || (isFSO ? 'Select All FSO' : 'Select All Cro')}
                                </Text>
                              )}
                              dropdownStyle={styles.dropdown1DropdownStyle}
                              rowStyle={styles.dropdown1RowStyle}
                              rowTextStyle={styles.dropdown1RowTxtStyle}
                            />
                          </View>
                        )}

                      <TextInput
                        style={styles.name}
                        placeholder="Mobile No"
                        keyboardType="numeric"
                        value={formData.mobileNo}
                        onChangeText={this.setAndCheckMobileNo}
                        maxLength={10}
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Name"
                        value={formData.name}
                        onChangeText={text =>
                          this.setState((p: any) => ({
                            formData: { ...p.formData, name: text },
                          }))
                        }
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Location"
                        value={formData.location}
                        onChangeText={text =>
                          this.setState((p: any) => ({
                            formData: { ...p.formData, location: text },
                          }))
                        }
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="Pincode"
                        value={formData.pincode}
                        onChangeText={text =>
                          this.setState((p: any) => ({
                            formData: { ...p.formData, pincode: text },
                          }))
                        }
                      />
                      <TextInput
                        style={styles.input}
                        placeholder="User Type"
                        value={formData.user_type}
                        onChangeText={text =>
                          this.setState((p: any) => ({
                            formData: { ...p.formData, user_type: text },
                          }))
                        }
                      />
                    </View>

                    <SelectDropdown
                      data={followUpTypes.filter(
                        (i: string) => i !== 'Case Status Followup',
                      )}
                      onSelect={selectedItem =>
                        this.setState({ selectedFollowupType: selectedItem, error: false })
                      }
                      defaultButtonText="Select Followup Type"
                      buttonTextAfterSelection={selectedItem => selectedItem}
                      rowTextForSelection={item => item}
                      buttonStyle={[
                        styles.dropdown1BtnStyle1,
                        error && !selectedFollowupType && { borderColor: 'red', borderWidth: 1 },
                      ]}
                      buttonTextStyle={styles.dropdown1BtnTxtStyle}
                      renderDropdownIcon={isOpened => (
                        <FontAwesome
                          name={isOpened ? 'chevron-up' : 'chevron-down'}
                          color="#444"
                          size={18}
                        />
                      )}
                      dropdownIconPosition="right"
                      renderCustomizedButtonChild={selectedItem => (
                        <Text
                          style={{
                            color: selectedItem ? 'green' : 'black',
                            fontWeight: selectedItem ? 'bold' : 'normal',
                          }}>
                          {selectedItem || 'Select Followup Type'}
                        </Text>
                      )}
                      dropdownStyle={styles.dropdown1DropdownStyle}
                      rowStyle={styles.dropdown1RowStyle}
                      rowTextStyle={styles.dropdown1RowTxtStyle}
                    />

                    {!open ? (
                      <View style={styles.reminderContainer}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Text style={{ fontSize: 14, fontWeight: 'bold', marginLeft: 23 }}>
                            FollowUp Time:
                          </Text>
                          <MaterialIcons
                            name="date-range"
                            style={styles.customTimeButton}
                            onPress={() => this.setState({ open: true })}
                          />
                        </View>
                        {date && (
                          <View style={styles.selectedTimeContainer}>
                            <Text style={styles.selectedTimeText}>
                              {moment(date).format('DD-MM-YYYY HH:mm')}
                            </Text>
                          </View>
                        )}
                      </View>
                    ) : (
                      <DatePicker
                        date={date}
                        onDateChange={newDate =>
                          this.setState({ date: newDate, open: false })
                        }
                        mode="datetime"
                      />
                    )}
                  </View>

                  <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: -30 }}>
                    <TouchableOpacity
                      onPress={() =>
                        this.setState({
                          showAddFollowup: false,
                          formData: {
                            mobileNo: '',
                            name: '',
                            location: '',
                            pincode: '',
                            user_type: '',
                            user_id: null,
                          },
                          selectedFollowupType: '',
                          date: new Date(),
                          CroPerson: null,
                          cropersonName: '',
                        })
                      }
                      style={{
                        width: '30%',
                        height: 40,
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 5,
                        marginLeft: 33,
                        backgroundColor: '#FFF',
                        borderWidth: 1,
                        padding: 10,
                        borderColor: 'lightgreen',
                        position: 'relative',
                        bottom: -30,
                      }}>
                      <Text style={{ fontSize: 16, textAlign: 'center', color: 'black' }}>
                        Back
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => this.handleNextFollowUp(formData)}
                      style={{
                        backgroundColor: 'green',
                        width: '53%',
                        height: 40,
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: 5,
                        marginLeft: '3%',
                        position: 'relative',
                        bottom: -30,
                      }}>
                      <Text style={{ fontSize: 16, textAlign: 'center', color: 'white' }}>
                        Save
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </Modal>
            )}
          </View>
        )}
      </Root>
    );
  }
}

function mapStatetoProps(state: any) {
  return { authData: state.auth };
}

export default connect(mapStatetoProps)(FollowUp);