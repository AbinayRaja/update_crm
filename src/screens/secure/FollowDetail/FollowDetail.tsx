import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ToastAndroid,
  Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon2 from 'react-native-vector-icons/AntDesign';
import DatePicker from 'react-native-date-picker';
import moment from 'moment';
import styles from './StyleSheet';
import SelectDropdown from 'react-native-select-dropdown';
import { http, http1 } from '../../../lib/http';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { Navigation } from 'react-native-navigation';
import { ComponentIds } from '../../../constants';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import axios from 'axios';
import prodEnv from '../../../config/environment';
import { Label } from 'native-base';
import { STATUS_CASE } from '../../../constants/constant';
import * as layout from '../../../navigation/layouts';
import { UserData } from './../../../redux/actions/Users/Users.d';

const FollowDetail = ({ item, webAdminRole, onRefresh }) => {
  if (!item || !item.user) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Error: No user data available</Text>
      </View>
    );
  }

  const [error, setError] = useState(false);
  const [isDisabled, setIsDisabled] = useState(false);
  const [isWhatsAppDisabled, setIsWhatsAppDisabled] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(new Date());
  const [selectedFollowupType, setSelectedFollowupType] = useState('');
  const [followUpTypes, setFollowUpTypes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isNewFollowup, setIsNewFollowup] = useState(false);
  const [fromDatePickerVisible, setFromDatePickerVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [caseStatus, setCaseStatus] = useState(item.case_status || '');
  const [caseStatusOptions, setCaseStatusOptions] = useState([]);
  const RECOVERY_DATE = 'Completely Recovered from the illness';

  // useEffect(() => {
  //   const loadDisabledState = async () => {
  //     try {
  //       const whatsappDisabled = await AsyncStorage.getItem(
  //         `whatsappDisabled_${item.id}`,
  //       );
  //       const saveDisabled = await AsyncStorage.getItem(
  //         `saveDisabled_${item.id}`,
  //       );
  //       if (whatsappDisabled === 'true') setIsWhatsAppDisabled(true);
  //       if (saveDisabled === 'true') setIsDisabled(true);
  //     } catch (err) {
  //       console.error('Error loading disabled state:', err);
  //     }
  //   };
  //   loadDisabledState();
  //   followUpType();
  // }, []);

  const followUpType = async () => {
    setLoading(true);
    try {
      const response = await http1.get('v1/admin/status/type/followup_type');
      const data = response.data.map(e => e.title);
      setFollowUpTypes(data);
    } catch (err) {
      console.error('Error fetching follow-up types:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    Navigation.popTo(ComponentIds.FollowUp);
  };

  const recoveryDateUpdate = async () => {
    try {
      let recoveryDate = null;

      if (selectedDate) {
        recoveryDate = moment(selectedDate, 'DD-MM-YYYY').format('YYYY-MM-DD');
      } else if (item.recovered_at) {
        recoveryDate = moment(item.recovered_at).format('YYYY-MM-DD');
      }

      if (!recoveryDate) {
        console.warn('No recovery date selected or existing');
        return;
      }
      const params = {
        recovered_at: recoveryDate,
        case_status: caseStatus || null,
      };
      const res = await http.put(
        `/v1/conversations/${item?.ref_id}/update_conversation`,
        params,
      );
    } catch (err) {
      console.error('Error updating recovery date:', err);
    }
  };

  const handleupdateFollowUp = async () => {
    if (!selectedFollowupType && !item.followup_type) {
      setError(true);
      ToastAndroid.show('Please select a Follow-up Type.', ToastAndroid.SHORT);
      return;
    }

    if (!commentText.trim()) {
      setError(true);
      ToastAndroid.show('Comment is required.', ToastAndroid.SHORT);
      return;
    }
    if (caseStatus === RECOVERY_DATE) {
      if (!selectedDate.trim()) {
        setError(true);
        ToastAndroid.show('Recovery Date is required.', ToastAndroid.SHORT);
        return;
      }
    }

    setError(false);
    setLoading(true);

    const params = {
      assignee_id: item?.assignee_id,
      user_id: item?.user?.id,
      completed_at: new Date().toISOString(),
      comments: commentText.trim(),
    };

    try {
      if (!item?.user?.id) throw new Error('User ID is missing');

      await recoveryDateUpdate();

      const res = await http.put(`v1/followups/${item.id}`, params);
      // Navigation.popToRoot(ComponentIds.FollowUp);
      if (typeof onRefresh === "function") {
        onRefresh();
      }

      Navigation.pop(ComponentIds.FollowUp);


      setIsDisabled(true);
      // Navigation.pop(ComponentIds.FollowUp);

      ToastAndroid.show('Follow-up saved successfully!', ToastAndroid.SHORT);
    } catch (err) {
      console.error('Error updating follow-up:', err);
      ToastAndroid.show(
        'Failed to save follow-up. Please try again.',
        ToastAndroid.SHORT,
      );
    } finally {
      setLoading(false);
    }
  };

  const handleNextFollowUp = async () => {
    if (!selectedFollowupType) {
      setError(true);
      ToastAndroid.show('Please select a Follow-up Type.', ToastAndroid.SHORT);
      return;
    }

    if (!commentText.trim()) {
      setError(true);
      ToastAndroid.show('Comment is required.', ToastAndroid.SHORT);
      return;
    }

    setLoading(true);

    const params = {
      assignee_id: item?.assignee_id,
      followup_time: date.toISOString(),
      followup_type: selectedFollowupType,
      comments: commentText.trim(),
      user_id: item?.user?.id,
    };

    try {
      await http1.post('v1/admin/followups', params);
      ToastAndroid.show('Follow-up Created successfully!', ToastAndroid.SHORT);
      Navigation.popToRoot(ComponentIds.FollowUp);
    } catch (err) {
      console.error(
        'Error creating follow-up:',
        err.response?.data || err.message,
      );
      ToastAndroid.show('Failed to create follow-up', ToastAndroid.SHORT);
    } finally {
      setLoading(false);
    }
  };

  const handleShow = () => {
    setIsNewFollowup(true);
    setSelectedFollowupType('');
    setCommentText('');
    setDate(new Date());
    setError(false);
  };

  const sendWhatsAppMessage = () => {
    Alert.alert(
      'Confirm Attempts',
      'Sending WhatsApp followup message will mark this completed. You tried 3 times reaching the customer?',
      [
        {
          text: 'No',
          style: 'cancel',
        },
        {
          text: 'Yes',
          onPress: async () => {
            try {
              const Authorization = prodEnv.accessKey;
              const response = await axios.put(
                `${prodEnv.baseURL}/v1/followups/${item.id}/whatsapp`,
                {},
                {
                  headers: { Authorization },
                },
              );

              if (response.status === 200) {
                Alert.alert(
                  'Success',
                  'WhatsApp message sent and followup marked as completed.',
                );
                setIsWhatsAppDisabled(true);
                setIsDisabled(true);
                Navigation.popToRoot(ComponentIds.FollowUp);
              } else {
                Alert.alert('Error', 'Failed to send WhatsApp message.');
              }
            } catch (error) {
              console.error(
                'Error sending WhatsApp message:',
                error?.message,
                error?.config,
              );
              if (error.response) {
                // Alert.alert('Error', `Server error: ${error.response.status}`);
              } else if (error.request) {
                // Alert.alert('Error', 'Network error: Unable to reach the server.');
              } else {
                Alert.alert('Error', `An error occurred: ${error.message}`);
              }
            }
          },
        },
      ],
      { cancelable: false },
    );
  };

  const showFromDatePicker = () => setFromDatePickerVisible(true);
  const hideFromDatePicker = () => setFromDatePickerVisible(false);

  // const handleFromDate = date => {

  //   hideFromDatePicker();
  //   const formattedDate = moment(date).format('DD-MM-YYYY');
  //   setSelectedDate(formattedDate);
  // };

  const getCaseStatus = async () => {
    const res = await http.get('/v1/conversations/case_status_types');

    const formatted =
      res?.case_status?.map(item => ({
        label: item,
      })) || [];

    setCaseStatusOptions(formatted);
  };

  const getUserCaseStatus = async () => {
    const convResponse = await http.get(`/v1/conversations/${item?.ref_id}`);
    setCaseStatus(convResponse?.case_status || '');
  };

  useEffect(() => {
    getCaseStatus();
    getUserCaseStatus();
  }, []);

  const handleCaseList = item => {
    const addCaseLayout: any = layout.ViewPage;

    const userDetails = {
      id: item?.ref_id,
      // usersData: item,
      mobile_no: item?.user?.mobile_no,
      name: item?.user?.name,
      location: item?.user?.location,
      pincode: item?.user?.pincode || '',
      age: item?.user?.age || 0,
      gender: item?.user?.gender || '',
      user_type: item?.user?.user_type || '',
    };

    addCaseLayout.component.passProps = {
      ViewPage: {
        isDeal: false,
        webAdminRole: webAdminRole,
        userDetails,
      },
    };

    Navigation.push(ComponentIds.FollowUp, addCaseLayout);
  };
  const isSelectedDateValid = selectedDate?.trim()?.length > 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text
          style={{
            fontSize: 18,
            fontWeight: '600',
            marginBottom: 10,
            color: 'green',
            alignSelf: 'center',
          }}>
          Followup Details
        </Text>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Name :</Text>
          <Text style={styles.value}>{item.user.name}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Mobile No :</Text>
          <Text style={styles.value}>{item.user.mobile_no}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>Location :</Text>
          <Text style={styles.value}>{item.user.location}</Text>
        </View>
        <View style={styles.infoRow}>
          <Text style={styles.label}>User Type :</Text>
          <Text style={styles.value}>{item.user.user_type}</Text>
        </View>

        {item.completed_at === '' ? (
          <>
            {isNewFollowup ? (
              <View style={{ marginTop: 10, width: '100%' }}>
                <SelectDropdown
                  data={followUpTypes}
                  onSelect={selectedItem => {
                    setSelectedFollowupType(selectedItem);
                    if (selectedItem) setError(false);
                  }}
                  defaultButtonText="Select Followup Type"
                  buttonTextAfterSelection={selectedItem => selectedItem}
                  rowTextForSelection={item => item}
                  buttonStyle={[
                    styles.dropdown1BtnStyle,
                    error &&
                    !selectedFollowupType && {
                      borderColor: 'red',
                      borderWidth: 1,
                    },
                  ]}
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  renderDropdownIcon={isOpened => (
                    <FontAwesome
                      name={isOpened ? 'chevron-up' : 'chevron-down'}
                      color={'#444'}
                      size={18}
                    />
                  )}
                  dropdownIconPosition="right"
                  renderCustomizedButtonChild={selectedItem => (
                    <Text
                      style={{
                        color: selectedItem ? 'green' : 'black',
                        fontWeight: selectedItem ? 'bold' : 'normal',
                      }}>
                      {selectedItem || 'Select Followup Type'}
                    </Text>
                  )}
                  dropdownStyle={styles.dropdown1DropdownStyle}
                  rowStyle={styles.dropdown1RowStyle}
                  rowTextStyle={styles.dropdown1RowTxtStyle}
                />
                {error && !selectedFollowupType && (
                  <Text style={{ color: 'red', marginTop: 5 }}>
                    Followup type is required.
                  </Text>
                )}
                <View style={styles.reminderContainer}>
                  <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
                    FollowUp Time:
                  </Text>
                  <MaterialIcons
                    name="date-range"
                    style={styles.customTimeButton}
                    onPress={() => setOpen(true)}
                  />
                </View>

                {date && (
                  <View style={styles.selectedTimeContainer}>
                    <Text style={styles.selectedTimeText}>
                      {moment(date).format('DD-MM-YYYY HH:mm')}
                    </Text>
                  </View>
                )}
                {open && (
                  <DatePicker
                    date={date}
                    onDateChange={newDate => {
                      setDate(newDate);
                      setOpen(false);
                    }}
                    mode="datetime"
                  />
                )}
              </View>
            ) : (
              <>
                <View style={styles.infoRow}>
                  <Text style={styles.label}>FollowUp Type :</Text>
                  <Text style={styles.value}>{item.followup_type}</Text>
                </View>
                <View style={styles.infoRow}>
                  <Text style={styles.label}>FollowUp Time :</Text>
                  <Text style={styles.value}>
                    {moment(item.followup_time).format('DD-MM-YY HH:mm')}
                  </Text>
                </View>
              </>
            )}
          </>
        ) : (
          <>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Follow-up Type :</Text>
              <Text style={styles.value}>{item.followup_type}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Created On :</Text>
              <Text style={styles.value}>
                {moment(item.created_at).format('DD-MM-YYYY HH:MM')}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Completed On :</Text>
              <Text style={{ color: 'green', fontSize: 16, fontWeight: '800' }}>
                {moment(item.completed_at).format('DD-MM-YYYY HH:MM')}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.label}>Followup Time :</Text>
              <Text style={{ color: 'blue', fontSize: 16, fontWeight: '800' }}>
                {moment(item.followup_time).format('DD-MM-YYYY HH:MM')}
              </Text>
            </View>
          </>
        )}
      </View>
      {item.completed_at !== '' && (
        <View style={[styles.card, { marginTop: 20 }]}>
          <View
            style={{
              // flexDirection: 'row',
              // alignItems: 'center',
              marginBottom: 10,
            }}>
            <Text
              style={{
                fontSize: 18,
                fontWeight: '600',
                color: 'green',
                alignSelf: 'center',
                // padding:10
              }}>
              Case Details
            </Text>

            {item.followup_type === 'Case Status Followup' && (
              <Text
                style={{
                  color: 'blue',
                  fontSize: 16,
                  textDecorationLine: 'underline',
                  fontWeight: '500',
                  marginLeft: 'auto',
                  marginTop: -20,
                }}
                onPress={() => handleCaseList(item)}>
                {item.ref_id}
              </Text>
            )}
          </View>
          <View style={styles.cardRow}>
            <Text style={styles.cardLabel}>Case Status:</Text>
            <Text style={styles.cardValue}>
              {item.case_status || caseStatus || ''}
            </Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Recovery Date :</Text>
            <Text style={{ color: 'black', fontSize: 16, fontWeight: '500' }}>
              {moment(item.recovered_at).format('DD-MM-YYYY')}
            </Text>
          </View>
          {/* <View style={styles.infoRow}>
          <Text style={styles.label}>Case Number:</Text>
          <Text
            onPress={() => handleCaseList(item)}
            style={{
              color: 'blue',
              textDecorationLine: 'underline',
              fontSize: 16,
              fontWeight: '500',
            }}>
            {item.ref_id}
          </Text>
        </View> */}

          <View style={styles.infoRow}>
            <Text style={styles.label}>Comments : </Text>
          </View>
          <ScrollView horizontal={true} style={{ flex: 1 }}>
            {item.comments.map((e, index) => (
              <Text
                key={index}
                style={{
                  padding: 10,
                  marginHorizontal: 5,
                  backgroundColor: '#f0f0f0',
                  borderRadius: 5,
                  width: 300,
                }}>
                {e.comments}
              </Text>
            ))}
          </ScrollView>
        </View>
      )}
      {item.completed_at === '' && (
        <>
          <View style={[styles.card, { marginTop: 20 }]}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 10,
              }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: '600',
                  color: 'green',
                  alignSelf: 'center',
                }}>
                Case Details
              </Text>

              {item.followup_type === 'Case Status Followup' && (
                <Text
                  style={{
                    color: 'blue',
                    fontSize: 16,
                    textDecorationLine: 'underline',
                    fontWeight: '500',
                    marginLeft: 'auto',
                  }}
                  onPress={() => handleCaseList(item)}>
                  {item.ref_id}
                </Text>
              )}
            </View>
            {item.followup_type === 'Case Status Followup' && (
              <>
                <View style={{ padding: 10 }}>
                  {item.case_status || caseStatus ? (
                    <Text
                      style={{
                        position: 'absolute',
                        left: 15,
                        top: -1,
                        fontSize: 13,
                        color: 'gray',
                        backgroundColor: 'white',
                        paddingHorizontal: 4,
                        zIndex: 1,
                      }}>
                      Status of the Case
                    </Text>
                  ) : null}
                  {item.case_status ? (
                    <Text
                      style={{
                        position: 'absolute',
                        left: 15,
                        top: -10,
                        fontSize: 14,
                        color: 'gray',
                        backgroundColor: 'white',
                        paddingHorizontal: 4,
                        zIndex: 1,
                      }}>
                      Status of the Case
                    </Text>
                  ) : null}

                  <SelectDropdown
                    data={caseStatusOptions}
                    defaultValueByIndex={-1}
                    onSelect={selectedItem => {
                      setCaseStatus(selectedItem.label);
                    }}
                    defaultButtonText="Status of the case"
                    buttonTextAfterSelection={selectedItem =>
                      selectedItem.label
                    }
                    rowTextForSelection={item => item.label}
                    renderCustomizedButtonChild={selectedItem => (
                      <View>
                        <Text style={{ color: 'black', paddingLeft: 7 }}>
                          {caseStatus || 'Status of the case'}{' '}
                        </Text>
                      </View>
                    )}
                    buttonStyle={{
                      ...styles.dropdown1BtnStyle,
                      width: '107%',
                      marginRight: -10,
                    }}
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
                    renderCustomizedRowChild={item => (
                      <View>
                        <Text>{item.label}</Text>
                      </View>
                    )}
                  />
                </View>

                {/* ------------------ DATE FIELD ------------------ */}
                <View style={{ padding: 10 }}>
                  {(selectedDate || item?.recovered_at) && (
                    <Text
                      style={{
                        position: 'absolute',
                        left: 15,
                        top: 1,
                        fontSize: 14,
                        color: 'gray',
                        backgroundColor: 'white',
                        paddingHorizontal: 4,
                        zIndex: 1,
                      }}>
                      Recovery Date
                    </Text>
                  )}

                  <View
                    style={{
                      width: '105%',
                      marginLeft: -10,
                      borderWidth: 1,
                      borderColor:
                        caseStatus !== RECOVERY_DATE || isSelectedDateValid
                          ? 'green'
                          : 'red',

                      borderRadius: 8,
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingHorizontal: 10,
                      backgroundColor: '#fff',
                    }}>
                    <TextInput
                      style={{
                        flex: 1,
                        color: '#000',
                        paddingVertical: 12,
                        borderColor: selectedDate ? 'green' : 'red',
                      }}
                      placeholder="Select Recovery Date"
                      placeholderTextColor="#555"
                      keyboardType="numeric"
                      value={selectedDate}
                      editable={caseStatus === RECOVERY_DATE}
                      onChangeText={txt => {
                        const formatted = txt.replace(/[^0-9-]/g, '');

                        if (formatted.length === 10) {
                          const typed = moment(formatted, 'DD-MM-YYYY', true);
                          const createdAt = moment(item?.created_at);

                          if (!typed.isValid()) {
                            Alert.alert(
                              'Invalid Date',
                              'Enter date in DD-MM-YYYY format',
                            );
                            return;
                          }

                          if (typed.isBefore(createdAt, 'day')) {
                            Alert.alert(
                              'Invalid Date',
                              `Recovery date cannot be earlier than ${createdAt.format(
                                'DD-MM-YYYY',
                              )}.`,
                            );
                            return;
                          }
                        }

                        setSelectedDate(formatted);
                      }}
                    />

                    {/* ---- CALENDAR BUTTON ---- */}
                    <TouchableOpacity
                      onPress={showFromDatePicker}
                      disabled={caseStatus !== RECOVERY_DATE}>
                      <FontAwesome
                        name="calendar"
                        size={22}
                        color={caseStatus === RECOVERY_DATE ? 'green' : 'gray'}
                      />
                    </TouchableOpacity>
                  </View>

                  <DateTimePickerModal
                    isVisible={fromDatePickerVisible}
                    mode="date"
                    date={date}
                    onConfirm={d => {
                      const formatted = moment(d).format('DD-MM-YYYY');
                      setSelectedDate(formatted);

                      hideFromDatePicker();
                    }}
                    maximumDate={new Date()}
                    // minimumDate={item?.created_at}
                    minimumDate={moment(item?.created_at).toDate()}
                    onCancel={hideFromDatePicker}
                  />
                </View>
              </>
            )}

            <TextInput
              style={[
                styles.input,
                error &&
                !commentText.trim() && { borderColor: 'red', borderWidth: 1 },
              ]}
              placeholder="Add a comment..."
              value={commentText}
              onChangeText={text => {
                setCommentText(text);
                setError(false);
              }}
              multiline
            />

            <TouchableOpacity
              onPress={sendWhatsAppMessage}
              disabled={isWhatsAppDisabled}
              style={{ marginLeft: 270 }}>
              <View
                style={{
                  backgroundColor: isDisabled ? 'gray' : 'green',
                  borderRadius: 25,
                  padding: 7,
                  width: 45,
                  position: 'relative',
                  top: -45,
                }}>
                <FontAwesome
                  name="whatsapp"
                  size={30}
                  color="white"
                  style={{ textAlign: 'center' }}
                />
              </View>
            </TouchableOpacity>
            {error && !commentText.trim() && (
              <Text style={{ color: 'red', position: 'relative', top: -30 }}>
                Comment is required.
              </Text>
            )}
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginTop: 22,
            }}>
            <TouchableOpacity
              onPress={handleBack}
              style={{
                width: '30%',
                height: 40,
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: 5,
                backgroundColor: '#FFF',
                borderWidth: 1,
                padding: 10,
                borderColor: 'lightgreen',
              }}>
              <Text style={{ fontSize: 16, textAlign: 'center', color: 'black' }}>
                Back
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={
                isNewFollowup ? handleNextFollowUp : handleupdateFollowUp
              }
              disabled={loading || isDisabled}
              style={[
                {
                  width: '68%',
                  height: 40,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: 5,
                  marginLeft: '2%',
                },
                loading || isDisabled
                  ? { backgroundColor: 'gray' }
                  : { backgroundColor: 'green' },
              ]}>
              <Text style={{ fontSize: 16, textAlign: 'center', color: 'white' }}>
                {loading ? 'Processing...' : 'Complete'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  );
};

export default FollowDetail;
