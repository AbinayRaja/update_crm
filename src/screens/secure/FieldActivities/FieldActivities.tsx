import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  SafeAreaView,
  Modal,
  Animated,
  RefreshControl,
  Alert,
} from 'react-native';
import { Navigation } from 'react-native-navigation';
import Icon from 'react-native-vector-icons/MaterialIcons';
import MaterialCommunityIcon from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import SelectDropdown from 'react-native-select-dropdown';
import moment from 'moment';
import { http, http1 } from '../../../lib/http';
import { store } from '../../../redux/store';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { Color } from '../../../styles';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { Input, Item } from 'native-base';
import {DATE_FORMAT} from '../../../constants/constant';

const FieldActivitiesPage = ({ componentId }) => {
  const Role = store.getState().auth.data.role;
  const AdminId = store.getState().auth.data.id;

  const [isPageLoading, setIsPageLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [activities, setActivities] = useState([]);
  const [filteredActivities, setFilteredActivities] = useState([]);
  const [selectedActivityType, setSelectedActivityType] = useState('All');
  const [cro, setCro] = useState([{ id: 0, name: 'All' }]);
  const [selectedCro, setSelectedCro] = useState({ id: 0, name: 'All' });
  const [modalVisible, setModalVisible] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(0));
  const [dateFilterVisible, setDateFilterVisible] = useState(true);
  const [fromDate, setFromDate] = useState(
    moment().startOf('isoWeek').format(DATE_FORMAT)
  );
  const [toDate, setToDate] = useState(
    moment().endOf('isoWeek').format(DATE_FORMAT)
  );
  const [fromDatePickerVisible, setFromDatePickerVisible] = useState(false);
  const [toDatePickerVisible, setToDatePickerVisible] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [filteredCount, setFilteredCount] = useState(0);

  const activityTypes = [
    'All',
    'Veterinary Camp',
    'Clinical Trial',
    'Dairy Farmers Training',
  ];

  useEffect(() => {
    const listener = Navigation.events().registerComponentDidAppearListener(
      ({ componentId: id }) => {
        if (id === componentId) {
          fetchData();
        }
      },
    );
    return () => listener.remove();
  }, []);

  // useEffect(() => {
  //   Animated.timing(fadeAnim, {
  //     toValue: modalVisible ? 1 : 0,
  //     duration: 300,
  //     useNativeDriver: true,
  //   }).start();
  // }, [modalVisible, fadeAnim]);
  useEffect(() => {
    const animation = Animated.timing(fadeAnim, {
      toValue: modalVisible ? 1 : 0,
      duration: 300,
      useNativeDriver: true,
    });

    animation.start();

    return () => {
      fadeAnim.stopAnimation();
    };
  }, [modalVisible, fadeAnim]);

  useEffect(() => {
    filterActivities();
  }, [
    searchText,
    selectedActivityType,
    selectedCro,
    fromDate,
    toDate,
    activities,
  ]);
  const getCros = async () => {
    const params = {
      page: 1,
      perPage: 100,
      // web_admin_role: 'FSO',
    };

    try {
      const response = await http.get('/v1/team_members', { params });
      if (response?.data && Array.isArray(response.data)) {
        setCro([{ id: 0, name: 'All' }, ...response.data]);
      } else {
        setCro([{ id: 0, name: 'All' }]);
        Alert.alert('Warning', 'No valid CRO data received.');
      }
    } catch (error) {
      console.error('Error fetching CROs:', error);
      setCro([{ id: 0, name: 'All' }]);
      Alert.alert('Error', 'Failed to load CROs. Please try again.');
    }
  };

  const getActivities = async (from = fromDate, to = toDate) => {
    const params = {
      skip: 1,
      limit: 1000,
      from_date: from || undefined,
      to_date: to || undefined,
    };
    if (selectedCro.id !== 0) {
      params.assignee_id = selectedCro.id;
    }

    try {
      const res = await http.get('/v1/field_activities', { params });


      setTotalCount(res?.total_count || 0);
      if (res?.data && Array.isArray(res.data)) {
        const mappedData = res.data.map(item => ({
          id: item.id.toString(),
          type: item.activity || 'Unknown',
          clusterName: item.cluster_name || '',
          district: item.district || '',
          villageName: item.village || '',
          di_id: item.di_id,

          farmersBenefited: item.farmers_benefited || 0,
          animalsBenefited: item.details?.[0]?.animals_benefited || 0,
          vetDoctorName: item.vet_expert || '',
          activity_date: item.activity_date || '',
          animalsDewormed: item.details?.[0]?.animals_dewormed || 0,
          pregnancyDiagnosis: item.details?.[0]?.pregnancy_diagnosis || 0,
          artificialInsemination:
            item.details?.[0]?.artificial_insemination || 0,
          diseases_treated: item.details?.[0]?.diseases_treated || [],
          createdAt: item.created_at || 'N/A',
          product_sample: item?.details[0]?.product_sample || '',
          days_treated: item?.details[0]?.days_treated || '',
          outcome: item?.details[0]?.outcome || '',
          treatment_cost: item?.details[0]?.treatment_cost || '',
          milk_production: item?.details[0]?.milk_production || '',
          farmers_attended: item?.details[0]?.farmers_attended || 0,
          topic_covered: item?.details[0]?.topic_covered || '',
          img_before_url: item?.details[0]?.img_before_url || '',
          img_during_url: item?.details[0]?.img_during_url || '',
          img_after_url: item?.details[0]?.img_after_url || '',
          other_img_url: item?.details[0]?.other_img_url || '',
          cattle_type: item?.details[0]?.cattle_type || '',
          assignee_id: item?.admin || '',
        }));

        setActivities(mappedData);
        setFilteredActivities(mappedData);
        setFilteredCount(res?.total_count);
      } else {
        setActivities([]);
        setFilteredActivities([]);
        Alert.alert('Warning', 'No valid activities data received.');
      }
    } catch (error) {
      console.error('Error fetching activities:', error);
      setActivities([]);
      setFilteredActivities([]);
      // Alert.alert('Error', 'Failed to load activities. Please try again.');
    }
  };

  const fetchData = async () => {
    setIsPageLoading(true);
    try {
      await Promise.all([getCros(), getActivities()]);
    } catch (error) {
      console.error('Error in fetchData:', error);
    } finally {
      setIsPageLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCro]);

  const filterActivities = () => {
    let filtered = activities;

    if (searchText) {
      filtered = filtered.filter(
        activity =>
          activity.clusterName.toLowerCase().includes(searchText.toLowerCase()) ||
          activity.district.toLowerCase().includes(searchText.toLowerCase()) ||
          activity.villageName.toLowerCase().includes(searchText.toLowerCase()),
      );
    }

    if (selectedActivityType !== 'All') {
      filtered = filtered?.filter(
        activity => activity?.type === selectedActivityType,
      );
    }

    if (fromDate || toDate) {
      filtered = filtered.filter(activity => {
        const activityDate = moment(activity?.activity_date);
        const from = fromDate ? moment(fromDate) : moment('');
        const to = toDate ? moment(toDate) : moment();
        return activityDate.isBetween(from, to, 'day', '[]');
      });
    }

    setFilteredActivities(filtered);
    setFilteredCount(filtered.length);
    setTotalCount(filtered.length);
  };

  useEffect(() => {
    Navigation.mergeOptions(componentId, {
      topBar: {
        title: {
          text: `Field Activities: ${filteredCount}`,
        },
      },
    });
  }, [filteredCount, componentId]);
  const navigateToAddActivity = () => {
    Navigation.push(componentId, {
      component: {
        name: 'AddFieldForm',
        options: {
          topBar: {
            // title: {text: `Cluster Activities},
          },
        },
      },
    });
  };

  const gotoEditPage = item => {
    Navigation.push(componentId, {
      component: {
        name: 'EditFieldForm',
        options: {
          topBar: {
            title: { text: `${item.type}` },
          },
        },
        passProps: { activity: item },
      },
    });
  };

  const clearSearch = () => {
    setSearchText('');
  };

  const getIconText = type => {
    switch (type) {
      case 'Veterinary Camp':
        return 'VC';
      case 'Clinical Trial':
        return 'CT';
      case 'Dairy Farmers Training':
        return 'FT';
      default:
        return '';
    }
  };

  const getCircleColor = type => {
    switch (type) {
      case 'Veterinary Camp':
        return '#0288d1';
      case 'Clinical Trial':
        return '#4CAF50';
      case 'Dairy Farmers Training':
        return '#FF9800';
      default:
        return '#757575';
    }
  };
  const [dairyIndustries, setDairyIndustries] = useState([]);

  const getDairyIndustries = async () => {
    try {
      const res = await http1.get('/v1/admin/dairyindustries');
      const dairy = res.data.map(e => ({
        company_name: e.company_name,
        id: e.id,
      }));

      setDairyIndustries(dairy);
    } catch (error) {
      console.error('Error fetching dairy industries:', error);
    }
  };

  useEffect(() => {
    getDairyIndustries();
  }, []);
  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.listItem}
        onPress={() => gotoEditPage(item)}
        activeOpacity={0.8}>
        <View style={styles.row}>
          <View style={styles.hederContent}>
            <View
              style={[
                styles.iconCircle,
                { backgroundColor: getCircleColor(item.type) },
              ]}>
              <Text style={styles.iconText}>{getIconText(item.type)}</Text>
            </View>
            <View style={styles.details}>
              <View style={styles.header}>
                <Text style={styles.clusterName}>{item.clusterName}</Text>
                <View style={styles.locationContainer}>
                  <Text style={styles.locationText}>{item.villageName}</Text>
                  <Text style={styles.locationText}> • {item.district}</Text>
                </View>
              </View>
            </View>
          </View>

          {item.type === 'Veterinary Camp' && (
            <View style={styles.dataContainer}>
              <View style={styles.dataRow}>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Activity Date</Text>
                  <Text style={styles.dataValue}>
                    {item.activity_date.split('T')[0]}
                  </Text>
                </View>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Animals Benefited</Text>
                  <Text style={styles.dataValue}>{item.animalsBenefited}</Text>
                </View>
              </View>

              <View style={styles.dataRow}>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Farmers Benefited</Text>
                  <Text style={styles.dataValue}>{item.farmersBenefited}</Text>
                </View>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Doctor Name</Text>
                  <Text style={styles.dataValue}>{item.vetDoctorName}</Text>
                </View>
              </View>
            </View>
          )}

          {item.type === 'Clinical Trial' && (
            <View style={styles.dataContainer}>
              <View style={styles.dataRow}>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Activity Date</Text>
                  <Text style={styles.dataValue}>
                    {item.activity_date.split('T')[0]}
                  </Text>
                </View>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Outcome of the trial</Text>
                  <Text style={styles.dataValue}>{item.outcome}</Text>
                </View>
              </View>

              {/* <View style={styles.dataContainer}> */}
              <View style={styles.dataRow}>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Treatment Days</Text>
                  <Text style={styles.dataValue}>{item.days_treated}</Text>
                </View>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Dairy Industry</Text>
                  <Text style={styles.dataValue}>
                    {' '}
                    {dairyIndustries.find(e => e.id === item?.di_id)
                      ?.company_name || ''}
                  </Text>
                </View>
              </View>
              {/* </View> */}
            </View>
          )}

          {item.type === 'Dairy Farmers Training' && (
            <View style={styles.dataContainer}>
              <View style={styles.dataRow}>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Date</Text>
                  <Text style={styles.dataValue}>
                    {item.activity_date.split('T')[0]}
                  </Text>
                </View>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Topics covered</Text>
                  <Text style={styles.dataValue} numberOfLines={1}>
                    {item.topic_covered}
                  </Text>
                </View>
              </View>

              <View style={styles.dataRow}>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Farmers Benefited</Text>
                  <Text style={styles.dataValue}>{item.farmersBenefited}</Text>
                </View>
                <View style={styles.dataItem}>
                  <Text style={styles.dataLabel}>Expert/Doctor</Text>
                  <Text style={styles.dataValue}>{item.vetDoctorName}</Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const showFromDatePicker = () => {
    setFromDate('');
    setToDate('');
    setFromDatePickerVisible(true);
  };

  const hideFromDatePicker = () => {
    setFromDatePickerVisible(false);
    if (!fromDate) {
      setToDate('');
    }
  };

  const showToDatePicker = () => {
    if (!fromDate) {
      Alert.alert('Please select From Date first');
      return;
    }
    setToDate('');
    setToDatePickerVisible(true);
  };

  const hideToDatePicker = () => {
    setToDatePickerVisible(false);
  };

  const handleFromDate = date => {
    const formattedDate = date.toISOString().split('T')[0];
    setFromDate(formattedDate);
    setToDate('');
    hideFromDatePicker();
    // fetchData();
  };

  const handleToDate = date => {
    const formattedDate = date.toISOString().split('T')[0];
    setToDate(formattedDate);
    hideToDatePicker();
  };

  const showDateFilter = () => {
    if (dateFilterVisible) {
      setFromDate(moment().startOf('isoWeek').format(DATE_FORMAT));
      setToDate(moment().endOf('isoWeek').format(DATE_FORMAT));
      setDateFilterVisible(false);
      fetchData();
    } else {
      setDateFilterVisible(true);
    }
  };

  const minimDate = fromDate ? new Date(fromDate) : undefined;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.searchContainer}>
        <Icon
          name="search"
          size={20}
          color="#757575"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by cluster, district, or village..."
          placeholderTextColor="#757575"
          value={searchText}
          onChangeText={setSearchText}
        />
        {searchText !== '' && (
          <TouchableOpacity onPress={clearSearch}>
            <Icon
              name="close"
              size={20}
              color="#757575"
              style={styles.clearIcon}
            />
          </TouchableOpacity>
        )}
        <MaterialIcons
          name="date-range"
          size={30}
          color={dateFilterVisible ? Color.iconColor : Color.badgeColor}
          onPress={showDateFilter}
        />
      </View>
      {dateFilterVisible && (
        <View style={styles.dateFilterContainer}>
          <TouchableOpacity
            style={styles.inputWrap}
            onPress={showFromDatePicker}>
            <Item regular={true} style={styles.filterDateItem}>
              <Input placeholder="From Date" disabled={true} value={fromDate} />
              <MaterialIcons
                name="date-range"
                style={styles.filterDateIcon}
                onPress={showFromDatePicker}
              />
              <DateTimePickerModal
                isVisible={fromDatePickerVisible}
                mode="date"
                onConfirm={handleFromDate}
                onCancel={hideFromDatePicker}
              // maximumDate={new Date()}
              />
            </Item>
          </TouchableOpacity>

          {fromDate !== '' && (
            <TouchableOpacity
              style={styles.inputWrap}
              onPress={showToDatePicker}>
              <Item regular={true} style={styles.filterDateItem}>
                <Input placeholder="To Date" disabled={true} value={toDate} />
                <MaterialIcons
                  name="date-range"
                  style={styles.filterDateIcon}
                  onPress={showToDatePicker}
                />
                <DateTimePickerModal
                  isVisible={toDatePickerVisible}
                  mode="date"
                  onConfirm={handleToDate}
                  onCancel={hideToDatePicker}
                  minimumDate={minimDate}
                />
              </Item>
            </TouchableOpacity>
          )}
        </View>
      )}
      {Role === 'Admin' && (
        <View style={styles.dropdownContainer}>
          <SelectDropdown
            data={cro}
            onSelect={selectedItem => setSelectedCro(selectedItem)}
            defaultButtonText="Select FSO"
            buttonTextAfterSelection={selectedItem => selectedItem.name}
            rowTextForSelection={item => item.name}
            buttonStyle={styles.dropdownButton}
            buttonTextStyle={styles.dropdownButtonText}
            renderDropdownIcon={isOpened => (
              <FontAwesome
                name={isOpened ? 'chevron-up' : 'chevron-down'}
                color="#388e3c"
                size={16}
              />
            )}
            dropdownIconPosition="right"
            dropdownStyle={styles.dropdownStyle}
            rowStyle={styles.dropdownRow}
            rowTextStyle={styles.dropdownRowText}
          />
        </View>
      )}

      <Modal
        animationType="none"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <Animated.View style={{ opacity: fadeAnim }}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Filter Activities</Text>
              {activityTypes.map(type => (
                <TouchableOpacity
                  key={type}
                  style={styles.modalItem}
                  onPress={() => {
                    setSelectedActivityType(type);
                    setModalVisible(false);
                  }}>
                  <View style={styles.radioContainer}>
                    <View
                      style={[
                        styles.radioCircle,
                        selectedActivityType === type && styles.selectedRadio,
                      ]}>
                      {selectedActivityType === type && (
                        <View style={styles.innerCircle} />
                      )}
                    </View>
                    <Text style={styles.modalItemText}>{type}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        </View>
      </Modal>

      {isPageLoading ? (
        <ActivityIndicator size="large" color="#388e3c" style={styles.loader} />
      ) : filteredActivities.length > 0 ? (
        <FlatList
          data={filteredActivities}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          style={styles.list}
          contentContainerStyle={[
            styles.listContent,
            { paddingTop: dateFilterVisible ? 10 : 8 },
          ]}
          refreshControl={
            <RefreshControl refreshing={isPageLoading} onRefresh={fetchData} />
          }
        />
      ) : (
        <View style={styles.noData}>
          <Text style={styles.noDataText}>No activities available</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.fab, styles.addFab]}
        onPress={navigateToAddActivity}>
        <Icon name="add" size={25} color="#fff" />
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}>
        <MaterialCommunityIcon
          name={
            selectedActivityType === 'All'
              ? 'filter-outline'
              : 'filter-remove-outline'
          }
          size={25}
          color="#fff"
        />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  hederContent: {
    backgroundColor: 'lightgray',
    flexDirection: 'row',
    height: 70,
    borderRadius: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    marginVertical: 9,
    borderRadius: 1,
    paddingHorizontal: 12,
    height: 50,
    elevation: 1,
    borderColor: 'lightgreen',
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#333',
    paddingVertical: 5,
    marginLeft: 8,
  },
  searchIcon: {
    marginRight: 4,
  },
  clearIcon: {
    marginLeft: 4,
  },
  dropdownContainer: {
    marginHorizontal: 16,
    marginBottom: 8,
    borderColor: 'lightgreen',
    borderWidth: 1,
  },
  dropdownButton: {
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 0,
    paddingHorizontal: 11,
  },
  dropdownButtonText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'left',
  },
  dropdownStyle: {
    backgroundColor: '#fff',
    borderRadius: 8,
  },
  dropdownRow: {
    backgroundColor: '#fff',
    borderBottomColor: '#eee',
    height: 50,
  },
  dropdownRowText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'left',
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingBottom: 16,
  },
  listItem: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 8,
    padding: 12,
    elevation: 1,
  },
  row: {
    // flexDirection: 'row',
  },
  iconCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 10,
    marginLeft: 10,
  },
  iconText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  details: {
    flex: 1,
  },
  header: {
    marginBottom: 8,
  },
  clusterName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    position: 'relative',
    top: 10,
  },
  locationContainer: {
    flexDirection: 'row',
  },
  locationText: {
    fontSize: 16,
    color: '#666',
    marginTop: 12,
  },
  dataContainer: {
    marginTop: 8,
    padding: 10,
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  dataItem: {
    flex: 1,
    marginHorizontal: 2,
  },
  singleDataRow: {
    marginBottom: 8,
  },
  dataLabel: {
    fontSize: 15,
    color: '#666',
    marginBottom: 2,
  },
  dataValue: {
    fontSize: 15,
    fontWeight: '500',
    color: '#333',
  },
  loader: {
    marginTop: 20,
  },
  noData: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noDataText: {
    fontSize: 16,
    color: '#666',
  },
  fab: {
    position: 'absolute',
    right: 22,
    bottom: 22,
    backgroundColor: '#388e3c',
    width: 55,
    height: 55,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  addFab: {
    bottom: 85,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    // borderTopLeftRadius: 16,
    // borderTopRightRadius: 16,
    padding: 20,
    paddingBottom: 32,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 16,
  },
  modalItem: {
    paddingVertical: 12,
  },
  radioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radioCircle: {
    height: 23,
    width: 23,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: '#388e3c',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  selectedRadio: {
    backgroundColor: '#fff',
  },
  innerCircle: {
    height: 14,
    width: 14,
    borderRadius: 10,
    backgroundColor: '#388e3c',
  },
  modalItemText: {
    fontSize: 14,
    color: '#333',
  },
  dateFilterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 8,
    paddingVertical: 12,
    backgroundColor: '#f9f9f9',
    marginTop: -5,
  },
  inputWrap: {
    flex: 1,
    marginHorizontal: 5,
  },
  filterDateItem: {
    borderColor: '#ccc',
    borderRadius: 5,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  filterDateIcon: {
    fontSize: 24,

    color: '#555',
    padding: 10,
  },
});

export default FieldActivitiesPage;