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
  Button,
  ActionSheet
} from 'native-base';
import React, {Component} from 'react';
import {Navigation} from 'react-native-navigation';
import {Alert, BackHandler, FlatList, Keyboard, ToastAndroid, TouchableOpacity} from 'react-native';
import {isUndefined, map, size} from 'lodash';
import moment from 'moment';
import {connect} from 'react-redux';
import PageLoader from '../../../../components/PageLoader';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {Color} from '../../../../styles';
import styles from '../../home/conversation/StyleSheet';
import {
  clearFeedbackDateFilters,
  clearFeedbacks,
  clearFeedbackSearchValue,
  clearFilterType,
} from '../../../../redux/actions/Feedback/ClearFeedback';
import {
  addFeedbackFromDate,
  addFeedbackSearchText,
  addFeedbackToDate,
  addFilterType,
} from '../../../../redux/actions/Feedback/FiterData';
import {feedbackLastSync} from '../../../../redux/actions/Feedback/FeedbackLastSync';
import {StateType} from './Feedback.d';
import {fetchFeedbackData} from './Feedback.actions';
import {updateFeedbackCurrentPage} from '../../../../redux/actions/Feedback/UpdateFeedbackCurrentPage';
import {
  CASE_TYPE,
  AVATAR_TYPE,
  MOMENT_LOCALE,
  FEEDBACK_ACTION_SHEET_DATA,
} from '../../../../constants/constant';
import TextAvatar from 'react-native-text-avatar';
import {TrackScreen, TrackEvent} from '../../../../lib/analytics';
import Icon from 'react-native-vector-icons/AntDesign';
import * as layout from '../../../../navigation/layouts';
import {ComponentIds} from '../../../../constants';

let timeoutId: any;

class FeedbackListPage extends Component<any, StateType> {
  constructor(props: any) {
    super(props);
    TrackScreen('Feedback List');
    this.state = {
      isPageLoading: false,
      searchText: this.props.feedback.searchValue,
      filtertypes: this.props.feedback.filterTypes,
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
          TrackEvent('refresh_feedback', {});
          this.syncFeedback();
        }
      },
    );

    moment.updateLocale('en', {relativeTime: MOMENT_LOCALE});

    Navigation.events().registerComponentDidAppearListener(
      ({componentId: compId}) => {
        if (props.componentId === compId) {
          if (size(this.props.feedback.data) === 0) {
            this.setState({isPageLoading: true});
          }
          if ((this.state.filtertypes).length === 1) {
            // this.addfiltertypes();
          }
          this.fetchData();
        }
      },
    );

    if (this.props.feedback.fromDate && this.props.feedback.toDate) {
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
    const fDate = moment(this.props.feedback.fromDate).format('DD-MM-YYYY');
    const tDate = moment(this.props.feedback.toDate).format('DD-MM-YYYY');
    this.setState({
      dateFilterVisible: true,
      fromDate: fDate,
      toDate: tDate,
    });
  };

  public syncFeedback = () => {
    this.setState({isPageLoading: true});
    this.props.dispatch(clearFeedbacks());
    this.fetchData();
  };

  updateLastSync = (lastSync: any) => {
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: {
          text: `Total Feedback: ${this.props.feedback.pagination.totalCount}`,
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
    await this.props.dispatch(clearFeedbacks());
    await this.props.dispatch(addFeedbackSearchText(text));
    await this.fetchData();
  };

  clearFilter = () => {
    Keyboard.dismiss();
    this.setState({isPageLoading: true});
    this.setState({searchText: ''});
    this.props.dispatch(clearFeedbacks());
    this.props.dispatch(clearFeedbackSearchValue());
    this.fetchData();
  };

//   public addfiltertypes = () =>{
//     this.props
//        .dispatch(fetchFilterTypes()).then((res:any)=>{
// this.setState({filtertypes:[...this.state.filtertypes,...res.conversations]})
//        })
//   }

  public fetchData = () => {
    this.props
      .dispatch(fetchFeedbackData())
      .then((response: any) => {
        this.setState({isPageLoading: false});
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(feedbackLastSync(dateTime));
      })
      .catch((error: string) => {
        const dateTime = moment().format('DD-MM-YYYY, h:mm:ss a');
        this.props.dispatch(feedbackLastSync(dateTime));
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        this.setState({isPageLoading: false});
      });
  };

  public itemId = (data: any) => {
    return data.id.toString();
  };

  public loadMore = () => {
    const isLastPage = this.props.feedback.pagination.isLastPage;
    const currentPage = this.props.feedback.pagination.currentPage;
    if (!isLastPage) {
      this.props.dispatch(updateFeedbackCurrentPage(currentPage + 1));
      this.fetchData();
    }
  };

  showDateFilter = () => {
    const fromDate = this.props.feedback.fromDate;
    const toDate = this.props.feedback.toDate;

    this.setState({
      dateFilterVisible: !this.state.dateFilterVisible,
      fromDate: '',
      toDate: '',
      minimumDate: new Date(),
    });
    if (fromDate !== '' && toDate !== '') {
      this.props.dispatch(clearFeedbackDateFilters());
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
    const toDate = this.props.feedback.toDate;

    this.setState({
      fromDate: dateFormat,
      minimumDate: date,
      filterFromDate: filterDate,
    });
    this.hideFromDatePicker();
    if (toDate !== '') {
      this.setState({isPageLoading: true});
      await this.props.dispatch(addFeedbackFromDate(filterDate));
      await this.fetchData();
    }
  };

  public handleToDate = async (date: any) => {
    this.props.dispatch(clearFeedbacks());
    const dateFormat = moment(date).format('DD-MM-YYYY');
    const filterDate = moment(date).format('YYYY-MM-DD');
    await this.props.dispatch(addFeedbackFromDate(this.state.filterFromDate));
    await this.props.dispatch(addFeedbackToDate(filterDate));
    this.setState({toDate: dateFormat, isPageLoading: true});
    await this.fetchData();
    this.hideToDatePicker();
  };

  public gotoFeedbackDetail = (item: any) => {
    TrackEvent('feedback_detail_clicked', {
      conversation_id: item.id,
    });
    const chatLayout: any = layout.FeedbackDetail;
    chatLayout.component.options.topBar.title.text = item.mobile_no;
    chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;
    chatLayout.component.passProps.FeedbackDetail = item;
    Navigation.push(ComponentIds.feedbackList, chatLayout);
  };



  handleActionSheet = () => {
    TrackEvent('conversation_filter_clicked', {});
    const ACTION_TYPES: any = [];
    map(FEEDBACK_ACTION_SHEET_DATA, (type, i) => {
      if (type === 'All') {
        ACTION_TYPES.push({
          text: type,
          icon:
            this.props.feedback.filterType === '' &&
            this.props.feedback.searchValue === ''
              ? 'ios-radio-button-on'
              : 'ios-radio-button-off',
          iconColor: Color.primary,
        });
      } else {
        return ACTION_TYPES.push({
          text: type,
          icon:
            this.props.feedback.filterType === type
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
        const typeName = FEEDBACK_ACTION_SHEET_DATA[buttonValue];
        if (typeName === 'All') {
          this.filterAll();
        } else {
          this.filterType(typeName);

        }
      },
    );
  };


  
  filterAll = () => {
    this.props.dispatch(clearFilterType());
    this.setState({isPageLoading: true});
    this.fetchData();
    this.syncFeedback();
  };

  filterType = (type: string) => {
    if (!isUndefined(type)) {
      this.setState({isPageLoading: true});
      this.props.dispatch(clearFeedbacks());
      this.props.dispatch(addFilterType(type));
      this.fetchData();
    }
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
        page:'feedback'
      },
    };
    Object.assign(professorLayout.component, layoutProps);
    Navigation.push(ComponentIds.feedbackList, professorLayout);
  };




  public loadItem: any = (data: any) => {
    if (data.item.message_type !== 'Requested') {
      const avatar = AVATAR_TYPE[data.item.message_type];


      // karthi
     
      const isCaseClosed =
      data.item.message_type === 'Feedback Completed' ||
      data.item.message_type === 'Case Closed'
        ? true
        : false;


      return (
        <View style={styles.listItemStyle}>
          <List style={{marginRight: 14}}>
            <ListItem
              avatar={true}
              onPress={this.gotoFeedbackDetail.bind(this, data.item)}>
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
                  Case:{' '}
                  {CASE_TYPE[data.item.message_type]
                    ? `${CASE_TYPE[data.item.message_type]}_`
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


              </Body>
            </ListItem>
          </List>
        </View>
      );
    }
  };

  public render() {
    const {feedback} = this.props;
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
        {feedback.lastSync !== '' && this.updateLastSync(feedback.lastSync)}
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
          {!isPageLoading && size(feedback.data) > 0 && (
            <View>
              <List style={styles.listStyle}>
                <FlatList
                  data={feedback.data}
                  renderItem={this.loadItem.bind(this.props)}
                  keyExtractor={this.itemId.bind(this.props)}
                  onEndReached={this.loadMore}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    feedback.pagination.isLastPage ? null : PageLoader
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
                feedback.filterType === ''
                  ? 'filter-outline'
                  : 'filter-remove-outline'
              }
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity>

          {!isPageLoading && size(feedback.data) <= 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>No Feedback available</Text>
            </View>
          )}
        </Container>
      </Root>
    );
  }
}

function mapStatetoProps(state: any) {
  return {
    feedback: state.feedback,
    // karthi
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(FeedbackListPage);
