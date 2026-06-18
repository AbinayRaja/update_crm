import { isUndefined } from 'lodash';
import moment from 'moment';
import {
  ActionSheet,
  Body,
  Button,
  CheckBox,
  Container,
  Input,
  Item,
  Left,
  List,
  ListItem,
  Root,
  Text,
  Toast,
  View,
} from 'native-base';
import React, { Component } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Keyboard,
  ScrollView,
  ToastAndroid,
  TouchableOpacity,
} from 'react-native';
import {
  Navigation,
  NavigationButtonPressedEvent,
} from 'react-native-navigation';
import { connect } from 'react-redux';
import {
  fetchUser,
  fetchAssignConversation,
  fetchFollowups,
  fetchUsersConversation,
  assignToConversation,
  assignToUsers,
  assignToFollowups,
} from './BulkAssign.action';
import styles from './StyleSheet';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { Color } from '../../../styles';
import PageLoader from '../../../components/PageLoader';
import { TrackEvent } from '../../../lib/analytics';
import { updateUsersCurrentPage } from '../../../redux/actions/Users/UpdateUsersCurrentPage';
import {
  clearDateFilters,
  clearFilterType,
  clearSearchValue,
  clearBulkAssign,
} from '../../../redux/actions/BulkAssign/ClearBulkAssign';
import {
  addBulkAssignAssigneeId,
  addFilterType,
  addFromDate,
  addSearchText,
  addToDate,
} from '../../../redux/actions/BulkAssign/FiterData';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { ComponentIds } from '../../../constants';
import AntDesign from 'react-native-vector-icons/AntDesign';
import SelectDropdown from 'react-native-select-dropdown';
import { http } from '../../../lib/http';
import { bulkassignLastSync } from '../../../redux/actions/BulkAssign/BulkAssignLastSync';

interface User {
  id: number;
  name?: string;
  mobile_no?: string;
  message_type?: string;
  followup_type: string;
  user_type?: string;
  num_cases: number;
  assign_cases: number;
  selected: boolean;
  assigned_to?: string;
  num_users?: number;
  num_followups?: number;
  selectAll: boolean;
}

interface Cro {
  id: number;
  name: string;
  role: string;
  web_admin_role: string;
}

interface CaseTotal {
  num_users: number;
  message_type?: string;
  followup_type?: string;
  user_type?: string;
  num_cases: number;
  assign_cases: number;
  num_followups?: number;
}

interface State {
  selectedButton: string | null;
  isPageLoading: boolean;
  isReportDownloading: boolean;
  isCroLoading: boolean;
  searchText: string;
  dateFilterVisible: boolean;
  fromDatePickerVisible: boolean;
  toDatePickerVisible: boolean;
  fromDate: string;
  toDate: string;
  minDate: Date;
  filterFromDate: string;
  cro: Cro[];
  salespersonName: string;
  currentSalesPerson: number | null;
  usersData: User[];
  assignedCount: number;
  popUp: boolean;
  croComments: string;
  sortOrder: string;
  selectedUserIndex: number | null;
  croAssignment: boolean;
  isEditable: true;
  activeTab: string;
  caseTotals: CaseTotal[];
  selectedCroId: number | null;
  reassignCroId: number | null;
  sortDirection: 'Latest' | 'Oldest';
  selectAll: false;
  totalAssignCount: number;
}

interface Props {
  componentId: string;
  bulkAssign: {
    data: any[];
    pagination: { isLastPage: boolean; currentPage: number; totalCount: number };
    fromDate: string;
    toDate: string;
    lastSync: string;
    assigneeId: number | null;
  };
  authData: {
    data: { role: string; web_admin_role: string; id: number };
  };
  dispatch: (action: any) => Promise<any>;
}

const { height, width } = Dimensions.get('window');
const horizontalScale = (size: number) => width / size;
const verticalScale = (size: number) => height / size;

class BulkAssign extends Component<Props, State> {
  [x: string]: any;
  private _isMounted: boolean = false;
  private searchTimeout: NodeJS.Timeout | null = null;

  constructor(props: Props) {
    super(props);
    this.state = {
      selectedButton: 'open',
      isPageLoading: false,
      isReportDownloading: false,
      isCroLoading: true,
      searchText: '',
      dateFilterVisible: false,
      fromDatePickerVisible: false,
      toDatePickerVisible: false,
      fromDate: moment().format('DD-MM-YYYY'),
      toDate: moment().format('DD-MM-YYYY'),
      minDate: new Date(),
      filterFromDate: moment().format('YYYY-MM-DD'),
      cro: [],
      salespersonName: '',
      currentSalesPerson: null,
      usersData: [],
      assignedCount: 0,
      popUp: false,
      croComments: '',
      sortOrder: 'Leads',
      selectedUserIndex: null,
      croAssignment: false,
      isEditable: true,
      activeTab: 'Leads',
      caseTotals: [],
      selectedCroId: null,
      reassignCroId: null,
      sortDirection: 'Oldest',
      totalAssignCount: 0,
    };
    // Navigation.events().registerNavigationButtonPressedListener(
    //   this.handleNavigationButtonPress,
    // );
    // Navigation.events().registerComponentDidAppearListener(
    //   this.handleComponentDidAppear,
    // );
    this.setupNavigationButtons();
  }

  componentDidMount() {
    this._isMounted = true;

    this.navigationEventListner =
      Navigation.events().registerNavigationButtonPressedListener(
        this.handleNavigationButtonPress,
      );
    this.getCros();
  }

  componentWillUnmount() {
    this._isMounted = false;
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
  }

  public setupNavigationButtons = async () => {
    try {
      const syncIcon = await AntDesign.getImageSource('sync', 22, 'white');
      Navigation.mergeOptions(this.props.componentId, {
        topBar: {
          rightButtons: [{ id: 'refreshButton', icon: syncIcon }],
        },
      });
    } catch (error) {
    }
  };

  public handleNavigationButtonPress = ({
    buttonId,
  }: NavigationButtonPressedEvent) => {
    if (buttonId === 'refreshButton') {
      TrackEvent('refresh_bulkAssign', {});
      this.syncUsers();
    }
  };

  public handleComponentDidAppear = ({ componentId }: { componentId: string }) => {
    if (
      this.props.componentId === componentId &&
      !this.props.bulkAssign.data?.length
    ) {
      this.setState({ isPageLoading: true });
      this.fetchData();
    }
  };
  public handleSelectAll = () => {
    const { caseTotals, activeTab, selectAll } = this.state;
    const newSelectAll = !selectAll;
    let total = 0;

    const updatedTotals = caseTotals.map(item => {
      const maxValue =
        activeTab === 'Cases'
          ? item.num_cases || 0
          : activeTab === 'Leads'
            ? item.num_users || 0
            : item.num_followups || 0;
      total += maxValue;

      return {
        ...item,
        // If selecting all, we set individual values to max,
        // but they will be disabled anyway.
        assign_cases: newSelectAll ? maxValue : 0,
      };
    });

    this.setState({
      caseTotals: updatedTotals,
      selectAll: newSelectAll,
      totalAssignCount: newSelectAll ? total : 0,
    });
  };

  public fetchData = async (croId?: number) => {
    try {
      const { activeTab, sortOrder, sortDirection } = this.state;
      const fromDate =
        this.state.filterFromDate ||
        this.props.bulkAssign.fromDate ||
        moment().format('YYYY-MM-DD');

      const toDate =
        this.props.bulkAssign.toDate || moment().format('YYYY-MM-DD');

      const selectedCroId = croId ?? this.state.selectedCroId;
      this.setState({ isPageLoading: true, usersData: [], caseTotals: [] });
      // const response = await this.props.dispatch(
      //   activeTab === 'Cases'
      //     ? fetchAssignConversation(0, sortOrder, sortDirection, selectedCroId)
      //     : fetchUsersConversation(0, sortOrder, sortDirection, selectedCroId),
      // );
      let action;

      if (activeTab === 'Cases') {
        action = fetchAssignConversation(
          0,
          sortOrder,
          sortDirection,
          selectedCroId,
          fromDate,
          toDate,
        );
      } else if (activeTab === 'Followups') {
        action = fetchFollowups(
          0,
          sortOrder,
          sortDirection,
          selectedCroId,
          fromDate,
          toDate,
        );
      } else {
        action = fetchUsersConversation(
          0,
          sortOrder,
          sortDirection,
          selectedCroId,
          fromDate,
          toDate,
        );
      }

      const response = await this.props.dispatch(action);

      if (this._isMounted) {
        const usersData = Array.isArray(response?.data)
          ? response.data
            // .filter((item: any) => {
            //   if (activeTab === 'Followups') {
            //     return !item.completed_at;
            //   }
            //   return true;
            // })
            .map((item: any) => ({
              ...item,
              selected: false,
              num_cases: activeTab === 'Cases' ? item.num_cases || 0 : 0,
              num_users: activeTab === 'Leads' ? item.num_users || 0 : 0,
              assign_cases: 0,
              message_type:
                activeTab === 'Cases' ? item.message_type ?? null : null,
              user_type:
                activeTab === 'Leads' ? item.user_type ?? null : null,
              followup_type:
                activeTab === 'Followups' ? item.followup_type ?? null : null,
            }))
          : [];

        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(bulkassignLastSync(dateTime));
        this.setState({
          usersData,
          caseTotals: this.calculateCaseTotals(usersData),
          isPageLoading: false,
        });
      }
    } catch (error: any) {
      if (this._isMounted) {
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(bulkassignLastSync(dateTime));
        ToastAndroid.show(
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          `Failed to fetch ${this.state.activeTab.toLowerCase()} data`,
          ToastAndroid.SHORT,
        );
        this.setState({ isPageLoading: false, usersData: [], caseTotals: [] });
      }
    }
  };

  public calculateCaseTotals = (usersData: any[]): CaseTotal[] => {
    const totals = Object.values(
      usersData.reduce((acc: Record<string, CaseTotal>, item: any) => {
        let key = 'Unnamed';

        if (this.state.activeTab === 'Cases') {
          key = item.message_type ?? 'Unnamed';
        } else if (this.state.activeTab === 'Leads') {
          key = item.user_type ?? 'Unnamed';
        } else if (this.state.activeTab === 'Followups') {
          key = item.followup_type ?? 'Unnamed';
        }

        if (!acc[key]) {
          acc[key] = {
            message_type: this.state.activeTab === 'Cases' ? key : undefined,
            user_type: this.state.activeTab === 'Leads' ? key : undefined,
            followup_type:
              this.state.activeTab === 'Followups' ? key : undefined,
            num_cases:
              this.state.activeTab === 'Cases' ? item.num_cases || 0 : 0,
            num_users:
              this.state.activeTab === 'Leads' ? item.num_users || 0 : 0,

            num_followups:
              this.state.activeTab === 'Followups'
                ? item?.num_followups || 0
                : 0,
            assign_cases: item.assign_cases || 0,
          };
        } else {
          if (this.state.activeTab === 'Cases') {
            acc[key].num_cases += item.num_cases || 0;
          }

          if (this.state.activeTab === 'Leads') {
            acc[key].num_users += item.num_users || 0;
          }

          if (this.state.activeTab === 'Followups') {
            acc[key].num_followups += item.num_followups || 0;
          }

          acc[key].assign_cases += item.assign_cases || 0;
        }

        return acc;
      }, {}),
    );

    return totals;
  };

  // componentDidUpdate(prevProps: Props) {
  //   if (prevProps.bulkAssign?.data !== this.props.bulkAssign?.data) {
  //     const usersData = Array.isArray(this.props.bulkAssign.data)
  //       ? this.props.bulkAssign.data.map((item: any) => ({
  //         ...item,
  //         selected: false,
  //         num_cases:
  //           this.state.activeTab === 'Cases'
  //             ? item.num_cases || 0
  //             : item.num_users || 0,
  //         assign_cases: 0,
  //         user_type:
  //           this.state.activeTab === 'Cases'
  //             ? item.message_type || 'Unnamed'
  //             : item.user_type || 'Unnamed',
  //         message_type:
  //           this.state.activeTab === 'Cases'
  //             ? item.message_type
  //             : item.user_type,
  //         followup_type:
  //           this.state.activeTab === 'Followups' ? item.followup_type : null,
  //         num_users:
  //           this.state.activeTab === 'Leads' ? item.num_users || 0 : 0,
  //       }))
  //       : [];
  //     this.setState({
  //       usersData,
  //       caseTotals: this.calculateCaseTotals(usersData),
  //     });
  //   }
  // }

  public handleSortOrder = async (order: string) => {
    if (order !== this.state.activeTab) {
      this.setState(
        {
          sortOrder: order,
          activeTab: order,
          isPageLoading: true,
          usersData: [],
          caseTotals: [],
          // RESET SELECTION STATE HERE
          selectAll: false,
          totalAssignCount: 0,
          reassignCroId: null,
        },
        () => {
          this.fetchData(this.state.selectedCroId);
        },
      );
    }
  };

  public fetchUsersInSearch = async () => {
    try {
      this.setState({ isPageLoading: true });
      const response = await this.props.dispatch(
        fetchUser(this.state.searchText),
      );
      if (this._isMounted) {
        const usersData = Array.isArray(response.data)
          ? response.data
          : response.data || [response];
        const formattedUsers = usersData.map((item: any) => ({
          ...item,
          selected: false,
          num_cases: item.num_cases || 0,
          assign_cases: 0,
        }));
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(bulkassignLastSync(dateTime));
        this.setState({
          usersData: formattedUsers,
          caseTotals: this.calculateCaseTotals(formattedUsers),
          isPageLoading: false,
        });
      }
    } catch (error: any) {
      if (this._isMounted) {
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(bulkassignLastSync(dateTime));
        ToastAndroid.show(
          error?.message || 'Failed to search users',
          ToastAndroid.SHORT,
        );
        this.setState({ isPageLoading: false, usersData: [], caseTotals: [] });
      }
    }
  };

  public syncUsers = async () => {
    const { selectedCroId } = this.state;

    const fromDate = this.state.filterFromDate;
    const toDate = moment(this.state.toDate, 'DD-MM-YYYY').format('YYYY-MM-DD');

    if (selectedCroId) {
      await this.props.dispatch(addBulkAssignAssigneeId(selectedCroId));
    }

    await this.props.dispatch(addFromDate(fromDate));
    await this.props.dispatch(addToDate(toDate));

    await this.fetchData(selectedCroId);
  };

  public filterType = (type: string) => {
    if (!isUndefined(type)) {
      this.setState({ isPageLoading: true });
      // this.props.dispatch(clearBulkAssign());
      this.props.dispatch(addFilterType(type));
      if (this.state.currentSalesPerson) {
        this.props.dispatch(
          addBulkAssignAssigneeId(this.state.currentSalesPerson),
        );
      }
      this.fetchData();
    }
  };

  public setSearchText = (text: string) => {
    this.setState({ searchText: text });
    this.props.dispatch(addSearchText(text));
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    if (text.length >= 3) {
      this.searchTimeout = setTimeout(() => {
        // this.props.dispatch(clearBulkAssign());
        this.fetchUsersInSearch();
      }, 500);
    } else if (text.length === 0) {
      this.clearFilter();
    }
  };

  public clearFilter = () => {
    Keyboard.dismiss();
    this.setState({ isPageLoading: true, searchText: '' });
    // this.props.dispatch(clearBulkAssign());
    this.props.dispatch(clearSearchValue());
    this.fetchData();
  };

  public showFromDatePicker = () =>
    this.setState({ fromDatePickerVisible: true });

  public showToDatePicker = () => this.setState({ toDatePickerVisible: true });

  public hideFromDatePicker = () =>
    this.setState({ fromDatePickerVisible: false });

  public hideToDatePicker = () => this.setState({ toDatePickerVisible: false });

  public handleFromDate = async (date: Date) => {
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    this.setState({
      fromDate: dateFormat,
      minDate: date,
      filterFromDate: filterDate,
    });
    this.hideFromDatePicker();
    this.showToDatePicker();

  };
  public handleToDate = async (date: Date) => {
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');

    await this.props.dispatch(addFromDate(this.state.filterFromDate));
    await this.props.dispatch(addToDate(filterDate));

    this.setState({ toDate: dateFormat, isPageLoading: true });

    await this.fetchData();

    this.hideToDatePicker();
  };

  public getCros = async () => {
    if (!this._isMounted) {
      return;
    }
    // const web_admin_role = this.isFSO() ? 'FSO' : 'Cro';
    const params = { page: 1, perPage: 50 };
    try {
      const response = await http.get('/v1/team_members', { params });
      if (this._isMounted) {
        const validCros =
          response?.data?.filter(
            (cro: Cro) => cro.id && cro.name && cro.name.trim() !== '',
          ) || [];
        const defaultCro = validCros[0] || null;
        this.setState({
          cro: validCros,
          isCroLoading: false,
          selectedCroId: defaultCro?.id || null,
          salespersonName: defaultCro?.name || '',
          currentSalesPerson: defaultCro?.id || null,
        });
        if (defaultCro?.id) {
          this.props.dispatch(addBulkAssignAssigneeId(defaultCro.id));
          this.fetchData(defaultCro.id);
        }
      }
    } catch (error) {
      if (this._isMounted) {
        ToastAndroid.show('Failed to fetch CROs/FSOs', ToastAndroid.SHORT);
        this.setState({ isCroLoading: false });
      }
    }
  };

  public selectReassigneeId = async (croId: number, croName: string) => {
    this.setState(
      {
        isPageLoading: true,
        currentSalesPerson: croId,
        selectedCroId: croId,
        salespersonName: croName,
        usersData: [],
        caseTotals: [],
        // RESET SELECTION STATE HERE
        selectAll: false,
        totalAssignCount: 0,
        reassignCroId: null,
      },
      async () => {
        await this.props.dispatch(addBulkAssignAssigneeId(croId));
        await this.fetchData(croId);
      },
    );
  };

  public handleAssign = async () => {
    const {
      selectedCroId,
      reassignCroId,
      activeTab,
      caseTotals,
      selectAll,
      totalAssignCount,
      sortDirection,
    } = this.state;

    if (selectedCroId === reassignCroId) {
      ToastAndroid.show('Cannot reassign to same CRO', ToastAndroid.SHORT);
      return;
    }
    if (!reassignCroId) {
      ToastAndroid.show('Select CRO to reassign', ToastAndroid.SHORT);
      return;
    }

    try {
      this.setState({ isPageLoading: true });

      const isLatest = sortDirection === 'Latest';
      const fromDate = this.props.bulkAssign.fromDate;
      const toDate = this.props.bulkAssign.toDate;

      let action;
      let params: any = {
        assignee_id: selectedCroId,
        reassignee_id: reassignCroId,
        latest: isLatest,
      };

      if (activeTab === 'Cases') {
        params = {
          ...params,
          from: fromDate,
          to: toDate,
          num_cases: selectAll ? totalAssignCount : 0,
        };

        if (!selectAll) {
          params.message_types = caseTotals
            .filter(item => item.assign_cases > 0)
            .map(item => ({
              message_type: item.message_type,
              num_cases: item.assign_cases,
              latest: isLatest,
            }));
        }

        action = assignToConversation(params);
      } else if (activeTab === 'Leads') {
        params = {
          ...params,
          from: fromDate,
          to: toDate,
          num_users: selectAll ? totalAssignCount : 0,
        };

        if (!selectAll) {
          params.user_types = caseTotals
            .filter(item => item.assign_cases > 0)
            .map(item => ({
              user_type: item.user_type,
              num_users: item.assign_cases,
              latest: isLatest,
            }));
        }

        action = assignToUsers(params);
      } else if (activeTab === 'Followups') {
        params = {
          ...params,
          from_date: fromDate,
          to_date: toDate,
          num_followups: selectAll ? totalAssignCount : 0,
        };

        if (!selectAll) {
          params.followup_types = caseTotals
            .filter(item => item.assign_cases > 0)
            .map(item => ({
              followup_type: item.followup_type,
              num_followups: item.assign_cases,
              latest: isLatest,
            }));
        }

        action = assignToFollowups(params);
      }

      await this.props.dispatch(action);
      ToastAndroid.show('Assigned Successfully', ToastAndroid.SHORT);

      this.setState({
        selectAll: false,
        totalAssignCount: 0,
        reassignCroId: null,
      });
      await this.fetchData(selectedCroId);
    } catch (error: any) {
      ToastAndroid.show('Assign failed', ToastAndroid.SHORT);
    } finally {
      this.setState({ isPageLoading: false });
    }
  };

  public handleNumCasesChange = (text: string, index: number) => {
    const updatedTotals = [...this.state.caseTotals];

    if (text === '') {
      updatedTotals[index].assign_cases = 0;
    } else {
      const newValue = parseInt(text, 10);

      if (isNaN(newValue) || newValue < 0) {
        ToastAndroid.show('Enter valid number', ToastAndroid.SHORT);
        return;
      }

      const maxValue =
        this.state.activeTab === 'Cases'
          ? updatedTotals[index].num_cases
          : this.state.activeTab === 'Leads'
            ? updatedTotals[index].num_users
            : updatedTotals[index].num_followups;

      if (newValue > maxValue) {
        Toast.show({
          text: `Cannot exceed ${maxValue}`,
          duration: 2000,
          position: 'top',
          type: 'warning',
          style: {
            backgroundColor: '#f5655d',
            width: 150,
            alignSelf: 'center',
            borderRadius: 8,
            elevation: 5,
          },
          textStyle: {
            textAlign: 'center',
          },
        });

        return; // stop execution
      }

      updatedTotals[index].assign_cases = newValue;
    }

    this.setState({
      caseTotals: updatedTotals,
    });
  };

  public handleSortDirection = (direction: 'Latest' | 'Oldest') => {
    this.setState({ sortDirection: direction });
    // this.props.dispatch(clearBulkAssign());
    // this.fetchData();
  };

  public getMergedData = (): CaseTotal[] => {
    return this.state.caseTotals;
  };

  public isFSO = () =>
    this.props.authData?.data?.web_admin_role === 'SM' ||
    this.props.authData?.data?.web_admin_role === 'FSO';

  public loadItem = ({ item, index }: { item: CaseTotal; index: number }) => (
    <View style={styles.listItemStyle}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
        <View style={styles.bodyContent}>
          <Text numberOfLines={2} style={styles.messageTypeText}>
            {this.state.activeTab === 'Cases'
              ? item.message_type || 'Unnamed'
              : this.state.activeTab === 'Leads'
                ? item.user_type || 'Unnamed'
                : item.followup_type || 'Unnamed'}
          </Text>
        </View>

        <View style={styles.rightContainer}>
          <Item regular style={styles.numCasesItem}>
            <Input
              disabled={this.state.selectAll}
              value={String(item.assign_cases || '')}
              onChangeText={text => this.handleNumCasesChange(text, index)}
              onFocus={() => this.setState({ isFocused: index })}
              onBlur={() => this.setState({ isFocused: null })}
              keyboardType="numeric"
              style={[
                styles.inputText,
                this.state.selectAll && { backgroundColor: '#f0f0f0' },
              ]}
              placeholder={this.state.isFocused === index ? '' : '0'}
            />
            <Text style={{ marginHorizontal: 5 }}>/</Text>
            <Input
              value={
                this.state.activeTab === 'Cases'
                  ? String(item.num_cases || 0)
                  : this.state.activeTab === 'Leads'
                    ? String(item.num_users || 0)
                    : String(item.num_followups || 0)
              }
              style={styles.disableinputText}
              disabled
            />
          </Item>
        </View>
      </View>
    </View>
  );

  public updateLastSync = (lastSync: string, count: number) => {
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: { text: `Total ${this.state.activeTab}: ${count}` },
        subtitle: { text: `Last synced on ${lastSync}`, fontSize: 10 },
      },
    });
  };

  public render() {
    const { bulkAssign } = this.props;
    const isAdmin = this.props.authData.data.role === 'Admin';
    const {
      isPageLoading,
      isCroLoading,
      toDatePickerVisible,
      fromDatePickerVisible,
      fromDate,
      toDate,
      minDate,
      activeTab,
      sortDirection,
    } = this.state;

    return (
      <Root>
        {bulkAssign.lastSync &&
          this.updateLastSync(
            bulkAssign.lastSync,
            bulkAssign.pagination.totalCount,
          )}
        <View style={styles.searchViewStyle}>
          <SelectDropdown
            data={this.state.cro}
            onSelect={(selectedItem: Cro) => {
              this.selectReassigneeId(selectedItem.id, selectedItem.name);
            }}
            defaultValue={this.state.cro.find(
              (item: Cro) => item.id === this.state.selectedCroId,
            )}
            defaultButtonText={this.isFSO() ? 'Select FSO' : 'Select Cro'}
            buttonTextAfterSelection={(selectedItem: Cro) => selectedItem.name}
            rowTextForSelection={(item: Cro) => item.name}
            buttonStyle={styles.globalCroDropdown}
            buttonTextStyle={styles.dropdownButtonText}
            renderDropdownIcon={(isOpened: boolean) => (
              <FontAwesome
                name={isOpened ? 'chevron-up' : 'chevron-down'}
                color={'#444'}
                size={18}
              />
            )}
            dropdownIconPosition={'right'}
            renderCustomizedButtonChild={() => (
              <Text style={styles.dropdownButtonText}>
                {this.state.salespersonName ||
                  (this.isFSO() ? 'Select FSO' : 'Select Cro')}
              </Text>
            )}
            dropdownStyle={styles.dropdownStyle}
            rowStyle={styles.dropdownRowStyle}
            rowTextStyle={styles.dropdownRowText}
          />
        </View>
        <View style={styles.dateFilterContainer}>
          <View style={styles.inputWrap}>
            <Item regular style={styles.filterDateItem}>
              <Input placeholder="From Date" disabled value={fromDate} />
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
            <Item regular style={styles.filterDateItem}>
              <Input placeholder="To Date" disabled value={toDate} />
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
                minimumDate={minDate}
                maximumDate={new Date()}
              />
            </Item>
          </View>
        </View>
        {isAdmin && (
          <View style={styles.adminContainer}>
            {isCroLoading ? (
              <ActivityIndicator size="small" color="#0000ff" />
            ) : this.state.cro.length === 0 ? (
              <Text style={styles.noCroText}>No CROs/FSOs available</Text>
            ) : (
              <>
                <View style={styles.sortTabContainer}>
                  <TouchableOpacity
                    onPress={() => this.handleSortOrder('Leads')}
                    style={[
                      styles.sortTab,
                      {
                        backgroundColor:
                          activeTab === 'Leads' ? Color.primary : '#f0f0f0',
                      },
                    ]}>
                    <Text
                      style={[
                        styles.sortTabText,
                        { color: activeTab === 'Leads' ? 'white' : '#444' },
                      ]}>
                      Leads
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => this.handleSortOrder('Cases')}
                    style={[
                      styles.sortTab,
                      {
                        backgroundColor:
                          activeTab === 'Cases' ? Color.primary : '#f0f0f0',
                      },
                    ]}>
                    <Text
                      style={[
                        styles.sortTabText,
                        { color: activeTab === 'Cases' ? 'white' : '#444' },
                      ]}>
                      Cases
                    </Text>
                  </TouchableOpacity>


                  <TouchableOpacity
                    onPress={() => this.handleSortOrder('Followups')}
                    style={[
                      styles.sortTab,
                      {
                        backgroundColor:
                          activeTab === 'Followups' ? Color.primary : '#f0f0f0',
                      },
                    ]}>
                    <Text
                      style={[
                        styles.sortTabText,
                        { color: activeTab === 'Followups' ? 'white' : '#444' },
                      ]}>
                      Followups
                    </Text>
                  </TouchableOpacity>


                </View>
                <View style={styles.sortDirectionContainer}>
                  <Text style={styles.sortDirectionLabel}>Since:</Text>
                  <TouchableOpacity
                    onPress={() => this.handleSortDirection('Oldest')}
                    style={styles.radioButton}>
                    <View
                      style={[
                        styles.radioCircle,
                        sortDirection === 'Oldest' &&
                        styles.radioCircleSelected,
                      ]}>
                      {sortDirection === 'Oldest' && (
                        <View style={styles.radioInnerCircle} />
                      )}
                    </View>
                    <Text style={styles.radioText}>Oldest</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => this.handleSortDirection('Latest')}
                    style={styles.radioButton}>
                    <View
                      style={[
                        styles.radioCircle,
                        sortDirection === 'Latest' &&
                        styles.radioCircleSelected,
                      ]}>
                      {sortDirection === 'Latest' && (
                        <View style={styles.radioInnerCircle} />
                      )}
                    </View>
                    <Text style={styles.radioText}>Latest</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        )}
        <Container style={styles.container}>
          {isPageLoading && <PageLoader />}

          {!isPageLoading && this.state.caseTotals.length > 0 && (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}>
              <FlatList
                data={this.getMergedData()}
                renderItem={this.loadItem}
                keyExtractor={(item, index) => index.toString()}
                scrollEnabled={false}
                contentContainerStyle={styles.flatListContent}
              />

              <View
                style={[
                  styles.checkContainer,
                  {
                    flexDirection: 'row',
                    alignItems: 'flex-end',
                    justifyContent: 'space-between',
                  },
                ]}>
                <View>
                  <TouchableOpacity
                    onPress={this.handleSelectAll}
                    style={{ flexDirection: 'row' }}>
                    <View
                      style={{
                        width: 22,
                        height: 22,
                        borderWidth: 2,
                        borderColor: 'green',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: this.state.selectAll
                          ? 'green'
                          : 'white',
                      }}>
                      {this.state.selectAll && (
                        <MaterialIcons name="check" size={16} color="white" />
                      )}
                    </View>
                    <Text style={{ marginLeft: 2 }}>Select All</Text>
                  </TouchableOpacity>
                </View>

                {this.state.selectAll && (
                  <View style={styles.rightContainer}>
                    <Item regular style={styles.numCasesItem}>
                      <Input
                        value={String(this.state.totalAssignCount)}
                        onChangeText={text => {
                          const val = parseInt(text, 10) || 0;
                          const maxTotal = this.state.caseTotals.reduce(
                            (acc, curr) =>
                              acc +
                              (activeTab === 'Cases'
                                ? curr.num_cases
                                : activeTab === 'Leads'
                                  ? curr.num_users
                                  : curr.num_followups),
                            0,
                          );

                          if (val > maxTotal) {
                            ToastAndroid.show(
                              `Cannot exceed ${maxTotal}`,
                              ToastAndroid.SHORT,
                            );
                            return;
                          }
                          this.setState({ totalAssignCount: val });
                        }}
                        keyboardType="numeric"
                        style={styles.inputText}
                      />
                      <Text style={{ marginHorizontal: 5 }}>/</Text>
                      <Input
                        value={String(
                          this.state.caseTotals.reduce(
                            (acc, curr) =>
                              acc +
                              (activeTab === 'Cases'
                                ? curr.num_cases
                                : activeTab === 'Leads'
                                  ? curr.num_users
                                  : curr.num_followups),
                            0,
                          ),
                        )}
                        style={styles.disableinputText}
                        disabled
                      />
                    </Item>
                  </View>
                )}
              </View>

              <View style={styles.assignContainer}>
                <Text style={styles.assignText}>Reassign to:</Text>
                <SelectDropdown
                  data={this.state.cro.filter(
                    cro => cro.id !== this.state.selectedCroId,
                  )}
                  onSelect={(selectedItem: Cro) =>
                    this.setState({ reassignCroId: selectedItem.id })
                  }
                  defaultButtonText="Select Cro"
                  buttonTextAfterSelection={(selectedItem: Cro) =>
                    selectedItem.name
                  }
                  rowTextForSelection={(item: Cro) => item.name}
                  buttonStyle={styles.assignCroDropdown}
                  buttonTextStyle={styles.dropdownButtonText}
                  dropdownStyle={styles.dropdownStyle}
                  rowStyle={styles.dropdownRowStyle}
                  rowTextStyle={styles.dropdownRowText}
                  renderDropdownIcon={(isOpened: boolean) => (
                    <FontAwesome
                      name={isOpened ? 'chevron-up' : 'chevron-down'}
                      color={'#444'}
                      size={18}
                    />
                  )}
                  dropdownIconPosition={'right'}
                />
              </View>

              <TouchableOpacity
                onPress={this.handleAssign}
                disabled={
                  !this.state.reassignCroId ||
                  (this.state.selectAll
                    ? this.state.totalAssignCount === 0
                    : !this.state.caseTotals.some(
                      item => item.assign_cases > 0,
                    ))
                }
                style={[
                  styles.bulkAssignButton,
                  (!this.state.reassignCroId ||
                    !this.state.caseTotals.some(
                      item => item.assign_cases && item.assign_cases > 0,
                    )) && { backgroundColor: '#ccc' },
                ]}>
                <Text style={styles.bulkAssignButtonText}>Assign</Text>
              </TouchableOpacity>
            </ScrollView>
          )}

          {!isPageLoading && this.state.caseTotals.length === 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>
                No {this.state.activeTab.toLowerCase()} available
              </Text>
            </View>
          )}
        </Container>
      </Root>
    );
  }
}

const mapStateToProps = (state: any) => ({
  bulkAssign: state.bulkAssign,
  authData: state.auth,
});

export default connect(mapStateToProps)(BulkAssign);
