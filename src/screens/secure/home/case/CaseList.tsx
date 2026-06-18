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
import {CaseParams, StateType} from './CaseList.d';
import {Navigation} from 'react-native-navigation';
import {
  ToastAndroid,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import {
  fetchCaseList,
  conversationSolution,
  saveSolution,
} from './Case.actions';
import {updateCaseCurrentPage} from '../../../../redux/actions/Case/UpdateCaseCurrentPage';
import PageLoader from '../../../../components/PageLoader';
import styles from './StyleSheet';
import {size, capitalize} from 'lodash';
import AlertMessage from '../../../../components/AlertMessage';
import TextAvatar from 'react-native-text-avatar';
import {Color} from '../../../../styles';
import {
  MESSAGES,
  FEEDBACK_TIMER,
  DOSAGE_REMINDER,
} from '../../../../constants/constant';
import {ComponentIds} from '../../../../constants';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {clearCases} from '../../../../redux/actions/Case/ClearCase';
import {addCaseSearchText} from '../../../../redux/actions/Case/FiterData';
import {TrackScreen, TrackEvent} from '../../../../lib/analytics';
import DialogInput from '../../../../components/DialogInput';

class CaseListPage extends Component<any, StateType> {
  constructor(props: any) {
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
    await this.props.dispatch(clearCases());
    await this.fetchData();
  }

  public componentDidDisappear() {
    this.props.dispatch(clearCases());
  }

  public fetchData = () => {
    this.props
      .dispatch(fetchCaseList())
      .then((response: any) => {
        this.setState({isPageLoading: false});
        this.loadCaseCount();
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        this.setState({isPageLoading: false});
      });
  };

  public loadCaseCount() {
    const title = capitalize(this.props.caseData.cattleType);
    Navigation.mergeOptions(this.props.componentId, {
      topBar: {
        title: {
          text: `${title}-Case List`,
        },
        subtitle: {
          text: `s: ${this.props.caseData.pagination.totalCount}`,
          fontSize: 12,
        },
      },
    });
  }

  public loadMore = () => {
    const isLastPage = this.props.caseData.pagination.isLastPage;
    const currentPage = this.props.caseData.pagination.currentPage;
    if (!isLastPage) {
      this.props.dispatch(updateCaseCurrentPage(currentPage + 1));
      this.fetchData();
    }
  };

  public askConfirmation = (data: any) => {
    AlertMessage({
      title: MESSAGES.solution,
      message: MESSAGES.solutionProvide,
      onPress: () => this.conversationsSolution(data),
    });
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
        Navigation.popTo(ComponentIds.Conversation);
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
      });
  };

  public loadItem: any = (data: any) => {
    return (
      <View style={styles.listItemStyle}>
        <List style={{marginRight: 14}}>
          <ListItem
            avatar={true}
            onPress={this.askConfirmation.bind(this, data.item)}>
            <Left>
              <TextAvatar
                backgroundColor={
                  data.index % 2 === 0 ? Color.evenColor : Color.oddColor
                }
                size={60}
                type={'circle'}>
                {`${data.item.case_name[0].toUpperCase()}${data.item.case_name[1].toUpperCase()}`}
              </TextAvatar>
            </Left>
            <Body>
              <Text numberOfLines={1}>{data.item.case_name}</Text>
              <Text
                note={true}
                numberOfLines={1}
                style={styles.itemSecondaryText}>
                Case No : {data.item.case_no}
              </Text>
              <Text
                note={true}
                numberOfLines={1}
                style={styles.itemSecondaryText}>
                Species Name : {data.item.cattle_type}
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

  saveCaseName = (name: any) => {
    if (size(name) > 0) {
      this.closeModal();
      this.setState({isCaseSaving: true});
      const params = {
        solution: {
          case_name: name,
          cattle_type: this.props.caseData.cattleType,
          feedback_reminder: FEEDBACK_TIMER,
          dosage_reminder: DOSAGE_REMINDER[this.props.caseData.cattleType],
        },
      };
      this.props
        .dispatch(saveSolution(params))
        .then((response: string) => {
          this.setState({isCaseSaving: false});
          ToastAndroid.show(response, ToastAndroid.BOTTOM);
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
          {!isPageLoading && size(caseData.data) > 0 && (
            <View>
              <List style={styles.listStyle}>
                <FlatList
                  data={caseData.data}
                  renderItem={this.loadItem.bind(this.props)}
                  keyExtractor={this.itemId.bind(this.props)}
                  onEndReached={this.loadMore}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    caseData.pagination.isLastPage ? null : PageLoader
                  }
                />
              </List>
            </View>
          )}
          {!isPageLoading && size(caseData.data) <= 0 && (
            <View style={styles.noData}>
              <Text style={styles.noDataText}>No cases available</Text>
            </View>
          )}
          
          {/* karthi */}


          {/* <TouchableOpacity
            style={styles.fabButton}
            onPress={this.gotoAddSolution.bind(this.props)}>
            <MaterialCommunityIcon
              name="plus"
              size={38}
              color={Color.secondary}
            />
          </TouchableOpacity> */}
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
          )}
          <DialogInput
            isDialogVisible={modalVisible}
            title="Add Solution"
            message="Case Name"
            hintInput="Enter case name"
            submitInput={this.saveCaseName.bind(this.props)}
            closeDialog={this.closeModal.bind(this.props)}
          />
        </Container>
      </Root>
    );
  }
}

function mapStatetoProps(state: any) {
  return {
    caseData: state.solutionCase,
  };
}

export default connect(mapStatetoProps)(CaseListPage);
