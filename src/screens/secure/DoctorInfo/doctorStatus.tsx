import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
  Modal,
} from 'react-native';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import DateTimePicker from '@react-native-community/datetimepicker';
import { http, http1 } from '../../../lib/http';
import { Navigation } from 'react-native-navigation';
import { ComponentIds } from '../../../constants';
import moment from 'moment';
import { Color } from '../../../styles';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Input, Item } from 'native-base';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { store } from '../../../redux/store';
import { ActivityIndicator } from 'react-native';
interface DoctorCase {
  vet?: { id: number; name: string };
  doctor: string;
  num_cases?: number;
  completed_cases?: number;
  pending_cases?: number;
  doctor_earnings?: number | string;
  revenue?: number | string;
  num_orders?: number;
  conversion_rate: number;
  conversations?: any[];
}

const DoctorStatus = (props: {
  authData: { data: { web_admin_role: string } };
  componentId: 'Doctor Status';
}) => {
  const [selectedDr, setSelectedDr] = useState(null);
  const [cro, setCro] = useState([]);
  const [states, setStates] = useState([]);
  const [selectedState, setSelectedState] = useState(null);
  const [cropersonName, setCropersonName] = useState('');
  const [croPerson, setCroPerson] = useState(null);
  const [menuVisible, setMenuVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const fromdat = useRef(moment().format('YYYY-MM-DD'));
  const todat = useRef(moment().format('YYYY-MM-DD'));
  const [dataTime, setDataTime] = useState('Today');
  const [fromDate, setFromDate] = useState(moment().format('YYYY-MM-DD'));
  const [toDate, setToDate] = useState(moment().format('YYYY-MM-DD'));
  const [fromDateVisible, setFromDateVisible] = useState(false);
  const [toDateVisible, setToDateVisible] = useState(false);
  // Date Filter States
  const webAdminRole = store.getState().auth.data.web_admin_role;

  const isFSO = webAdminRole === 'SM' || webAdminRole === 'FSO';

  const [pendingCaseList, setPendingCaseList] = useState<DoctorCase[]>([]);
  const [caseList, setCaseList] = useState<DoctorCase[]>([]);

  // const getPendingCaseList = async () => {
  //   const params = { from: fromDate, to: toDate, status: 'pending' };
  //   if (croPerson) {
  //     params.assignee_id = croPerson;
  //   }
  //   if (selectedState) {
  //     params.state_name = selectedState;
  //   }
  //   const res = await http.get('v1/conversations/doctors', { params });

  //   const grouped = res?.conversations.reduce((acc: any, item: any) => {
  //     const doctorName = item.doctor || 'No Doctor';

  //     if (!acc[doctorName]) {
  //       acc[doctorName] = {
  //         doctor: doctorName,
  //         vetId: item.vet_id || null,
  //         conversations: [],
  //       };
  //     }

  //     acc[doctorName].conversations.push(item);

  //     return acc;
  //   }, {});

  //   const data = Object.values(grouped).map((item: any) => ({
  //     doctor: item.doctor,
  //     vetId: item.vetId,
  //     count: item.conversations.length,
  //     conversations: item.conversations,
  //   }));

  //   setPendingCaseList(data);
  // };

  const getDoctorCaseList = async () => {
    setLoading(true);

    const params = {
      from: fromDate,
      to: toDate,
    };

    if (croPerson) {
      params.assignee_id = croPerson;
    }
    if (selectedState && selectedState.state_name !== 'All') {
      params.state_name = selectedState.state_name;
    }

    try {
      const res = await http.get(
        'v1/conversations/dashboard/doctors/crm',
        { params }
      );

      const processed = res?.data?.map(item => {
        const pending_cases =
          (item.num_cases || 0) - (item.completed_cases || 0);

        return {
          ...item,
          pending_cases,
        };
      });

      setCaseList(processed);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getCros();
    getStates();
    // getPendingCaseList();
    getDoctorCaseList();
  }, []);

  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        await Promise.all([getDoctorCaseList()]);
      } catch (e) {
        console.error('Error fetching data:', e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fromDate, toDate, croPerson, selectedState]);

  const handlePendingClick = (item: any) => {
    Navigation.push(props.componentId, {
      component: {
        name: 'DoctorCaseList',
        passProps: {
          componentId: props.componentId,
          doctor: item.doctor,
          vetId: item.vet?.id,
          conversations: item.conversations,
          // message_type: item.conversations.map((c: any) => c.message_type),
          fromdat: fromDate,
          todat: toDate,
          status: 'Pending',
          title: 'Pending Cases',
          assignee_id: croPerson,
          role: webAdminRole,
        },
      },
    });
  };
  const handleCompletedClick = (item: any) => {
    Navigation.push(props.componentId, {
      component: {
        name: 'DoctorCaseList',
        passProps: {
          componentId: props.componentId,
          doctor: item.doctor,
          vetId: item.vet?.id,
          conversations: item.conversations,
          // message_type: item.conversations.map((c: any) => c.message_type),
          fromdat: fromDate,
          todat: toDate,
          status: 'completed',
          title: 'Completed Cases',
          assignee_id: croPerson,
          role: webAdminRole,
        },
      },
    });
  };

  const getCros = async () => {
    // const web_admin_role = isFSO ? 'FSO' : 'Cro';
    const params = { page: 1, perPage: 100 };

    try {
      const response = await http.get('/v1/team_members', { params });
      const list = response?.data?.professors || response?.data || [];
      const allOption = { id: 0, name: 'All' };
      setCro([allOption, ...list]);
    } catch (error) {
      console.error('Error fetching CROs/FSOs:', error);
    }
  };

  const getStates = async () => {
    try {
      const res = await http1.get('v1/states');
      const allOption = { state_name: 'All' };
      setStates([allOption, ...res?.data]);
    } catch (e) { }
  };

  const adminAccess = [
    { id: 'today', text: 'Today', color: Color.darkColor },
    { id: 'yesterday', text: 'Yesterday', color: Color.darkColor },
    { id: 'week', text: 'This Week', color: Color.darkColor },
    { id: 'month', text: 'This Month', color: Color.darkColor },
    { id: 'custom', text: 'Custom', color: Color.darkColor },
  ];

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
    // mergeTopBar(title);
  };

  useEffect(() => {
    if (dataTime !== 'Custom') {
      setLoading(true);
      getDoctorCaseList();
      setTimeout(() => setLoading(false), 1000);
    }
  }, [dataTime]);

  useEffect(() => {
    const setupTopBar = async () => {
      const moreIcon = await MaterialIcons.getImageSource(
        'more-vert',
        24,
        'white',
      );

      Navigation.mergeOptions(props.componentId, {
        topBar: {
          title: {
            text: `${dataTime}`,
            color: '#FFFFFF',
          },
          background: {
            color: 'green',
          },
          rightButtons: [
            {
              id: 'MORE_BUTTON',
              icon: moreIcon,
            },
          ],
        },
      });
    };

    setupTopBar();
  }, [props.componentId, dataTime]);
  Navigation.events().registerNavigationButtonPressedListener(({ buttonId }) => {
    if (buttonId === 'MORE_BUTTON') {
      setMenuVisible(true);
    }
  });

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
      getDoctorCaseList();
      setTimeout(() => setLoading(false), 1000);
    }
  };
  return (

    <ScrollView>
      <Modal
        animationType="fade"
        transparent={true}
        visible={menuVisible}
        onRequestClose={() => setMenuVisible(false)}>
        <TouchableOpacity
          activeOpacity={1}
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.5)',
            justifyContent: 'flex-start',
            alignItems: 'flex-end',
            paddingTop: -40,
            paddingRight: 10,
          }}
          onPress={() => setMenuVisible(false)}>
          <View
            style={{
              backgroundColor: 'white',
              borderRadius: 5,
              width: 200,
              paddingTop: -20,

              marginTop: 60,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.25,
              shadowRadius: 4,
              elevation: 10,
            }}>
            {adminAccess.map((item, index) => (
              <TouchableOpacity
                key={item.id}
                style={{
                  padding: 15,
                  borderBottomWidth: 2,
                  borderBottomColor: '#eee',
                }}
                onPress={() => handleTimeFilter(item.id)}>
                <Text
                  style={{
                    color: '#000',
                    fontSize: 16,
                    fontWeight: '600',
                    alignSelf: 'center',
                  }}>
                  {item.text}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {dataTime === 'Custom' && (
        <View style={{ padding: 10, backgroundColor: 'white' }}>
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              width: '100%',
            }}>
            {/* From Date */}
            <View style={{ width: '47%' }}>
              <Item
                regular
                style={{
                  borderRadius: 8,
                  width: '100%',
                  paddingRight: 5,
                  borderColor: 'green',
                  paddingLeft: 5,
                }}>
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

            {/* To Date */}
            <View style={{ width: '47%' }}>
              <Item
                regular
                style={{
                  borderRadius: 8,
                  width: '100%',
                  paddingRight: 5,
                  borderColor: 'green',
                  paddingLeft: 5,
                }}>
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
      <View
        style={{
          padding: 10,
          marginTop: 15,
          backgroundColor: 'white',
        }}>
        {/* {selectedState ? ( */}
        <Text
          style={{
            position: 'absolute',
            left: 25,
            top: 1,
            fontSize: 13,
            color: 'gray',
            backgroundColor: 'white',
            paddingHorizontal: 4,
            zIndex: 1,
          }}>
          State
        </Text>
        {/* ) : null} */}
        <SelectDropdown
          data={states}
          onSelect={selectedItem => {
            setSelectedState(selectedItem);
          }}
          defaultButtonText={'All'}
          buttonTextAfterSelection={selectedItem => selectedItem.state_name}
          rowTextForSelection={item => item.state_name}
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
          dropdownStyle={styles.dropdown1DropdownStyle}
          rowStyle={styles.dropdown1RowStyle}
          rowTextStyle={styles.dropdown1RowTxtStyle}
          defaultValueByIndex={0}
        />
      </View>

      <View
        style={{
          padding: 10,
          marginTop: -5,
          backgroundColor: 'white',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        {/* {croPerson ? ( */}
        <Text
          style={{
            position: 'absolute',
            left: 25,
            top: 1,
            fontSize: 13,
            color: 'gray',
            backgroundColor: 'white',
            paddingHorizontal: 4,
            zIndex: 1,
          }}>
          {isFSO ? 'Select Fso' : 'Select Cro'}
        </Text>
        {/* ) : null} */}
        <SelectDropdown
          data={cro}
          onSelect={selectedItem => {
            setCropersonName(selectedItem.name);
            setCroPerson(selectedItem.id);
          }}
          // defaultButtonText={isFSO ? 'Select FSO' : 'Select CRO'}
          defaultButtonText={'All'}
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
          dropdownStyle={styles.dropdown1DropdownStyle}
          rowStyle={styles.dropdown1RowStyle}
          rowTextStyle={styles.dropdown1RowTxtStyle}
          defaultValueByIndex={0}
        />
      </View>

      <View style={styles.container}>
        {/* 1. Pending Cases */}
        <View style={styles.card}>
          {loading && (
            <View style={styles.loaderContainer}>
              <ActivityIndicator size="large" color="green" />
              <Text style={styles.loadingText}>Loading...</Text>
            </View>
          )}
          <Text style={styles.title}>Cases & Earnings</Text>

          <View style={styles.subRow}>
            <Text style={styles.subText}>🟠 Pending</Text>
            <Text style={styles.subText}>🟢 Completed</Text>
            <Text style={styles.subText}> ₹ Earnings</Text>
          </View>


          <View style={styles.headerRow}>
            <Text style={[styles.header, { flex: 2, textAlign: 'left' }]}>
              Doctors
            </Text>
            <Text style={[styles.header, { flex: 1 }]}>🟠</Text>
            <Text style={[styles.header, { flex: 1 }]}>🟢</Text>
            <Text style={[styles.header, { flex: 1 }]}> ₹</Text>
          </View>

          {caseList.map((doc, index) => (
            <View key={index} style={styles.row}>
              <Text style={[styles.label, { flex: 2 }]}>{doc?.vet?.name}</Text>

              <TouchableOpacity
                style={{ flex: 1 }}
                disabled={doc.pending_cases === 0}
                onPress={() => handlePendingClick(doc)}>
                <Text
                  style={[
                    styles.clickableNumber,
                    doc.pending_cases === 0 && {
                      color: 'black',
                      textDecorationLine: 'none',
                    },
                  ]}>
                  {doc.pending_cases}
                </Text>
              </TouchableOpacity>

              {/* <Text style={[styles.value, { flex: 1 }]}>
                {doc.completed_cases}
              </Text> */}
              <TouchableOpacity
                style={{ flex: 1 }}
                disabled={doc.completed_cases === 0}
                onPress={() => handleCompletedClick(doc)}>
                <Text
                  style={[
                    styles.clickableCom,
                    doc.completed_cases === 0 && {
                      color: 'black',
                      textDecorationLine: 'none',
                    },
                  ]}>
                  {doc.completed_cases}
                </Text>
              </TouchableOpacity>

              <Text style={styles.value}>{doc.doctor_earnings}</Text>
            </View>
          ))}
        </View>

        {/* 2. Completed Cases Summary */}
        <View style={styles.card}>
          <Text style={styles.title}>Orders & Revenue</Text>
          <View style={styles.headerRow}>
            <Text style={[styles.header, { flex: 2, textAlign: 'left' }]}>
              Doctors
            </Text>
            <Text style={[styles.header, { flex: 1.5 }]}>Orders</Text>
            <Text style={[styles.header, { flex: 0 }]}>Conv. Rate(%)</Text>

            <Text style={[styles.header, { flex: 1 }]}>Rev.</Text>
          </View>

          {caseList.map((doc, idx) => (
            <View key={idx} style={styles.row}>
              <Text style={[styles.label, { flex: 2 }]}>{doc?.vet?.name}</Text>
              <Text style={[styles.value, { flex: 1 }]}>{doc.num_orders || 0}</Text>
              <Text style={[styles.value, { flex: 1 }]}>{(doc.conversion_rate.toFixed(1)) || 0}</Text>


              <Text style={[styles.value, { flex: 1 }]}>{doc.revenue}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
};

export default DoctorStatus;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  topBar: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 14,
    marginBottom: 16,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  topBarTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1b5e20',
    marginBottom: 12,
    textAlign: 'center',
  },
  dateFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  dateButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f8f0',
    borderRadius: 10,
    marginHorizontal: 10,
    borderWidth: 1,
    borderColor: '#2e8b57',
  },
  dateText: {
    fontSize: 15,
    color: '#2e8b57',
    fontWeight: '600',
    marginRight: 8,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 16,
    borderRadius: 14,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: 'green',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
    color: '#1b5e20',
    textAlign: 'center',
  },
  subRow: {
    flexDirection: 'row',
    justifyContent: 'center', // center align
  },
  subText: {
    fontSize: 12,
    color: '#555',
    marginRight: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#2e8b57',
    marginBottom: 15,
  },
  subHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    backgroundColor: '#f0f8f0',
    borderRadius: 8,
    marginVertical: 10,
  },
  header: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#000',
    textAlign: 'center',
  },
  subHeader: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#2e8b57',
    textAlign: 'center',
  },
  flex2: { flex: 2, textAlign: 'left' },
  label: {
    flex: 2,
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  value: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    textAlign: 'center',
    alignSelf: 'center',
  },
  valueCenter: {
    flex: 1,
    fontSize: 17,
    fontWeight: '500',
    color: '#2e8b57',
    textAlign: 'center',
  },
  clickableNumber: {
    fontSize: 18,
    fontWeight: '500',
    color: 'red',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  clickableCom: {
    fontSize: 18,
    fontWeight: '500',
    color: 'green',
    textDecorationLine: 'underline',
    textAlign: 'center',
  },
  dropdownContainer: {
    marginVertical: 12,
    zIndex: 1000,
  },
  dropdown1BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#2e8b57',
  },
  dropdown1BtnTxtStyle: {
    color: '#000',
    textAlign: 'left',
    fontSize: 16,
  },
  dropdown1DropdownStyle: { backgroundColor: '#EFEFEF', borderRadius: 8 },
  dropdown1RowStyle: {
    backgroundColor: '#EFEFEF',
    borderBottomColor: '#C5C5C5',
  },
  dropdown1RowTxtStyle: {
    color: '#000',
    textAlign: 'left',
    fontSize: 16,
  },
  inputWrap: {
    padding: 10,
    // flex: 1,
    justifyContent: 'space-between',
    flexDirection: 'column',
  },
  filterDateItem: {
    padding: 5,
    height: 42,
    width: 170,
    borderColor: 'green',
    borderWidth: 1,
    marginBottom: -15,
  },
  filterDateIcon: {
    color: Color.iconColor,
    fontSize: 34,
  },
  loaderContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)', // light overlay
    zIndex: 999,
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: 'green',
    fontWeight: '600',
  },
});
