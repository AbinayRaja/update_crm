import React, {Component} from 'react';
import {Text, View, Container, List, ListItem, Left, Body} from 'native-base';
import {connect} from 'react-redux';
import {StateType} from './ProfessorList.d';
import {Navigation} from 'react-native-navigation';
import {ToastAndroid, FlatList} from 'react-native';
import {
  fetchProfessorList,
  assignConversations,
  assignUser,
} from './Professor.actions';
import {
  addFilterType,
  clearprofessor,
  updateProfessorCurrentPage,
} from '../../../../redux/actions/Professor/UpdateProfessorCurrentPage';
import PageLoader from '../../../../components/PageLoader';
import styles from './StyleSheet';
import {isUndefined, size} from 'lodash';
import AlertMessage from '../../../../components/AlertMessage';
import TextAvatar from 'react-native-text-avatar';
import {Color} from '../../../../styles';
import {MESSAGES} from '../../../../constants/constant';
import {ComponentIds} from '../../../../constants';
import {TrackScreen} from '../../../../lib/analytics';

class ProfessorListPage extends Component<any, StateType> {
  constructor(props: any) {
    super(props);
    TrackScreen('Case Assigning page');
    this.state = {isPageLoading: false};
    Navigation.events().bindComponent(this);
  }

  public componentDidAppear() {
    if (this.props.page === 'User' || this.props.page === 'Conversation')  {
      this.filterType('Cro');
    } else {
      this.props.dispatch(addFilterType(''));
      this.setState({isPageLoading: true});
      this.fetchData();
    }
  }

  public fetchData = () => {
    this.props
      .dispatch(fetchProfessorList())
      .then((response: any) => {
        this.setState({isPageLoading: false});
      })
      .catch((error: string) => {
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        this.setState({isPageLoading: false});
      });
  };

  public filterType = (type: string) => {
    //  this.props.dispatch(clearUsers());
    // this.props.dispatch(addFilterType(type));
    if (!isUndefined(type)) {
      this.setState({isPageLoading: true});
      this.props.dispatch(clearprofessor());
      this.props.dispatch(addFilterType(type));
      this.fetchData();
    }
  };

  public loadMore = () => {
    const isLastPage = this.props.professorData.pagination.isLastPage;
    const currentPage = this.props.professorData.pagination.currentPage;
    if (!isLastPage) {
      this.props.dispatch(updateProfessorCurrentPage(currentPage + 1));
      this.fetchData();
    }
  };

  public askConfirmation = (data: any) => {
    if (this.props.page === 'User' ||  this.props.page === 'Conversation') {
      AlertMessage({
        title: MESSAGES.confirmationAlert,
        message: `Do you want to assign user to ${data.name}?`,
        onPress: () => this.assignToProfessor(data.id),
      });
    } else {
      AlertMessage({
        title: MESSAGES.confirmationAlert,
        message: `${MESSAGES.assignToProfessor}${data.name}?`,
        onPress: () => this.assignToProfessor(data.id),
      });
    }
  };

  public assignToProfessor = (professorId: number) => {
    const id = this.props.conversationId;
    if (this.props.page === 'User') {
      assignUser(id, professorId)
        .then((res: any) => {
          
          ToastAndroid.show(res, ToastAndroid.BOTTOM);
          Navigation.popTo(ComponentIds.Users);
        })
        .catch((err: any) => {
          ToastAndroid.show(err, ToastAndroid.BOTTOM);
        });
    } else {
      assignConversations(id, professorId)
        .then((response: any) => {
          ToastAndroid.show(response, ToastAndroid.BOTTOM);
          
          // const comp = this.props.component
          // const nav = 'ComponentIds'
          // Navigation.popTo(nav+'.'+comp);
          if (this.props.page === 'Conversation') {
            Navigation.popTo(ComponentIds.Conversation);
          }
          if (this.props.page === 'Rtu') {
            Navigation.popTo(ComponentIds.RtuList);
          }
          if (this.props.page === 'onres') {
            Navigation.popTo(ComponentIds.onlineResourceList);
          }
          if (this.props.page === 'feedback') {
            Navigation.popTo(ComponentIds.feedbackList);
          }
        })
        .catch((error: string) => {
          ToastAndroid.show(error, ToastAndroid.BOTTOM);
        });
    }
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
                {data.item.name}
              </TextAvatar>
            </Left>
            <Body>
              <Text numberOfLines={1}>{data.item.name}</Text>
              <Text
                note={true}
                numberOfLines={1}
                style={styles.itemSecondaryText}>
                {data.item.mobile_no}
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

  public render() {
    const {professorData} = this.props;
    const {isPageLoading} = this.state;
    // karthi
    var professordatalist = professorData.data;
    //  karthi
    if (this.props.page === 'Home' && this.props.role === 'Admin') {
      professordatalist = professorData.data;
    } else if (this.props.page === 'Home' && this.props.role !== 'Admin') {
      professordatalist = professorData.data.filter(function (item: any) {
        if (
          item.name.includes('Dr') ||
          item.name === 'Tamil Selvam M' ||
          item.name === 'Hariharan Andi'
        ) {
          return item;
        }
      });
    } else {
      professordatalist = professorData.data.filter(function (item: any) {
        if (!item.name.includes('Dr')) {
          return item;
        }
      });
    }

    return (
      <Container>
        {isPageLoading && <PageLoader />}
        {!isPageLoading && size(professorData.data) > 0 && (
          <View>
            <List style={styles.listStyle}>
              <FlatList
                // karthi
                data={professordatalist}
                renderItem={this.loadItem.bind(this.props)}
                keyExtractor={this.itemId.bind(this.props)}
                onEndReached={this.loadMore}
                onEndReachedThreshold={0.1}
                ListFooterComponent={
                  professorData.pagination.isLastPage ? null : PageLoader
                }
              />
            </List>
          </View>
        )}
        {!isPageLoading && size(professorData.data) <= 0 && (
          <View style={styles.noData}>
            <Text style={styles.noDataText}>No professores available</Text>
          </View>
        )}
      </Container>
    );
  }
}

function mapStatetoProps(state: any) {
  return {
    professorData: state.professor,
  };
}

export default connect(mapStatetoProps)(ProfessorListPage);
