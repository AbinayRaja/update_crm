import React, { useEffect, useRef, useState } from 'react';
import { Input, Item, View } from 'native-base';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  Alert,
  Modal,
  ToastAndroid,
  Animated,
  Dimensions,
} from 'react-native';
import { Navigation } from 'react-native-navigation';
import { Color } from '../../../styles';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import LinearGradient from 'react-native-linear-gradient';

import styles from './StyleSheet';
import moment from 'moment';
import { http } from '../../../lib/http';
import { connect, useDispatch } from 'react-redux';
import { useFormik } from 'formik';
import PageLoader from '../../../components/PageLoader';
import AlertMessage from '../../../components/AlertMessage/AlertMessage';
import { onLogout } from '../setting/Setting.actions';
import { publicScreens } from '../../../navigation';
import { VERSION } from '../../../constants/constant';

const DoctorDashboard = ({ authData, componentId }) => {
  const dispatch = useDispatch();
  const isAdmin = authData?.data?.web_admin_role;
  const vetId = authData?.data?.id;

  const [dataTime, setDataTime] = useState('Today');
  const [fromDate, setFromDate] = useState(moment().format('YYYY-MM-DD'));
  const [toDate, setToDate] = useState(moment().format('YYYY-MM-DD'));
  const [fromDateVisible, setFromDateVisible] = useState(false);
  const [toDateVisible, setToDateVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [conversation, setConversation] = useState([]);
  const [menuVisible, setMenuVisible] = useState(false);

  const fromdat = useRef(moment().format('YYYY-MM-DD'));
  const todat = useRef(moment().format('YYYY-MM-DD'));
  const { width } = Dimensions.get('window');

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: { orders: 0 },
    onSubmit: () => { },
  });

  const { resetForm } = formik;

  const confirmLogout = () => {
    AlertMessage({
      title: 'Logout',
      message: 'Do you want to logout from YourFarm?',
      onPress: () => userLogout(),
    });
  };

  const userLogout = () => {
    setLoading(true);
    dispatch(onLogout())
      .then((msg: string) => {
        setLoading(false);
        ToastAndroid.show(msg, ToastAndroid.BOTTOM);
        publicScreens();
      })
      .catch((error: string) => {
        setLoading(false);
        ToastAndroid.show(error, ToastAndroid.BOTTOM);
        publicScreens();
      });
  };

  useEffect(() => {
    const setTopBar = async () => {
      const [logoutIcon, moreIcon] = await Promise.all([
        MaterialIcons.getImageSource('logout', 22, 'white'),
        MaterialIcons.getImageSource('more-vert', 22, 'white'),
      ]);

      const logOutButton = [{ id: 'logout', icon: logoutIcon, color: 'white' }];
      const moreButton = [{ id: 'more', icon: moreIcon, color: 'white' }];

      Navigation.mergeOptions(componentId, {
        topBar: {
          title: { text: dataTime },
          leftButtons: logOutButton,
          rightButtons: moreButton,
        },
      });
    };

    setTopBar();

    const listener =
      Navigation.events().registerNavigationButtonPressedListener(
        ({ buttonId }) => {
          if (buttonId === 'logout') {
            confirmLogout();
          }
          if (buttonId === 'more') {
            setMenuVisible(true);
          }
        },
      );

    return () => listener.remove();
  }, [dataTime, componentId]);

  useEffect(() => {
    const appearListener =
      Navigation.events().registerComponentDidAppearListener(
        ({ componentId: appearedId }) => {
          if (appearedId === componentId) {
            getConversations();
          }
        },
      );

    return () => appearListener.remove();
  }, [componentId]);

  useEffect(() => {
    if (dataTime !== 'Custom') {
      setLoading(true);
      resetForm();
      getConversations();
      setTimeout(() => setLoading(false), 1000);
    }
  }, [dataTime, resetForm]);

  const handleFromDate = date => {
    const dateFormat = moment(date).format('YYYY-MM-DD');
    setFromDate(dateFormat);
    fromdat.current = dateFormat;
    setFromDateVisible(false);
    setToDateVisible(true);
  };

  const handleToDate = date => {
    const dateFormat = moment(date).format('YYYY-MM-DD');
    setToDate(dateFormat);
    todat.current = dateFormat;
    setToDateVisible(false);
    if (fromdat.current) {
      setLoading(true);
      resetForm();
      getConversations();
      setTimeout(() => setLoading(false), 1000);
    }
  };

  const getConversations = async () => {
    setLoading(true);
    try {
      const params = { vet_id: vetId };
      if (fromdat.current) {
        params.from = fromdat.current;
      }
      if (todat.current) {
        params.to = todat.current;
      }

      const response = await http.get('/v1/conversations/dashboard/doctors', {
        params,
      });

      setConversation(response);
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const pendingTypes = ['Direct Treatment', 'Dairy Farm Visit', 'Consultation'];

  const completedCount =
    conversation?.data
      ?.filter(
        item =>
          item.message_type.endsWith('Completed') ||
          item.message_type.endsWith('Followup'),
      )
      ?.reduce((sum, item) => sum + (item.num_cases || 0), 0) || 0;

  const pendingCount =
    conversation?.data
      ?.filter(item => pendingTypes.includes(item.message_type))
      ?.reduce((sum, item) => sum + (item.num_cases || 0), 0) || 0;

  const completedMessageTypes = conversation?.data
    ?.filter(
      item =>
        item.message_type.endsWith('Completed') ||
        item.message_type.endsWith('Followup'),
    )
    .map(item => item.message_type);

  const pendingMessageTypes = conversation?.data
    ?.filter(item => pendingTypes.includes(item.message_type))
    .map(item => item.message_type);

  const handleList = (messageTypes, title) => {
    Navigation.push(componentId, {
      component: {
        name: 'DoctorCaseList',
        passProps: {
          vetId,
          conversation,
          message_type: messageTypes,
          fromdat,
          todat,
          title,
        },
      },
    });
  };

  const handleTimeFilter = filterId => {
    let title = '';
    switch (filterId) {
      case 'yesterday':
        fromdat.current = moment().subtract(1, 'days').format('YYYY-MM-DD');
        todat.current = moment().subtract(1, 'days').format('YYYY-MM-DD');
        setFromDate(fromdat.current);
        setToDate(todat.current);
        title = 'Yesterday';
        break;
      case 'today':
        fromdat.current = moment().format('YYYY-MM-DD');
        todat.current = moment().format('YYYY-MM-DD');
        setFromDate(fromdat.current);
        setToDate(todat.current);
        title = 'Today';
        break;
      case 'week':
        fromdat.current = moment()
          .startOf('week')
          .add(1, 'day')
          .format('YYYY-MM-DD');
        todat.current = moment().format('YYYY-MM-DD');
        setFromDate(fromdat.current);
        setToDate(todat.current);
        title = 'This Week';
        break;

      case 'month':
        fromdat.current = moment().startOf('month').format('YYYY-MM-DD');
        todat.current = moment().format('YYYY-MM-DD');
        setFromDate(fromdat.current);
        setToDate(todat.current);
        title = 'This Month';
        break;
      case 'custom':
        title = 'Custom';
        setFromDateVisible(true);
        break;
    }

    setDataTime(title);
    setMenuVisible(false);
    mergeTopBar(title);
  };

  const mergeTopBar = async title => {
    const [logoutIcon, moreIcon] = await Promise.all([
      MaterialIcons.getImageSource('logout', 22, 'white'),
      MaterialIcons.getImageSource('more-vert', 22, 'white'),
    ]);

    Navigation.mergeOptions(componentId, {
      topBar: {
        title: { text: title },
        leftButtons: [{ id: 'logout', icon: logoutIcon, color: 'white' }],
        rightButtons: [{ id: 'more', icon: moreIcon, color: 'white' }],
      },
    });
  };

  const adminAccess = [
    { id: 'today', text: 'Today', color: Color.darkColor },
    { id: 'yesterday', text: 'Yesterday', color: Color.darkColor },
    { id: 'week', text: 'This Week', color: Color.darkColor },
    { id: 'month', text: 'This Month', color: Color.darkColor },
    { id: 'custom', text: 'Custom', color: Color.darkColor },
  ];

  const baseScale = width < 400 ? 1.05 : 1.1;
  const pendingScale = useRef(new Animated.Value(1)).current;
  const completedScale = useRef(new Animated.Value(1)).current;

  const pulse = animValue => {
    return Animated.loop(
      Animated.sequence([
        Animated.timing(animValue, {
          toValue: baseScale,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(animValue, {
          toValue: 1,
          duration: 400,
          useNativeDriver: true,
        }),
      ]),
    );
  };
  const pendingAnimation = pulse(pendingScale);
  const completedAnimation = pulse(completedScale);

  pendingAnimation.start();
  // completedAnimation.start();

  return (
    <>
      {loading ? (
        <PageLoader />
      ) : (
        <ScrollView style={styles.container}>
          <Modal
            animationType="fade"
            transparent={true}
            visible={menuVisible}
            onRequestClose={() => setMenuVisible(false)}>
            <TouchableOpacity
              activeOpacity={1}
              style={{
                flex: 1,
                alignItems: 'flex-end',
                justifyContent: 'flex-start',
                backgroundColor: 'rgba(0,0,0,0.5)',
                paddingTop: 50,
                paddingRight: 2,
              }}
              onPress={() => setMenuVisible(false)}>
              <View
                style={{
                  backgroundColor: 'white',
                  borderRadius: 5,
                  width: 200,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.3,
                  shadowRadius: 4,
                  elevation: 5,
                }}>
                {adminAccess.map((item, index) => (
                  <TouchableOpacity
                    key={index}
                    style={{
                      padding: 10,
                      borderBottomColor: '#e0e0e0',
                    }}
                    onPress={() => handleTimeFilter(item.id)}>
                    <Text style={{ color: item.color, fontSize: 16 }}>
                      {item.text}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          </Modal>

          {dataTime === 'Custom' && (
            <View style={{ padding: 10, backgroundColor: 'white' }}>
              <View style={styles.dateFilterContainer}>
                <View style={styles.inputWrap}>
                  <Item regular style={styles.filterDateItem}>
                    <Input placeholder="From Date" disabled value={fromDate} />
                    <TouchableOpacity
                      onPress={() => setFromDateVisible(!fromDateVisible)}>
                      <MaterialIcons
                        name="date-range"
                        style={styles.filterDateIcon}
                      />
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={fromDateVisible}
                      mode="date"
                      onConfirm={handleFromDate}
                      onCancel={() => setFromDateVisible(false)}
                      maximumDate={new Date()}
                    />
                  </Item>
                </View>
                <View style={styles.inputWrap}>
                  <Item regular style={styles.filterDateItem}>
                    <Input placeholder="To Date" disabled value={toDate} />
                    <TouchableOpacity
                      onPress={() => setToDateVisible(!toDateVisible)}>
                      <MaterialIcons
                        name="date-range"
                        style={styles.filterDateIcon}
                      />
                    </TouchableOpacity>
                    <DateTimePickerModal
                      isVisible={toDateVisible}
                      mode="date"
                      onConfirm={handleToDate}
                      onCancel={() => setToDateVisible(false)}
                      maximumDate={new Date()}
                    />
                  </Item>
                </View>
              </View>
            </View>
          )}
          <Text style={styles.heading}>
            Welcome {authData?.data?.name || 'Doctor'}
          </Text>
          <View style={{ backgroundColor: '#fff', padding: 10 }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={[styles.card, { flex: 1, marginRight: 5 }]}>
                <Text style={styles.desText}>Total Cases</Text>
                <Text style={styles.numberText}>
                  {conversation?.total_cases}
                </Text>
              </View>
              <View style={[styles.card, { flex: 1, marginLeft: 5 }]}>
                <Text style={styles.desText}>Earnings</Text>
                <Text style={styles.numberText}>
                  ₹ {conversation?.total_doctor_earnings}
                </Text>
              </View>
            </View>
          </View>
          <View style={{ backgroundColor: '#fff', padding: 10 }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <View style={[styles.card, { flex: 1, marginRight: 5 }]}>
                <Text style={styles.desText}>Total Orders</Text>
                <Text style={styles.numberText}>
                  {conversation?.total_orders}
                </Text>
              </View>
              <View style={[styles.card, { flex: 1, marginLeft: 5 }]}>
                <Text style={styles.desText}>Conv.Rate</Text>
                <Text style={styles.numberText}>
                  {conversation?.total_conversion_rate}%
                </Text>
              </View>
            </View>
          </View>

          <Text style={styles.subheading}>Consultations</Text>
          <View style={{ backgroundColor: '#fff', padding: 10 }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Animated.View
                style={[
                  styles.pending,
                  { marginRight: 7, transform: [{ scale: pendingScale }] },
                ]}>
                <TouchableOpacity
                  onPress={() => {
                    if (pendingCount > 0) {
                      handleList(pendingMessageTypes, 'Pending');
                    }
                  }}>
                  <Text style={styles.dessText}>Pending</Text>
                  <Text style={styles.numText}>{pendingCount}</Text>
                </TouchableOpacity>
              </Animated.View>
              <Animated.View
                style={[
                  styles.card,
                  {
                    flex: 1,
                    marginLeft: 7,
                    transform: [{ scale: completedScale }],
                  },
                ]}>
                <TouchableOpacity
                  onPress={() => {
                    if (completedCount > 0) {
                      handleList(completedMessageTypes, 'Completed');
                    }
                  }}>
                  <Text style={styles.desText}>Completed</Text>
                  <Text style={styles.numberText}>{completedCount}</Text>
                </TouchableOpacity>
              </Animated.View>
            </View>
          </View>
          <View
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: '85%',
            }}>
            <Text style={{ color: 'grey', fontSize: 15 }}>
              {VERSION}
            </Text>
          </View>
        </ScrollView>
      )}
    </>
  );
};

function mapStateToProps(state) {
  return {
    authData: state.auth,
  };
}

export default connect(mapStateToProps)(DoctorDashboard);
