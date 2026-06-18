import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ToastAndroid,
  BackHandler,
  ScrollView,
  Image,
} from 'react-native';
import { Navigation } from 'react-native-navigation';
import {
  Container,
  List,
  ListItem,
  Left,
  Body,
  Right,
  Item,
  Input,
} from 'native-base';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { Color } from '../../../styles';
import styles from './StyleSheet';
import { connect } from 'react-redux';
import PageLoader from '../../../components/PageLoader';
import TextAvatar from 'react-native-text-avatar';
import cro from '../../../assets/pngwing.com.png';
import location from '../../../assets/pin.png';
import headset from '../../../assets/customer-service-headset.png';
import farmer from '../../../assets/farmer.png';

import qs from 'qs';

import {
  CASE_TYPE,
  AVATAR_TYPE,
  MOMENT_LOCALE,
} from '../../../constants/constant';
import moment from 'moment';
import { TrackScreen, TrackEvent } from '../../../lib/analytics';
import { http } from '../../../lib/http';
import { toString, values } from 'lodash';
import { color } from '@rneui/base';

const DoctorCaseList = ({
  componentId,
  conversation,
  vetId,
  message_type,
  todat,
  fromdat,
  title,
  status,
  assignee_id,
  role
}) => {

  const [isPageLoading, setIsPageLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [filteredData, setFilteredData] = useState([]);
  const [data, setData] = useState([]);
  const [totalPage, setTotalPage] = useState(0);

  useEffect(() => {
    TrackScreen('Doctors List');
    // moment.updateLocale('en', {relativeTime: MOMENT_LOCALE});

    Promise.all([
      AntDesign.getImageSource('sync', 22, 'white'),
      AntDesign.getImageSource('left', 23, 'white'),
    ]).then(([syncIcon, backIcon]) => {
      Navigation.mergeOptions(componentId, {
        topBar: {
          // rightButtons: [{id: 'refreshButton', icon: syncIcon}],
          leftButtons: [{ id: 'BackButton', icon: backIcon }],
        },
      });
    });

    const listener =
      Navigation.events().registerNavigationButtonPressedListener(
        ({ buttonId }) => {
          if (buttonId === 'refreshButton') {
            TrackEvent('refresh_Doctors', {});
            setIsPageLoading(true);
            setTimeout(() => setIsPageLoading(false), 1000);
          } else if (buttonId === 'BackButton') {
            Navigation.pop(componentId);
          }
        },
      );

    BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => {
      listener.remove();
      BackHandler.removeEventListener('hardwareBackPress', backAction);
    };
  }, [componentId, conversation]);

  useEffect(() => {
    const listener = Navigation.events().registerComponentDidAppearListener(
      ({ componentId: id }) => {
        if (id === componentId) {
          doctorList();
        }
      },
    );

    return () => listener.remove();
  }, [componentId, vetId, message_type]);

  const backAction = () => {
    ToastAndroid.show('Press back again to exit', ToastAndroid.SHORT);
    setTimeout(() => BackHandler.exitApp(), 500);
    return true;
  };

  const handleSearch = text => {
    setSearchText(text);
    if (text.length >= 2) {
      const filtered =
        data?.filter(
          item =>
            item?.id?.toString().includes(text) ||
            item?.name?.toLowerCase().includes(text.toLowerCase()),
        ) || [];
      setFilteredData(filtered);
    } else {
      setFilteredData(data);
    }
  };

  const clearSearch = () => {
    setSearchText('');
    setFilteredData(data);
  };

  const gotoEditPage = item => {
    TrackEvent('edit_case', { case_id: item.id });
    Navigation.push(componentId, {
      component: {
        name: 'ViewDoctorPage',
        passProps: {
          doctorData: item,
        },
        options: {
          topBar: {
            title: {
              text: `${role === "CRM" || role === "SM" ? "View Case" : "Edit Case"}: ${item.id}`,
            },

          },
        },
      },
    });
  };

  // const doctorList = async () => {
  //   try {
  //     setIsPageLoading(true);

  //     // if (message_type) {
  //     // for (i = 0; i < message_type.length; i++) {
  //     //   let types = message_type[i];

  //     const params = {
  //       vet_id: vetId,
  //       from: fromdat.current,
  //       to: todat.current,

  //       messageTypes: message_type,
  //     };
  //     // }
  //     const res = await http.get('v1/conversations/doctors', {params});

  //     let conversations = res?.conversations || [];

  //     // if (message_type) {
  //     //   conversations = conversations.filter(
  //     //     item => item.message_type === message_type,
  //     //   );
  //     // }

  //     setTotalPage(conversations?.length);

  //     setData(conversations);
  //     setFilteredData(conversations);
  //   } catch (error) {
  //     console.error('Error fetching doctor list:', error);
  //     ToastAndroid.show('Failed to load doctor list', ToastAndroid.SHORT);
  //   } finally {
  //     setIsPageLoading(false);
  //   }
  // };

  const doctorList = async () => {
    try {
      setIsPageLoading(true);

      let formattedMessageTypes = [];

      if (Array.isArray(message_type)) {
        if (message_type.length === 1) {
          formattedMessageTypes = [message_type[0], message_type[0]];
        } else {
          formattedMessageTypes = message_type;
        }
      } else if (message_type) {
        formattedMessageTypes = [message_type, message_type];
      }

      const params = {
        page: 1,
        perPage: 1000,
        from: fromdat?.current || fromdat,
        to: todat?.current || todat,
        vet_id: vetId,
      };

      if (status) {
        params.status = status;
      }

      if (formattedMessageTypes) {
        params.messageTypes = formattedMessageTypes;
      }

      if (assignee_id) {
        params.assignee_id = assignee_id;
      }


      const res = await http.get('v1/conversations/doctors', {
        params,
        paramsSerializer: params =>
          qs.stringify(params, { arrayFormat: 'repeat' }),
      });

      const conversations = res?.conversations || [];
      setTotalPage(res?.pagination?.totalCount);
      setData(conversations);
      setFilteredData(conversations);
    } catch (error) {
      console.error('Error fetching doctor list:', error);
      const errResponse = error?.response;
      const errorMessage =
        errResponse?.data?.errors?.[0] ??
        errResponse?.data?.message ??
        error?.message ??
        'Failed to load doctor list';
      ToastAndroid.show(errorMessage, ToastAndroid.SHORT);
    } finally {
      setIsPageLoading(false);
    }
  };

  // useEffect(() => {
  //   doctorList();
  // }, [totalPage]);

  useEffect(() => {
    Navigation.mergeOptions(componentId, {
      topBar: {
        title: { text: `${title} : ${totalPage || 0}` },
      },
    });
  }, [totalPage, componentId]);

  const renderItem = ({ item }) => {
    if (item.message_type !== 'Requested') {
      const avatar = AVATAR_TYPE[item.message_type] || {
        color: Color.type_requested,
        text: 'DV',
      };
      return (
        <View>
          <List style={{ marginRight: 14 }}>
            <ListItem
              avatar
              onPress={() => gotoEditPage(item)}
              style={styles.listItemStyle}>
              {/* Avatar Section */}
              <Left style={{ alignSelf: 'center' }}>
                <TextAvatar
                  backgroundColor={'#d020b0bf'}
                  size={60}
                  type="circle">
                  {avatar.text}
                </TextAvatar>
              </Left>

              {/* Center Text Section */}
              <Body
                style={{
                  justifyContent: 'flex-start',
                  flexDirection: 'column',
                  paddingVertical: 17,
                }}>
                <Text numberOfLines={1} style={{ marginBottom: 4 }}>
                  Case No: {item.id}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingTop: 5,
                  }}>
                  <Image
                    source={farmer}
                    style={{
                      width: 20,
                      height: 20,
                      tintColor: 'green',
                      marginRight: 2,
                    }}
                  />
                  <Text
                    ellipsizeMode="tail"
                    numberOfLines={1}
                    style={[
                      styles.itemSecondaryText,
                      {
                        // padding: 5,
                        // maxWidth: 120,
                        flexWrap: 'wrap',
                        textAlign: 'right',
                        textAlignVertical: 'center',
                        flexShrink: 1,
                      },
                    ]}>
                    {item?.name}
                  </Text>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingTop: 5,
                  }}>
                  <Image
                    source={location}
                    style={{
                      width: 14,
                      height: 14,
                      tintColor: '#cd1b7dff',
                      marginRight: 8,
                    }}
                    resizeMode="contain"
                  />
                  <Text
                    ellipsizeMode="tail"
                    numberOfLines={1}
                    style={[
                      styles.itemSecondaryText,
                      {
                        // padding: 5,
                        // maxWidth: 120,
                        flexWrap: 'wrap',
                        textAlign: 'auto',
                        textAlignVertical: 'center',
                        flexShrink: 1,
                      },
                    ]}>
                    {item?.location}
                  </Text>
                </View>
              </Body>

              {/* Right Section */}
              <Right style={{ alignItems: 'flex-end' }}>
                <Text
                  note
                  numberOfLines={1}
                  style={[styles.itemSecondaryText, { marginBottom: 5 }]}>
                  {moment(item.created_at).format('DD-MM-YYYY HH:mm')}
                </Text>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingTop: 5,
                  }}>
                  <Image
                    source={headset}
                    style={{
                      width: 20,
                      height: 20,
                      tintColor: 'green',
                      marginRight: 2,
                    }}
                  />
                  <Text
                    ellipsizeMode="tail"
                    numberOfLines={2}
                    style={[
                      styles.itemSecondaryText,
                      {
                        maxWidth: 120,
                        flexWrap: 'wrap',
                        textAlign: 'right',
                        textAlignVertical: 'center',
                        flexShrink: 1,
                      },
                    ]}>
                    {item?.assigned_to}
                  </Text>
                </View>
              </Right>
            </ListItem>
          </List>
        </View>
      );
    }
  };

  return (
    <Container>
      <View style={styles.searchViewStyle}>
        <View style={{ flex: 1 }}>
          <Item regular style={styles.itemStyle}>
            <Input
              placeholder="Enter Case No (or) Username"
              value={searchText}
              onChangeText={handleSearch}
              maxLength={6}
            // keyboardType="number-pad"
            />
            {searchText ? (
              <MaterialIcons
                name="close"
                size={28}
                color={Color.primary}
                style={{ marginRight: 8 }}
                onPress={clearSearch}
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
      </View>
      {isPageLoading ? (
        <PageLoader />
      ) : filteredData?.length > 0 ? (
        <ScrollView>
          <List style={styles.listStyle}>
            <FlatList
              data={filteredData}
              renderItem={renderItem}
              keyExtractor={item => item?.id?.toString()}
              scrollEnabled={true}
            />
          </List>
        </ScrollView>
      ) : (
        <View style={styles.noData}>
          <Text style={styles.noDataText}>No cases available</Text>
        </View>
      )}
    </Container>
  );
};

function mapStateToProps(state) {
  return {
    authData: state.auth,
  };
}

export default connect(mapStateToProps)(DoctorCaseList);
