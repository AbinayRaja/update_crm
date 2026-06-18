import {
  Body,
  Container,
  Input,
  Item,
  Left,
  List,
  ListItem,
  Root,
  Text,
  View,
  ActionSheet,
  Right,
  Badge,
  Button
} from 'native-base';
import React, {Component} from 'react';
import {Navigation} from 'react-native-navigation';
import {Alert, BackHandler, FlatList, Keyboard, ToastAndroid, TouchableOpacity} from 'react-native';
import {size, map, isUndefined} from 'lodash';
import moment from 'moment';
import {connect} from 'react-redux';
import PageLoader from '../../../../components/PageLoader';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {Color} from '../../../../styles';
import styles from './StyleSheet';
import {StateType} from './Rtu.d';
import {fetchRtuData} from './Rtu.actions';

import {
  RTU_CASE_TYPE,
  RTU_AVATAR_TYPE,
  MOMENT_LOCALE,
  RTU_ACTION_SHEET_DATA,
} from '../../../../constants/constant';
import TextAvatar from 'react-native-text-avatar';
import {TrackScreen, TrackEvent} from '../../../../lib/analytics';
import Icon from 'react-native-vector-icons/AntDesign';
import * as layout from '../../../../navigation/layouts';
import {ComponentIds} from '../../../../constants';
import {
  clearRtu,
  clearRtuDateFilters,
  clearRtuFilterType,
  clearRtuSearchValue,
} from '../../../../redux/actions/Rtu/ClearRtu';
import {
  addRtuFilterType,
  addRtuFromDate,
  addRtuSearchText,
  addRtuToDate,
} from '../../../../redux/actions/Rtu/FilterData';
import {rtuLastSync} from '../../../../redux/actions/Rtu/RtuLastSync';
import {updateRtuCurrentPage} from '../../../../redux/actions/Rtu/UpdateRtuCurrentPage';

let timeoutId: any;

class RtuListPage extends Component<any, StateType> {
  constructor(props: any) {
    super(props);
    TrackScreen('Rtu List');
    this.state = {
      isPageLoading: false,
      searchText: this.props.rtu.searchValue,
      toDatePickerVisible: false,
      fromDatePickerVisible: false,
      dateFilterVisible: false,
      fromDate: '',
      toDate: '',
      minimumDate: new Date(),
      filterFromDate: '',
      backclickcount:0,
    };
    Navigation.events().bindComponent(this);

    Promise.all([Icon.getImageSource('sync', 22, 'white')]).then((values) => {
      const visibleButtons = [
        {
          id: 'refreshButton',
          icon: values[0],
        },
      ];

      Navigation.mergeOptions(this.props.componentId, {
        topBar: {
          rightButtons: visibleButtons,
        },
      });
    });

    Navigation.events().registerNavigationButtonPressedListener(
      ({buttonId}) => {
        if (buttonId === 'refreshButton') {
          TrackEvent('refresh_rtulist', {});
          this.syncRtu();
        }
      },
    );

    moment.updateLocale('en', {relativeTime: MOMENT_LOCALE});

    Navigation.events().registerComponentDidAppearListener(
      ({componentId: compId}) => {
        if (props.componentId === compId) {
          if (size(this.props.rtu.data) === 0) {
            this.setState({isPageLoading: true});
          }
          this.fetchData();
        }
      },
    );

    if (this.props.rtu.fromDate && this.props.rtu.toDate) {
      setTimeout(this.openDatePicker, 500);
    }
  }

  backAction = () => {
    setTimeout(() => {
      this.setState({
        backclickcount:0
      })
    }, 2000);

    if (this.state.backclickcount == 0) {
      this.setState({
        backclickcount:this.state.backclickcount + 1
      })
      ToastAndroid.show("press one more time to exit", ToastAndroid.SHORT);
    }else if (this.state.backclickcount === 1) {
      BackHandler.exitApp();
    }

    return true;
  };


  componentDidAppear() {
    BackHandler.addEventListener("hardwareBackPress", this.backAction);
  }
  componentDidDisappear(){
    BackHandler.removeEventListener("hardwareBackPress", this.backAction);
  }

  openDatePicker = () => {
    const fDate = moment(this.props.rtu.fromDate).format('DD-MM-YYYY');
    const tDate = moment(this.props.rtu.toDate).format('DD-MM-YYYY');
    this.setState({
      dateFilterVisible: true,
      fromDate: fDate,
      toDate: tDate,
    });
  };

  public syncRtu = () => {
    this.setState({isPageLoading: true});
    this.props.dispatch(clearRtu());
    this.fetchData();
  };

  updateLastSync = (lastSync: any) => {
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: {
          text: `Total Rtus: ${this.props.rtu.pagination.totalCount}`,
        },
        subtitle: {
          text: `Last synced on ${lastSync}`,
          fontSize: 10,
        },
      },
    });
  };

  handleActionSheet = () => {
    TrackEvent('rtu_filter_clicked', {});
    const ACTION_TYPES: any = [];
    map(RTU_ACTION_SHEET_DATA, (type, i) => {
      if (type === 'All') {
        ACTION_TYPES.push({
          text: type,
          icon:
            this.props.rtu.filterType === '' &&
            this.props.rtu.searchValue === ''
              ? 'ios-radio-button-on'
              : 'ios-radio-button-off',
          iconColor: Color.primary,
        });
      } else {
        return ACTION_TYPES.push({
          text: type,
          icon:
            this.props.rtu.filterType === type
              ? 'ios-radio-button-on'
              : 'ios-radio-button-off',
          iconColor: Color.primary,
        });
      }
    });

    ActionSheet.show(
      {
        options: ACTION_TYPES,
        title: 'Filter',
      },
      (buttonValue) => {
        const typeName = RTU_ACTION_SHEET_DATA[buttonValue];
        if (typeName === 'All') {
          this.filterAll();
        } else {
          this.filterType(typeName);
        }
      },
    );
  };

  filterAll = () => {
    this.props.dispatch(clearRtuFilterType());
    this.setState({isPageLoading: true});
    this.fetchData();
  };

  filterType = (type: string) => {
    if (!isUndefined(type)) {
      this.setState({isPageLoading: true});
      this.props.dispatch(clearRtu());
      this.props.dispatch(addRtuFilterType(type));
      this.fetchData();
    }
  };

  setSearchText = (text: string) => {
    this.setState({searchText: text});
    if (text.length >= 2) {
      this.setState({isPageLoading: true});
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      timeoutId = setTimeout(this.doSearch, 500);
    }
    if (text.length === 0) {
      this.clearFilter();
    }
  };

  doSearch = async () => {
    const text = this.state.searchText;
    await this.props.dispatch(clearRtu());
    await this.props.dispatch(addRtuSearchText(text));
    await this.fetchData();
  };

  clearFilter = () => {
    Keyboard.dismiss();
    this.setState({isPageLoading: true});
    this.setState({searchText: ''});
    this.props.dispatch(clearRtu());
    this.props.dispatch(clearRtuSearchValue());
    this.fetchData();
  };

  public fetchData = () => {
    this.props
      .dispatch(fetchRtuData())
      .then((response: any) => {
        this.setState({isPageLoading: false});
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(rtuLastSync(dateTime));
      })
      .catch((error: string) => {
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(rtuLastSync(dateTime));
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        this.setState({isPageLoading: false});
      });
  };

  public itemId = (data: any) => {
    return data.id.toString();
  };

  public loadMore = () => {
    const isLastPage = this.props.rtu.pagination.isLastPage;
    const currentPage = this.props.rtu.pagination.currentPage;
    if (!isLastPage) {
      this.props.dispatch(updateRtuCurrentPage(currentPage + 1));
      this.fetchData();
    }
  };

  showDateFilter = () => {
    const fromDate = this.props.rtu.fromDate;
    const toDate = this.props.rtu.toDate;

    this.setState({
      dateFilterVisible: !this.state.dateFilterVisible,
      fromDate: '',
      toDate: '',
      minimumDate: new Date(),
    });
    if (fromDate !== '' && toDate !== '') {
      this.props.dispatch(clearRtuDateFilters());
      this.setState({isPageLoading: true});
      this.fetchData();
    }
  };

  public showFromDatePicker = () => {
    this.setState({fromDatePickerVisible: true});
  };

  public showToDatePicker = () => {
    this.setState({toDatePickerVisible: true});
  };

  public hideFromDatePicker = () => {
    this.setState({fromDatePickerVisible: false});
  };

  public hideToDatePicker = () => {
    this.setState({toDatePickerVisible: false});
  };

  public handleFromDate = async (date: any) => {
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    const toDate = this.props.rtu.toDate;
    this.setState({
      fromDate: dateFormat,
      minimumDate: date,
      filterFromDate: filterDate,
    });
    this.hideFromDatePicker();
    if (toDate !== '') {
      this.setState({isPageLoading: true});
      await this.props.dispatch(addRtuFromDate(filterDate));
      await this.fetchData();
    }
  };

  public handleToDate = async (date: any) => {
    this.props.dispatch(clearRtu());
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    await this.props.dispatch(addRtuFromDate(this.state.filterFromDate));
    await this.props.dispatch(addRtuToDate(filterDate));
    this.setState({toDate: dateFormat, isPageLoading: true});
    await this.fetchData();
    this.hideToDatePicker();
  };

  public gotoRtuDetail = (item: any) => {
    TrackEvent('rtu_detail_clicked', {
      conversation_id: item.id,
    });
    const rtuLayout: any = layout.RtuDetail;
    rtuLayout.component.options.topBar.title.text = item.mobile_no;
    rtuLayout.component.options.topBar.subtitle.text = `Rtu.No: ${item.id}`;
    rtuLayout.component.passProps.RtuDetail = item;
    Navigation.push(ComponentIds.RtuList, rtuLayout);
  };

// karthi

  public gotoProfessorList = (id: number) => {
    TrackEvent('assign_professor', {
      conversation_id: id,
    });
    const professorLayout: any = layout.ProfessorList;
    const layoutProps: any = {
      passProps: {
        conversationId: id,
        page:'Rtu',
        component:'RtuList'
      },
    };
    Object.assign(professorLayout.component, layoutProps);
    Navigation.push(ComponentIds.RtuList, professorLayout);
  };

  public loadItem: any = (data: any) => {
    if (data.item.message_type !== 'Requested' ) {
      const avatar = RTU_AVATAR_TYPE[data.item.message_type];


      const isCaseClosed =
      data.item.message_type === 'RTU Completed' ||
      data.item.message_type === 'Case Closed'
        ? true
        : false;
      return (
        <View style={styles.listItemStyle}>
          <List style={{marginRight: 14}}>
            <ListItem
              avatar={true}
              onPress={this.gotoRtuDetail.bind(this, data.item)}>
              <Left style={{alignSelf: 'center'}}>
                <TextAvatar
                  backgroundColor={avatar?.color === undefined ? Color.type_requested : avatar.color}
                  size={60}
                  type={'circle'}>
                  {avatar?.text === undefined ? 'UD' : avatar.text}
                </TextAvatar>
              </Left>
              <Body>
                <Text numberOfLines={1}>
                  Rtu:{' '}
                  {RTU_CASE_TYPE[data.item.message_type]
                    ? `${RTU_CASE_TYPE[data.item.message_type]}_`
                    : ''}
                  {data.item.id}
                </Text>
                <Text
                  note={true}
                  numberOfLines={1}
                  style={styles.itemSecondaryText}>
                  {' '}
                  {data.item.mobile_no}
                </Text>
                <Text
                  note={true}
                  numberOfLines={1}
                  style={styles.itemSecondaryText}>
                  {data.item.message_type}
                </Text>
                {/* karthi */}
                {this.props.authData.data.role === 'Admin' &&
                  data.item.assigned_to === null &&
                  !isCaseClosed && (
                    <Button
                      onPress={this.gotoProfessorList.bind(this, data.item.id)}
                      style={styles.assignButton}>
                      <Text style={{fontSize: 9}}>Assign To</Text>
                    </Button>
                  )}
                {this.props.authData.data.role === 'Admin' &&
                  data.item.assigned_to !== null && (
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
                  )}
                {this.props.authData.data.role === 'Admin' &&
                  data.item.assigned_to !== null &&
                  !isCaseClosed && (
                    <Button
                      onPress={this.gotoProfessorList.bind(this, data.item.id)}
                      style={styles.assignButton}>
                      <Text style={{fontSize: 9}}>Reassign to</Text>
                    </Button>
                  )}
                  {/* {this.props.authData.data.role === 'Professor' &&
                  data.item.assigned_to !== null &&
                  !isCaseClosed && (
                    <Button
                      onPress={this.gotoProfessorList.bind(this, data.item.id)}
                      style={styles.assignButton}>
                      <Text style={{fontSize: 9}}>Reassign to</Text>
                    </Button>
                  )} */}
              </Body>
              <Right>
                <View style={{flexDirection: 'column'}}>
                  <Text style={styles.timeStyle}>
                    {moment(data.item.updated_at).fromNow()}
                  </Text>
                  <View style={{alignSelf: 'flex-end'}}>
                    {data.item.unread_message_count !== 0 && (
                      <Badge style={styles.badgeStyle}>
                        <Text>
                          {data.item.unread_message_count < 100
                            ? data.item.unread_message_count
                            : '99+'}
                        </Text>
                      </Badge>
                    )}
                  </View>
                </View>
              </Right>
            </ListItem>
          </List>
        </View>
      );
    }
  };

  public render() {
    const {rtu} = this.props;
    const {
      isPageLoading,
      searchText,
      toDatePickerVisible,
      fromDatePickerVisible,
      dateFilterVisible,
      fromDate,
      toDate,
      minimumDate,
    } = this.state;
    
    return (
      <Root>
        {rtu.lastSync !== '' && this.updateLastSync(rtu.lastSync)}
        <View style={styles.searchViewStyle}>
          <View style={{flex: 1}}>
            <Item regular={true} style={styles.itemStyle}>
              <Input
                placeholder="Search by case (or) mobile number..."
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
                  style={{marginRight: 8}}
                  onPress={this.clearFilter.bind(this.props)}
                />
              ) : (
                <MaterialIcons
                  name="search"
                  size={28}
                  color={Color.primary}
                  style={{marginRight: 8}}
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
                    minimumDate={minimumDate}
                    maximumDate={new Date()}
                  />
                </Item>
              )}
            </View>
          </View>
        )}
        <Container>
          {isPageLoading && <PageLoader />}
          {!isPageLoading && size(rtu.data) > 0 && (
            <View>
              <List style={styles.listStyle}>
                <FlatList
                  data={rtu.data}
                  renderItem={this.loadItem.bind(this.props)}
                  keyExtractor={this.itemId.bind(this.props)}
                  onEndReached={this.loadMore}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    rtu.pagination.isLastPage ? null : PageLoader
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
                rtu.filterType === ''
                  ? 'filter-outline'
                  : 'filter-remove-outline'
              }
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity>

          {!isPageLoading && size(rtu.data) <= 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>No RTUs available</Text>
            </View>
          )}
        </Container>
      </Root>
    );
  }
}

function mapStatetoProps(state: any) {
  return {
    rtu: state.rtu,
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(RtuListPage);
