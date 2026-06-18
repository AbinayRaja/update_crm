/* eslint-disable react-native/no-inline-styles */
import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Text,
  View,
  Switch,
  ActivityIndicator,
} from 'react-native';
import styles from './StyleSheet';

import SelectDropdown from 'react-native-select-dropdown';
import { useDispatch, connect } from 'react-redux';
import { getCroNames } from '../CroDashboard/CroDashboard.actions';
import { http } from '../../../lib/http';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

interface CroDashboardProps {
  authData: {
    data: {
      id: string;
    };
  };
}

interface CroAssignment {
  assigned: boolean;
  user_type?: string;
}

const CroDashboard = (props: CroDashboardProps) => {
  const dispatch = useDispatch();
  const [croData, setCroData] = useState<{ id: string; name: string }[]>([]);
  const [croCurrentSts, setCroCurrentSts] = useState<
    { id: string; status_type: string }[]
  >([]);
  const [croAssignment, setCroAssignment] = useState<{ [key: string]: boolean }>(
    {},
  );
  const [croUserTypes, setCroUserTypes] = useState<{ [key: string]: string }>({});
  const [breaks, setBreaks] = useState<string[]>([]);
  const [croTypes, setCroTypes] = useState<string[]>([]);
  // const [croTypeMap, setSelectCroTypes] = useState<{ [key: string]: string }>({});
  const [selectCroTypes, setSelectCroTypes] = useState<{ [key: string]: string }>(
    {},
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userTypes = ['Both', 'New User', 'Existing User'];

  // Map display text to API value
  const userTypeMap: { [key: string]: string } = {
    Both: 'Both',
    'New User': 'New User',
    'Existing User': 'Existing User',
  };

  const displayUserTypeMap: { [key: string]: string } = {
    Both: 'Both',
    'New User': 'New User',
    'Existing User': 'Existing User',
  };

  // Fetch CRO Names
  const fetchCro = async () => {
    setIsLoading(true);
    try {
      const res = await dispatch(getCroNames());
      if (res && res.data && res.data.length > 0) {
        const names = res.data.map((e: any) => e.admin);
        setCroData(names);
      } else {
        setError('No CROs found');
      }
    } catch (error) {
      setError('Failed to fetch CRO names');
    } finally {
      setIsLoading(false);
    }
  };

  // Fetch Current Status
  const fetchCroStatus = async () => {
    try {
      const response = await http.get('/v1/cro_status/current');
      const extractedStatus = response.data.map((entry: any) => ({
        id: entry.admin.id,
        status_type: entry.status_type,
      }));
      setCroCurrentSts(extractedStatus);
    } catch (err) {
      setError('Failed to fetch status data');
    }
  };

  // Fetch Break Types
  const getBreaks = async () => {
    try {
      const response = await http.get('/v1/cro_status/types');
      setBreaks(response.status || []);
    } catch (error) {
      setError('Failed to fetch break types');
    }
  };

  const getCroTypes = async () => {
    try {
      const response = await http.get('/v1/cro_assignment/cro_types');

      setCroTypes(response.croTypes || []);
    } catch (error) {
      setError('Failed to fetch break types');
    }
  };

  const fetchCroAssignment = async () => {
    const croIds = croData.map(e => e.id);
    if (croIds.length === 0) {
      return;
    }

    try {
      const response = await http.get('/v1/cro_assignment', {
        params: { croIds },
      });

      const assignmentMap: { [key: string]: boolean } = {};
      const userTypeMap: { [key: string]: string } = {};
      const newCroTypeMap: { [key: string]: string } = {};

      response.data.forEach((cro: any) => {
        const id = cro.admin.id;
        assignmentMap[id] = cro.assigned === true;
        if (cro.user_type) {
          userTypeMap[id] = displayUserTypeMap[cro.user_type] || 'Both';
        }
        if (cro.type_of_cro) {
          newCroTypeMap[id] = cro?.type_of_cro || '';
        }
      });

      setCroAssignment(assignmentMap);
      setCroUserTypes(userTypeMap);
      setSelectCroTypes(newCroTypeMap);
    } catch (err) {
      setError('Failed to fetch Assignment');
    }
  };

  // Update Status
  const updateBreakstatus = async (obj: {
    selectSts: string;
    cro_id: string;
    old_Sts: string;
  }) => {
    if (obj.old_Sts === obj.selectSts) {
      return;
    }

    const params = {
      new_status: obj.selectSts,
      old_status: obj.old_Sts,
    };

    try {
      await http.put(`/v1/cro_status/${obj.cro_id}`, params);
      await fetchCroStatus();
    } catch (err) {
    }
  };

  // Update Assignment (Switch + User Type)
  const updateCroAssignment = async (props: {
    Assign: boolean;
    id: string;
    userType?: string;
    type_of_cro?: string;
  }) => {
    const params: any = {
      assigned: props.Assign,
      cro_id: props.id,
    };

    if (props.userType) {
      params.user_type = props.userType;
    }
    if (props.type_of_cro) {
      params.type_of_cro = props.type_of_cro;
    }

    try {
      await http.put(`/v1/cro_assignment/${props.id}`, params);
      setCroAssignment(prev => ({ ...prev, [props.id]: props.Assign }));
      if (props.userType) {
        const displayText = displayUserTypeMap[props.userType] || 'Both';
        setCroUserTypes(prev => ({ ...prev, [props.id]: displayText }));
      }
    } catch (err: any) {
      const errorMessage =
        err.response?.data?.errors?.[0] || 'Failed to update assignment.';
      setError(errorMessage);
    }
  };

  // Status Dropdown Handler
  // const onStatusSelect = (selectedItem: string, croId: string) => {
  //   const current = croCurrentSts.find(e => e.id === croId);
  //   if (current && current.status_type !== selectedItem) {
  //     updateBreakstatus({
  //       selectSts: selectedItem,
  //       cro_id: croId,
  //       old_Sts: current.status_type,
  //     });
  //   }
  // };

  const onStatusSelect = async (selectedItem: string, croId: string) => {
    const current = croCurrentSts.find(e => e.id === croId);
    if (current && current.status_type !== selectedItem) {
      await updateBreakstatus({
        selectSts: selectedItem,
        cro_id: croId,
        old_Sts: current.status_type,
      });
    }

    // AUTO TOGGLE: Based on Available / Logout
    if (selectedItem === 'Available') {
      // Auto ON
      await updateCroAssignment({
        Assign: true,
        id: croId,
        userType: croUserTypes[croId]
          ? userTypeMap[croUserTypes[croId]]
          : 'Both',
      });
    } else if (selectedItem === 'Logout') {
      // Auto OFF
      await updateCroAssignment({
        Assign: false,
        id: croId,
      });
    }
  };

  const onUserTypeSelect = async (selectedItem: string, croId: string) => {
    const apiValue = userTypeMap[selectedItem] || 'all';
    const isAssigned = croAssignment[croId] ?? false;

    if (isAssigned) {
      await updateCroAssignment({
        Assign: true,
        id: croId,
        userType: apiValue,
      });
    } else {
      setCroUserTypes(prev => ({ ...prev, [croId]: selectedItem }));
    }
  };

  const onCroTypeSelect = async (selectedItem: string, croId: string) => {
    const isAssigned = croAssignment[croId] ?? false;
    setSelectCroTypes(prev => ({ ...prev, [croId]: selectedItem }));

    if (isAssigned) {
      await updateCroAssignment({
        Assign: true,
        id: croId,
        type_of_cro: selectedItem,
      });
    }
  };

  const onSwitchChange = async (newValue: boolean, croId: string) => {
    await updateCroAssignment({
      Assign: newValue,
      id: croId,
      userType:
        newValue && croUserTypes[croId]
          ? userTypeMap[croUserTypes[croId]] || 'Both'
          : undefined,
      type_of_cro: selectCroTypes[croId],
    });
  };

  useEffect(() => {
    fetchCro();
    getBreaks();
    getCroTypes();
  }, []);

  useEffect(() => {
    fetchCroStatus();
  }, [croAssignment]);

  useEffect(() => {
    if (croData.length > 0) {
      fetchCroAssignment();
    }
  }, [croData]);

  const renderItem = ({ item }: { item: { id: string; name: string } }) => {
    const statusType =
      croCurrentSts.find(e => e.id === item.id)?.status_type ||
      'Unknown Status';
    const isAssigned = croAssignment[item.id] ?? false;
    const currentUserType = croUserTypes[item.id] || 'Both';
    const currentCroType = selectCroTypes[item.id] || 'Select Cro Type';

    return (
      <View style={styles.listItem}>
        <View style={{ flex: 1 }}>
          {/* ROW 1 : NAME + STATUS | SWITCH */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            {/* Name + Status */}
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={styles.croText}>{item.name}</Text>

              <View
                style={[
                  styles.statusTag,
                  {
                    marginLeft: 8,
                    marginTop: 0,
                    backgroundColor:
                      statusType === 'Available'
                        ? '#c2f0c3ff'
                        : statusType === 'Logout'
                          ? '#de908aff'
                          : '#f0d991ff',
                  },
                ]}>
                <Text
                  style={[
                    styles.statusTagText,
                    {
                      color:
                        statusType === 'Logout'
                          ? '#fff'
                          : '#000',
                    },
                  ]}>
                  {statusType}
                </Text>
              </View>
            </View>

            {/* Switch */}
            <View style={{ position: 'relative', left: -8 }}>
              <Text style={[styles.switchLabel, { fontSize: 11 }]}>
                Assign Shift
              </Text>
              <Switch
                trackColor={{ false: 'red', true: 'green' }}
                thumbColor="#f4f3f4"
                onValueChange={val => onSwitchChange(val, item.id)}
                value={isAssigned}
                style={styles.switch}
              />
            </View>
          </View>

          {/* DIVIDER (visual clarity) */}
          {/* <View
            style={{
              height: 1,
              backgroundColor: '#E0E0E0',
              marginVertical: 10,
            }}
          /> */}

          {/* ROW 2 : DROPDOWNS */}
          {/* ROW 2 : DROPDOWNS */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              marginTop: 20,
            }}>
            {/* USER TYPE */}
            <View style={{ flex: 1, marginRight: 10 }}>
              {currentUserType ? (
                <Text
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: -6,
                    fontSize: 11,
                    color: 'gray',
                    backgroundColor: '#fff',
                    paddingHorizontal: 4,
                    zIndex: 1,
                  }}>
                  User Type
                </Text>
              ) : null}

              <SelectDropdown
                data={userTypes}
                onSelect={val => onUserTypeSelect(val, item.id)}
                defaultButtonText="Select User Type"
                buttonStyle={[
                  styles.dropdownButton,
                  { height: 40, width: '100%', },
                ]}
                dropdownStyle={styles.dropdown}
                renderDropdownIcon={isOpened => (
                  <FontAwesome
                    name={isOpened ? 'chevron-up' : 'chevron-down'}
                    color="#444"
                    size={15}
                  />
                )}
                renderCustomizedButtonChild={() => (
                  <Text style={styles.dropdownText} numberOfLines={1}>
                    {currentUserType}
                  </Text>
                )}
              />
            </View>

            {/* CRO TYPE */}
            <View style={{ flex: 1, marginLeft: 10 }}>
              {currentCroType ? (
                <Text
                  style={{
                    position: 'absolute',
                    left: 12,
                    top: -7,
                    fontSize: 11,
                    color: '#555', // dark grey text
                    backgroundColor: '#fff', // light grey background
                    paddingHorizontal: 4,
                    borderRadius: 4,
                    zIndex: 1,
                  }}>
                  CRO Type
                </Text>
              ) : null}

              <SelectDropdown
                data={croTypes}
                onSelect={val => onCroTypeSelect(val, item.id)}
                defaultButtonText="Select CRO"
                buttonStyle={[
                  styles.dropdownButton1,
                  {
                    height: 40,
                    width: '100%',
                    backgroundColor: '#F2F2F2',
                  },
                ]}
                disabled
                dropdownStyle={styles.dropdown}
                renderDropdownIcon={isOpened => (
                  <FontAwesome
                    name={isOpened ? 'chevron-up' : 'chevron-down'}
                    color="#555"
                    size={15}
                  />
                )}
                renderCustomizedButtonChild={() => (
                  <Text
                    style={[
                      styles.dropdownText,
                      { color: '#444' },
                    ]}
                    numberOfLines={1}>
                    {currentCroType}
                  </Text>
                )}
              />
            </View>
          </View>
        </View>
      </View>
    );
  };

  const handleRefresh = async () => {
    setIsLoading(true);
    await Promise.all([fetchCro(), fetchCroStatus(), fetchCroAssignment()]);
    setIsLoading(false);
  };

  return (
    <View style={styles.container}>
      {isLoading ? (
        <ActivityIndicator size="large" color="#0000ff" />
      ) : error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : (
        <FlatList
          data={croData}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text>No CROs found</Text>
            </View>
          }
          refreshing={isLoading}
          onRefresh={handleRefresh}
        />
      )}
    </View>
  );
};



const mapStatetoProps = (state: any) => ({
  authData: state.auth,
});

export default connect(mapStatetoProps)(CroDashboard);
