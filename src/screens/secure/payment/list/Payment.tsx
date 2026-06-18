import {size} from 'lodash';
import moment from 'moment';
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
} from 'native-base';
import React, {Component} from 'react';
import {Alert, BackHandler, FlatList, Keyboard, ToastAndroid} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import {Navigation} from 'react-native-navigation';
import TextAvatar from 'react-native-text-avatar';
import Icon from 'react-native-vector-icons/AntDesign';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {connect} from 'react-redux';

import PageLoader from '../../../../components/PageLoader';
import {
  MOMENT_LOCALE,
  PAYMENT_MESSAGE,
  PAYMENT_TYPE,
} from '../../../../constants/constant';
import {TrackEvent, TrackScreen} from '../../../../lib/analytics';
import {
  clearPaymentDateFilters,
  clearPayments,
  clearPaymentSearchValue,
} from '../../../../redux/actions/Payment/ClearPayments';
import {
  addPaymentFromDate,
  addPaymentSearchText,
  addPaymentToDate,
} from '../../../../redux/actions/Payment/FilterData';
import {paymentLastSync} from '../../../../redux/actions/Payment/PaymentLastSync';
import {updatePaymentCurrentPage} from '../../../../redux/actions/Payment/UpdatePaymentCurrentPage';
import {Color} from '../../../../styles';
import styles from '../../home/conversation/StyleSheet';
import {fetchPaymentsData} from './Payment.actions';
import {StateType} from './Payment.d';

let timeoutId: any;

class PaymentListPage extends Component<any, StateType> {
  constructor(props: any) {
    super(props);
    TrackScreen('Payment List');
    this.state = {
      isPageLoading: false,
      searchText: this.props.payments.searchValue,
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
          TrackEvent('refresh_payments', {});
          this.syncPaymentsData();
        }
      },
    );

    moment.updateLocale('en', {relativeTime: MOMENT_LOCALE});

    Navigation.events().registerComponentDidAppearListener(
      ({componentId: compId}) => {
        if (props.componentId === compId) {
          if (size(this.props.payments.data) === 0) {
            this.setState({isPageLoading: true});
          }
          this.fetchData();
        }
      },
    );

    if (this.props.payments.fromDate && this.props.payments.toDate) {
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
    const fDate = moment(this.props.payments.fromDate).format('DD-MM-YYYY');
    const tDate = moment(this.props.payments.toDate).format('DD-MM-YYYY');
    this.setState({
      dateFilterVisible: true,
      fromDate: fDate,
      toDate: tDate,
    });
  };

  public syncPaymentsData = () => {
    this.setState({isPageLoading: true});
    this.props.dispatch(clearPayments());
    this.fetchData();
  };

  updateLastSync = (lastSync: any) => {
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: {
          text: `Amount Received: \u20B9 ${this.props.payments.totalAmount}`,
        },
        subtitle: {
          text: `Last synced on ${lastSync}`,
          fontSize: 10,
        },
      },
    });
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
    await this.props.dispatch(clearPayments());
    await this.props.dispatch(addPaymentSearchText(text));
    await this.fetchData();
  };

  clearFilter = () => {
    Keyboard.dismiss();
    this.setState({isPageLoading: true});
    this.setState({searchText: ''});
    this.props.dispatch(clearPayments());
    this.props.dispatch(clearPaymentSearchValue());
    this.fetchData();
  };

  public fetchData = () => {
    this.props
      .dispatch(fetchPaymentsData())
      .then((response: any) => {
        this.setState({isPageLoading: false});
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(paymentLastSync(dateTime));
      })
      .catch((error: string) => {
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(paymentLastSync(dateTime));
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        this.setState({isPageLoading: false});
      });
  };

  public itemId = (data: any) => {
    return data.id.toString();
  };

  public loadMore = () => {
    const isLastPage = this.props.payments.pagination.isLastPage;
    const currentPage = this.props.payments.pagination.currentPage;
    if (!isLastPage) {
      this.props.dispatch(updatePaymentCurrentPage(currentPage + 1));
      this.fetchData();
    }
  };

  showDateFilter = () => {
    const fromDate = this.props.payments.fromDate;
    const toDate = this.props.payments.toDate;

    this.setState({
      dateFilterVisible: !this.state.dateFilterVisible,
      fromDate: '',
      toDate: '',
      minimumDate: new Date(),
    });
    if (fromDate !== '' && toDate !== '') {
      this.props.dispatch(clearPaymentDateFilters());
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
    const toDate = this.props.payments.toDate;
    this.setState({
      fromDate: dateFormat,
      minimumDate: date,
      filterFromDate: filterDate,
    });
    this.hideFromDatePicker();
    if (toDate !== '') {
      this.setState({isPageLoading: true});
      await this.props.dispatch(addPaymentFromDate(filterDate));
      await this.fetchData();
    }
  };

  public handleToDate = async (date: any) => {
    this.props.dispatch(clearPayments());
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    await this.props.dispatch(addPaymentFromDate(this.state.filterFromDate));
    await this.props.dispatch(addPaymentToDate(filterDate));
    this.setState({toDate: dateFormat, isPageLoading: true});
    await this.fetchData();
    this.hideToDatePicker();
  };

  public loadItem: any = (data: any) => {
    const avatar = PAYMENT_TYPE[data.item.type_of_payment];
    const currentDate = moment().format('YYYY-MM-DD hh:mm a');
    const expiryDate = moment(data.item.expires_at).format(
      'YYYY-MM-DD hh:mm a',
    );
    const isPaymentExpired = moment(expiryDate).isBefore(currentDate);
    const paymentMessage = PAYMENT_MESSAGE[data.item.type_of_payment];
    return (
      <View style={styles.listItemStyle}>
        <List style={{marginRight: 14}}>
          <ListItem avatar={true}>
            <Left style={{alignSelf: 'center'}}>
              <TextAvatar
                backgroundColor={avatar?.color === undefined ? Color.type_requested : avatar.color}
                size={60}
                type={'circle'}>
                  {avatar?.text === undefined ? 'UD' : avatar.text}
              </TextAvatar>
            </Left>
            <Body>
              <Text numberOfLines={1}>{data.item.mobile_no}</Text>
              <Text note={true} numberOfLines={1}>
                Amount Paid:
                <Text style={{fontWeight: 'bold'}}>
                  {'\u20B9'} {data.item.amount}
                </Text>
              </Text>
              <Text note={true} numberOfLines={1}>
                {paymentMessage}
              </Text>
              <Text
                note={true}
                numberOfLines={1}
                style={styles.itemSecondaryText}>
                {isPaymentExpired ? (
                  <Text style={styles.subscriptionText}>
                    Subscription Expired
                  </Text>
                ) : (
                  <Text note={true} numberOfLines={1}>
                    Expires on:
                    <Text style={{fontWeight: 'bold'}}>
                      {moment(data.item.expires_at).format('DD-MM-YYYY hh:mm')}
                    </Text>
                  </Text>
                )}
              </Text>
            </Body>
          </ListItem>
        </List>
      </View>
    );
  };

  public render() {
    const {payments} = this.props;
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
        {payments.lastSync !== '' && this.updateLastSync(payments.lastSync)}
        <View style={styles.searchViewStyle}>
          <View style={{flex: 1}}>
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
          {!isPageLoading && size(payments.data) > 0 && (
            <View>
              <List style={styles.listStyle}>
                <FlatList
                  data={payments.data}
                  renderItem={this.loadItem.bind(this.props)}
                  keyExtractor={this.itemId.bind(this.props)}
                  onEndReached={this.loadMore}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    payments.pagination.isLastPage ? null : PageLoader
                  }
                />
              </List>
            </View>
          )}

          {!isPageLoading && size(payments.data) <= 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>Payments not available</Text>
            </View>
          )}
        </Container>
      </Root>
    );
  }
}

function mapStatetoProps(state: any) {
  return {
    payments: state.payments,
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(PaymentListPage);
