import React, {Component} from 'react';
import {
  Text,
  View,
  Container,
  List,
  ListItem,
  Left,
  Body,
  Item,
  Input,
  Root,
} from 'native-base';
import {connect} from 'react-redux';
import {Navigation} from 'react-native-navigation';
import {
  ToastAndroid,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  fetchSolutionList,
  conversationSolution,
  saveSolution,
} from './SolutionsList.actions';
import {updateCaseCurrentPage} from '../../../redux/actions/Solutions/UpdateCaseCurrentPage';
import {clearCases} from '../../../redux/actions/Solutions/ClearCase';
import {addCaseSearchText} from '../../../redux/actions/Solutions/FiterData';
import PageLoader from '../../../components/PageLoader';
import styles from './StyleSheet';
import {size, capitalize} from 'lodash';
import TextAvatar from 'react-native-text-avatar';
import {Color} from '../../../styles';
import {
  MESSAGES,
  FEEDBACK_TIMER,
  DOSAGE_REMINDER,
} from '../../../constants/constant';
import {ComponentIds} from '../../../constants';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {TrackScreen, TrackEvent} from '../../../lib/analytics';
import DialogInput from '../../../components/DialogInput';
import {StateType, CaseParams} from './SolutionsList';

interface Props {
  dispatch: Function;
  componentId: string;
  conversationId?: string;
  caseData: {
    cattleType: string;
    data: any[];
    error: boolean;
    pagination: {
      currentPage: number;
      endAt: number | null;
      isFirstPage: boolean;
      isLastPage: boolean;
      nextPage: number | null;
      perPage: number;
      prevPage: number | null;
      startAt: number | null;
      totalCount: number;
      totalPages: number;
    };
    searchValue: string;
    submitted: boolean;
  };
  onSelectCase?: (selectedCase: {case_no: string; case_name: string}) => void;
}

class SolutionsList extends Component<Props, StateType> {
  constructor(props: Props) {
    super(props);
    TrackScreen('Case List');
    this.state = {
      isPageLoading: false,
      searchText: '',
      modalVisible: false,
      isCaseSaving: false,
    };
    Navigation.events().bindComponent(this);
  }

  public async componentDidAppear() {
    this.setState({isPageLoading: true});
    await this.fetchData();
  }

  public componentDidDisappear() {
    this.props.dispatch(clearCases());
  }

  public fetchData = async () => {
    try {
      const response = await this.props.dispatch(
        fetchSolutionList(this.props.cattle_type),
      );
      this.setState({isPageLoading: false});
      this.loadCaseCount();
    } catch (error) {
      ToastAndroid.show(
        typeof error === 'string' ? error : 'Failed to fetch solutions',
        ToastAndroid.BOTTOM,
      );
      this.setState({isPageLoading: false});
    }
  };

  public loadCaseCount() {
    const title = capitalize(this.props.caseData.cattleType || 'Cases');
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: {
          text: `${title} - ${this.props.caseData.pagination.totalCount}`,
        },
        subtitle: {
          fontSize: 12,
        },
      },
    });
  }

  public loadMore = () => {
    const {isLastPage, currentPage} = this.props.caseData.pagination;
    if (!isLastPage) {
      this.props.dispatch(updateCaseCurrentPage(currentPage + 1));
      this.fetchData();
    }
  };

  public conversationsSolution = (data: any) => {
    TrackEvent('case_closed', {
      case_no: data.case_no,
      case_name: data.case_name,
      cattle_type: this.props.caseData.cattleType,
    });
    const id = this.props.conversationId;
    const params: CaseParams = {
      case_no: data.case_no,
      case_name: data.case_name,
    };
    conversationSolution(id, params)
      .then((response: any) => {
        ToastAndroid.show(response, ToastAndroid.BOTTOM);
        Navigation.popTo(ComponentIds.Conversation, {
          passProps: {
            selectedCase: {
              case_no: data.case_no,
              case_name: data.case_name,
            },
          },
        });
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
      });
  };

  public selectCase = (data: any) => {
    const selectedCase = {
      case_no: data.case_no,
      case_name: data.case_name,
    };

    if (this.props.onSelectCase) {
      this.props.onSelectCase(selectedCase);
    }

    Navigation.pop(this.props.componentId);
  };

  public loadItem = ({item, index}: {item: any; index: number}) => {
    return (
      <View style={styles.listItemStyle}>
        <List style={{marginRight: 14}}>
          <ListItem avatar onPress={() => this.selectCase(item)}>
            <Left>
              <TextAvatar
                backgroundColor={
                  index % 2 === 0 ? Color.evenColor : Color.oddColor
                }
                size={60}
                type={'circle'}>
                {item.case_name.length > 1
                  ? `${item.case_name[0].toUpperCase()}${item.case_name[1].toUpperCase()}`
                  : item.case_name[0]?.toUpperCase() || ''}
              </TextAvatar>
            </Left>
            <Body>
              <Text numberOfLines={1}>{item.case_name}</Text>
              <Text note style={styles.itemSecondaryText}>
                Case No: {item.case_no}
              </Text>
              <Text note style={styles.itemSecondaryText}>
                Species Name: {item.cattle_type}
              </Text>
            </Body>
          </ListItem>
        </List>
      </View>
    );
  };

  public itemId = (data: any) => {
    return data.id.toString();
  };

  setSearchText = (text: string) => {
    this.setState({searchText: text});
    if (text.length === 0) {
      this.clearSearch();
    }
    if (text.length !== 0) {
      this.setState({isPageLoading: true});
      this.props.dispatch(clearCases());
      this.props.dispatch(addCaseSearchText(text));
      this.fetchData();
    }
  };

  clearSearch = () => {
    this.setState({isPageLoading: true});
    this.props.dispatch(clearCases());
    this.setState({searchText: ''});
    this.props.dispatch(addCaseSearchText(''));
    this.fetchData();
  };

  gotoAddSolution = () => {
    TrackEvent('add_solution', {});
    this.setState({modalVisible: true});
  };

  closeModal = () => {
    this.setState({modalVisible: false});
  };

  saveCaseName = (name: string) => {
    if (name?.length > 0) {
      this.closeModal();
      this.setState({isCaseSaving: true});
      const params = {
        solution: {
          case_name: name,
          cattle_type: this.props.caseData.cattleType || '',
          feedback_reminder: FEEDBACK_TIMER,
          dosage_reminder:
            DOSAGE_REMINDER[this.props.caseData.cattleType] || [],
        },
      };
      this.props
        .dispatch(saveSolution(params))
        .then((response: string) => {
          this.setState({isCaseSaving: false});
          ToastAndroid.show(response, ToastAndroid.BOTTOM);
          this.fetchData();
        })
        .catch((error: string) => {
          this.setState({isCaseSaving: false});
          ToastAndroid.show(error, ToastAndroid.BOTTOM);
        });
    }
  };

  public render() {
    const {caseData} = this.props;
    const {isPageLoading, searchText, isCaseSaving, modalVisible} = this.state;

    return (
      <Root>
        <View style={styles.searchViewStyle}>
          <Item regular={true} style={styles.itemStyle}>
            <Input
              placeholder="Search by case name..."
              value={searchText}
              onChangeText={this.setSearchText.bind(this.props)}
              maxLength={10}
            />
            {searchText !== '' ? (
              <MaterialCommunityIcon
                name="close"
                size={28}
                color={Color.primary}
                style={{marginRight: 8}}
                onPress={this.clearSearch.bind(this.props)}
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
        <Container>
          {isPageLoading && <PageLoader />}
          {!isPageLoading && caseData.data.length > 0 && (
            <View>
              <List style={styles.listStyle}>
                <FlatList
                  data={caseData.data}
                  renderItem={this.loadItem}
                  keyExtractor={this.itemId}
                  onEndReached={this.loadMore}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    caseData.pagination.isLastPage ? null : <PageLoader />
                  }
                />
              </List>
            </View>
          )}
          {!isPageLoading && caseData.data.length === 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>No cases available</Text>
            </View>
          )}
          {/* <TouchableOpacity
            style={styles.fabButton}
            onPress={this.gotoAddSolution}>
            <MaterialCommunityIcon
              name="plus"
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity>
          {isCaseSaving && (
            <View style={styles.overLayLoader}>
              <ActivityIndicator
                size="large"
                color={Color.secondaryLoader}
                style={{backgroundColor: 'rgba(0,0,0,0)'}}
              />
              <Text style={{color: Color.lightText}}>
                Saving solution please wait...
              </Text>
            </View>
          )} */}
          {/* <DialogInput
            isDialogVisible={modalVisible}
            title="Add Solution"
            message="Case Name"
            hintInput="Enter case name"
            submitInput={this.saveCaseName}
            closeDialog={this.closeModal}
          /> */}
        </Container>
      </Root>
    );
  }
}

function mapStateToProps(state: any) {
  return {
    caseData: state.solutions || {
      cattleType: '',
      data: [],
      error: false,
      pagination: {
        currentPage: 1,
        endAt: null,
        isFirstPage: false,
        isLastPage: false,
        nextPage: 0,
        perPage: 10,
        prevPage: null,
        startAt: null,
        totalCount: 0,
        totalPages: 0,
      },
      searchValue: '',
      submitted: false,
    },
  };
}

export default connect(mapStateToProps)(SolutionsList);
