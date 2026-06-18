import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Input, Item, View } from 'native-base';
import {
  Animated,
  PermissionsAndroid,
  Platform,
  ScrollView,
  Text,
  ToastAndroid,
  TouchableOpacity,
} from 'react-native';
import { Navigation } from 'react-native-navigation';
import { Color } from '../../../../src/styles';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import styles from './StyleSheetSm';
import moment from 'moment';
import SelectDropdown from 'react-native-select-dropdown';
import { http, http1 } from '../../../lib/http';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Feather from 'react-native-vector-icons/Feather';
import { connect } from 'react-redux';
import { useFormik } from 'formik';
import PageLoader from '../../../../src/components/PageLoader';
import RNFetchBlob from 'rn-fetch-blob';
import { TrackEvent } from '../../../lib/analytics';
import { ComponentIds } from '../../../constants';
import { layout } from '../../../navigation/layouts';
import { store } from '../../../redux/store';
import DynamicProgressBar from './progress';
import { BTN_CUSTOM, BTN_DASHBOARD_REPORT, BTN_LOGOUT, BTN_MONTH, BTN_TODAY, BTN_WEEK, BTN_YESTERDAY, CSV_DEAL_HEADER, CUSTOM, DATE_CUSTOM, DATE_FORMAT, DATE_THIS_MONTH, DATE_THIS_WEEK, DATE_TODAY, DATE_YESTERDAY, FARM_VISIT_CASE_TYPE, FARM_VISITS, LABEL_CLINICAL_TRIALS, LABEL_CLUSTER_ACTIVITIES, LABEL_COMPLETED, LABEL_CUSTOMERS, LABEL_DOCTOR_CONSULTATIONS, LABEL_EXISTING_FARM_VISITS, LABEL_NEW_CUSTOMERS, LABEL_NEW_FARM_VISITS, LABEL_OVER_DUE, LABEL_SELECTED_ALL_CRO, LABEL_SELECTED_ALL_FSO, LABEL_SELECTED_ALL_STATES, LABEL_TOTAL_DEALS, LABEL_TOTAL_FARM_VISITS, LABEL_TOTAL_PRODUCTS, LABEL_TOTAL_REVENUE, LABEL_TRAININGS, LABEL_VET_CAMPS, MSG_DOWNLOAD_FAILED, MSG_PERMISSION_NOT_GRANTED, NEVER, PLACEHOLDER_FROM_DATE, PLACEHOLDER_TO_DATE, ROLE_ADMIN, ROLE_FSO, ROLE_PROFESSOR, ROLE_SM, SELECT_ALL, SELECT_CRO, STATE, STATUS_GRANTED, TYPE_ACTIVITIES, TYPE_DEALS, TYPE_FARM_VISITS, VERSION } from '../../../constants/constant';

const Dashboard = props => {
  const isAdmin = props?.authData?.data?.role === ROLE_ADMIN;
  const isCro = props?.authData?.data?.role === ROLE_PROFESSOR;
  const isSM = props?.authData?.data?.web_admin_role === ROLE_SM;
  const isFSO = props?.authData?.data?.web_admin_role === ROLE_FSO;
  const isWebAdmin = props?.authData?.data?.web_admin_role === ROLE_ADMIN;
  const croID = props?.authData?.data?.id;
  const adminName = props?.authData?.data?.name;

  const [dataTime, setDataTime] = useState(DATE_TODAY);
  const [type, setType] = useState(TYPE_FARM_VISITS);
  const [fromDate, setFromDate] = useState(moment().format(DATE_FORMAT));
  const [fromDateVisible, setFromDateVisible] = useState(false);
  const [toDate, setToDate] = useState(moment().format(DATE_FORMAT));
  const [toDateVisible, setToDateVisible] = useState(false);
  const [states, setStates] = useState([{ id: 0, state_name: SELECT_ALL }]);
  const [cro, setCro] = useState([{ id: 0, name: SELECT_ALL }]);
  const [breaks, setBreaks] = useState([]);
  const [prevBreakstatus, setPrevBreakstatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSalesPerson, setCurrentSalesPerson] = useState(
    isAdmin ? 0 : props?.authData?.data?.id,
  );

  const [isStateSelected, setIsStateSelected] = useState(false);
  const [isCroSelected, setIsCroSelected] = useState(false);
  const isAllSelected = value =>
    value === SELECT_ALL || value?.name === SELECT_ALL || value?.state_name === SELECT_ALL;

  const [salespersonName, setSalespersonName] = useState(SELECT_ALL);
  const [selectedState, setSelectedState] = useState({
    id: 0,
    state_code: SELECT_ALL,
    state_name: SELECT_ALL,
  });
  const fromdat = useRef(moment().format(DATE_FORMAT));
  const todat = useRef(moment().format(DATE_FORMAT));
  const [dashboardData, setDashboardData] = useState({
    dealReport: {},
    leadsUsers: {},
    farmVisits: {},
  });

  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      totalOrders: 0,
      herbalOrders: 0,
      feedOrders: 0,
      revenue: 0,
      herbalRevenue: 0,
      feedRevenue: 0,
      salesperson: currentSalesPerson,
      totalcase: 0,
      totalCasesNewUser: 0,
      totalCasesExistingUser: 0,
      totalfrtcase: 0,
      totalfrtuser: 0,
      newUser: 0,
      directCall: 0,
      regular: 0,
      totalUser: 0,
      orderNewUser: 0,
      orderExistingUser: 0,
      incart: 0,
      ocompleted: 0,
      cunseltation: 0,
      consultationCompleted: 0,
      consutationrev: 0,
      consultationrevcase: 0,
      dtcase: 0,
      dtcompleted: 0,
      dtpaidcase: 0,
      dtpaid: 0,
      totalcart: 0,
      totalcartherbal: 0,
      totalcartfeed: 0,
      botcases: 0,
      botcompleted: 0,
      total_deals: 0,
      open_deals: 0,
      closed_deals: 0,
      total_revenue: 0,
      leads: 0,
      prospects: 0,
      total_products: 0,
      new_customers: 0,
      whatsappBotCompleted: 0,
      whatsappBotAssinged: 0,
      customers: 0,
      mobileBot: 0,
      deal_total_revenue: 0,
      doctor_consultations: 0,
      existing_farm_visits: 0,
      new_farm_visits: 0,
      total_farm_visits: 0,
      total_followups: 0,
      overdue: 0,
      completed: 0,
      total_activities: 0,
      veterinary_camps: 0,
      farmers_trainings: 0,
      clinical_trials: 0,
      totalCarts: 0,
      mobileBotAssigned: 0,
      consultationNewUsers: 0,
      consultationExistingUsers: 0,
      whatsappExistingUser: 0,
      consultationAssigned: 0,
      whatsappNewUser: 0,
      whatsappBot: 0,
      botExistingUser: 0,
      botNewUser: 0,
      TotalLeads: 0,
      openLeads: 0,
      closedLeads: 0,
      newCustomersLeads: 0,
      customerLeads: 0,
      leadsFrt: 0,
      totalConversionRate: 0,
      leadToProspectConversionRate: 0,
      leadToNewCustomerConversionRate: 0,
      prospectToNewCustomerConversionRate: 0,
      leadToCustomerConversionRate: 0,
      prospectToCustomerConversionRate: 0,
      totalProspects: 0,
      totalNewCustomers: 0,
      totalCustomers: 0,
    },
    onSubmit: () => { },
  });

  const { values, setFieldValue, resetForm } = formik;

  const derivedValues = useMemo(() => {
    const leadsUsers = dashboardData?.leadsUsers || {};

    const leadsUsersData = Array.isArray(leadsUsers.data)
      ? leadsUsers.data
      : [];

    const TotalLeads = leadsUsersData[0]?.leads?.total_leads;
    const openLeads = leadsUsersData[0]?.leads?.open || 0;
    const closedLeads = leadsUsersData[0]?.leads?.closed || 0;
    const totalLeadsFrt = leadsUsersData[0]?.leads?.avg_frt || 0;
    const totalConversionRate =
      leadsUsersData[0]?.leads?.lead_to_all_customers || 0;
    const totalProspects = leadsUsersData[0]?.prospects?.total_prospects || 0;
    const totalCustomers = leadsUsersData[0]?.customers?.total_customers || 0;
    const newCustomersLeads =
      leadsUsersData[0]?.new_customers?.total_new_customers || 0;
    const leadToProspectConversionRate =
      leadsUsersData[0]?.prospects?.lead_to_propsects || 0;
    const prospectToCustomerConversionRate =
      leadsUsersData[0]?.customers?.prospect_to_customer || 0;
    const leadToCustomerConversionRate =
      leadsUsersData[0]?.customers?.lead_to_customer || 0;
    const prospectToNewCustomerConversionRate =
      leadsUsersData[0]?.new_customers?.prospect_to_new_customer || 0;
    const leadToNewCustomerConversionRate =
      leadsUsersData[0]?.new_customers?.lead_to_new_customer || 0;

    return {
      TotalLeads,
      openLeads,
      closedLeads,
      leadsFrt: Number(totalLeadsFrt.toFixed() || 0),
      totalConversionRate: Number(totalConversionRate.toFixed() || 0),
      totalProspects,
      totalCustomers,
      newCustomersLeads,
      leadToProspectConversionRate: Number(
        leadToProspectConversionRate.toFixed(2) || 0,
      ),
      prospectToCustomerConversionRate: Number(
        prospectToCustomerConversionRate.toFixed(2) || 0,
      ),
      leadToCustomerConversionRate: Number(
        leadToCustomerConversionRate.toFixed(2) || 0,
      ),
      prospectToNewCustomerConversionRate: Number(
        prospectToNewCustomerConversionRate.toFixed(2) || 0,
      ),
      leadToNewCustomerConversionRate: Number(
        leadToNewCustomerConversionRate.toFixed(2) || 0,
      ),
    };
  }, [dashboardData]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);

    const commonParams = {
      from: fromdat.current,
      to: todat.current,
      ...(selectedState.state_name !== 'All' && {
        state_name: selectedState.state_name,
      }),
      ...(currentSalesPerson !== 0 && {
        assignee_id: currentSalesPerson,
      }),
    };

    try {
      let dealRes = null;
      let leadsRes = null;
      let farmRes = null;

      if (isSM || isFSO) {
        dealRes = await http.get('/v1/deals/dashboard', {
          params: commonParams,
        });
        farmRes = await http.get('v1/conversations/dashboard3', {
          params: commonParams,
        });
      }

      else {
        const responses = await Promise.all([
          http.get('/v1/users/dashboard', {
            params: commonParams,
          }),
          http.get('/v1/leads/dashboard', {
            params: commonParams,
          }),
        ]);

        leadsRes = responses[1];
      }

      setDashboardData({
        dealReport: dealRes,
        leadsUsers: leadsRes,
        farmVisits: farmRes,
      });


    } catch (err) {
    } finally {
      setLoading(false);
    }
  }, [
    currentSalesPerson,
    selectedState.state_name,
    selectedState.state_id,
    isSM,
    isFSO,
  ]);

  const fetchInitialData = useCallback(async () => {
    try {
      await Promise.all([
        http
          .get('/v1/cro_status/types')
          .then(response => setBreaks(response?.status)),

        http.get('v1/cro_status/current').then(response => {
          const matchedData = response.data.find(
            entry => entry.admin.id === croID,
          );

          if (matchedData) {
            setPrevBreakstatus(matchedData.status_type);
          }
        }),

        http
          .get('/v1/team_members', {
            params: {
              page: 1,
              perPage: 50,
            },
          })
          .then(response => {
            setCro([
              ...response?.data,
            ]);
          }),
        http1
          .get('v1/states')
          .then(res => setStates([{ id: 0, state_name: 'All' }, ...res?.data])),
      ]);
    } catch (error) {
      ToastAndroid.show('Failed to load initial data', ToastAndroid.BOTTOM);
    }
  }, [croID, isSM, selectedState.state_name, selectedState.state_id, cro]);

  const croWithAll = useMemo(() => {
    const filtered = cro.filter(item => item.name !== 'All');
    return [{ id: 0, name: 'All' }, ...filtered];
  }, [cro]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [type, currentSalesPerson, selectedState.state_name]);

  useEffect(() => {
    Promise.all([MaterialIcons.getImageSource(BTN_LOGOUT, 22, 'white')]).then(
      ([logOutIcon]) => {
        const logOut = [{ id: BTN_LOGOUT, icon: logOutIcon }];
        const adminAccess = [
          {
            id: BTN_CUSTOM,
            text: DATE_CUSTOM,
            color: Color.darkColor,
            showAsAction: NEVER,
          },
          {
            id: BTN_MONTH,
            text: DATE_THIS_MONTH,
            color: Color.darkColor,
            showAsAction: NEVER,
          },
          {
            id: BTN_WEEK,
            text: DATE_THIS_WEEK,
            color: Color.darkColor,
            showAsAction: NEVER,
          },
          {
            id: BTN_TODAY,
            text: DATE_TODAY,
            color: Color.darkColor,
            showAsAction: NEVER,
          },
          {
            id: BTN_YESTERDAY,
            text: DATE_YESTERDAY,
            color: Color.darkColor,
            showAsAction: NEVER,
          },
        ];
        Navigation.mergeOptions(props.componentId, {
          topBar: {
            rightButtons: adminAccess,
            title: { text: dataTime },
            leftButtons: logOut,
          },
        });
      },
    );

    const buttonListener =
      Navigation.events().registerNavigationButtonPressedListener(
        ({ buttonId }) => {
          switch (buttonId) {
            case BTN_DASHBOARD_REPORT:
              TrackEvent(BTN_DASHBOARD_REPORT, {});

              generateDealcsv();
              break;
            case BTN_YESTERDAY:
              setTopBar(DATE_YESTERDAY);
              fromdat.current = moment()
                .subtract(1, 'days')
                .format(DATE_FORMAT);
              todat.current = moment().subtract(1, 'days').format(DATE_FORMAT);
              setFromDate(fromdat.current);
              setToDate(todat.current);
              fetchDashboardData();
              break;
            case BTN_TODAY:
              setTopBar(DATE_TODAY);
              fromdat.current = moment().format(DATE_FORMAT);
              todat.current = moment().format(DATE_FORMAT);
              setFromDate(fromdat.current);
              setToDate(todat.current);
              fetchDashboardData();
              break;
            case BTN_WEEK:
              setTopBar(DATE_THIS_WEEK);
              fromdat.current = moment()
                .startOf('isoWeek')
                .format(DATE_FORMAT);
              todat.current = moment().endOf('isoWeek').format(DATE_FORMAT);
              setFromDate(fromdat.current);
              setToDate(todat.current);
              fetchDashboardData();
              break;
            case BTN_MONTH:
              setTopBar(DATE_THIS_MONTH);
              fromdat.current = moment().startOf('month').format(DATE_FORMAT);
              todat.current = moment().endOf('month').format(DATE_FORMAT);
              setFromDate(fromdat.current);
              setToDate(todat.current);
              fetchDashboardData();
              break;
            case BTN_CUSTOM:
              setTopBar(DATE_CUSTOM);
              break;
          }
        },
      );

    return () => buttonListener.remove();
  }, [dataTime, type]);

  const setTopBar = time => {
    setDataTime(time);
  };

  const updateBreakstatus = async currentstatus => {
    if (currentstatus !== prevBreakstatus) {
      const params = { new_status: currentstatus, old_status: prevBreakstatus };
      await http.put(`/v1/cro_status/${croID}`, params).catch(() => { });
      setPrevBreakstatus(currentstatus);
    }
  };

  const hasAndroidPermission = async () => {
    if (Number(Platform.Version) >= 33) {
      return true;
    }
    const permission = PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;
    const hasPermission = await PermissionsAndroid.check(permission);
    if (hasPermission) {
      return true;
    }
    const status = await PermissionsAndroid.request(permission);
    return status === STATUS_GRANTED;
  };

  const generateDealcsv = async () => {
    const Values = [
      values.total_deals,
      values.open_deals,
      values.closed_deals,
      values.deal_total_revenue,
      values.leads,
      values.prospects,
      values.customers,
      values.total_products,
      values.new_customers,
    ];
    const headerString = CSV_DEAL_HEADER;

    const rowString = Values.map(d => `${d},`).join('');
    const csvString = `${headerString}${rowString}`;
    const title = salespersonName !== SELECT_ALL ? salespersonName : SELECT_ALL;
    const pathToWrite = `${RNFetchBlob.fs.dirs.DownloadDir}/${title}_Dashboard_Deal_Report_${fromDate}_to_${toDate}.csv`;
    const granted = await hasAndroidPermission();
    if (granted) {
      await RNFetchBlob.fs
        .writeFile(pathToWrite, csvString, 'utf8')
        .then(() => {
          ToastAndroid.show(
            `File Downloaded ${RNFetchBlob.fs.dirs.DownloadDir}`,
            ToastAndroid.SHORT,
          );
        })
        .catch(() =>
          ToastAndroid.show(
            MSG_DOWNLOAD_FAILED,
            ToastAndroid.SHORT,
          ),
        );
    } else {
      ToastAndroid.show(MSG_PERMISSION_NOT_GRANTED, ToastAndroid.BOTTOM);
    }
  };

  const handleFromDate = async date => {
    const dateFormat = moment(date).format(DATE_FORMAT);
    setFromDate(dateFormat);
    fromdat.current = dateFormat;
    setFromDateVisible(!fromDateVisible);
    setToDateVisible(true);
  };

  const handleToDate = async date => {
    const dateFormat = moment(date).format(DATE_FORMAT);
    setToDate(dateFormat);
    todat.current = dateFormat;
    setToDateVisible(!toDateVisible);
    if (fromdat.current !== '') {
      resetForm();
      fetchDashboardData();
    }
  };

  useEffect(() => {
    const dealData = dashboardData.dealReport || {};

    setFieldValue('total_deals', dealData?.data?.deals?.total_deals || 0);
    setFieldValue('open_deals', dealData?.data?.deals?.open_deals || 0);
    setFieldValue('closed_deals', dealData?.data?.deals?.closed_deals || 0);
    setFieldValue('deal_total_revenue', dealData?.data?.deals?.total_revenue || 0);
    setFieldValue('leads', dealData?.data?.deals?.leads || 0);
    setFieldValue('prospects', dealData?.data?.deals?.prospects || 0);
    setFieldValue('customers', dealData?.data?.deals?.customers || 0);
    setFieldValue('total_products', dealData?.data?.deals?.total_products || 0);
    setFieldValue('new_customers', dealData?.data?.deals?.new_customers || 0);

    setFieldValue('total_followups', dealData?.data?.followups?.total_followups || 0);
    setFieldValue('overdue', dealData?.data?.followups?.overdue || 0);
    setFieldValue('completed', dealData?.data?.followups?.completed || 0);

    setFieldValue('total_activities', dealData?.data?.field_activities?.total_activities || 0);
    setFieldValue('veterinary_camps', dealData?.data?.field_activities?.veterinary_camps || 0);
    setFieldValue('farmers_trainings', dealData?.data?.field_activities?.farmers_trainings || 0);
    setFieldValue('clinical_trials', dealData?.data?.field_activities?.clinical_trials || 0);


    const farmVisitRoot = dashboardData?.farmVisits?.data?.[0] || {};
    const caseTypeCounts = farmVisitRoot?.case_type_counts || [];

    const farmVisitEntry = caseTypeCounts.find(
      item => item.case_type === FARM_VISIT_CASE_TYPE,
    ) || {};

    const totalFarmVisits = farmVisitEntry?.num_cases || 0;

    const totalRevenue = farmVisitRoot?.total_revenue || 0;

    const doctorConsultations = farmVisitEntry?.num_consultations || 0;

    const existingFarmVisits = farmVisitEntry?.existing_users || 0;

    const newFarmVisits = farmVisitEntry?.new_users || 0;

    setFieldValue('total_farm_visits', totalFarmVisits);
    setFieldValue('total_revenue', totalRevenue);
    setFieldValue('doctor_consultations', doctorConsultations);
    setFieldValue('existing_farm_visits', existingFarmVisits);
    setFieldValue('new_farm_visits', newFarmVisits);

  }, [derivedValues, dashboardData.dealReport, dashboardData.farmVisits, setFieldValue]);

  const farmVisits = [
    {
      label: LABEL_NEW_FARM_VISITS,
      value: values.new_farm_visits,
    },
    {
      label: LABEL_EXISTING_FARM_VISITS,
      value: values.existing_farm_visits,
    },
    {
      label: LABEL_DOCTOR_CONSULTATIONS,
      value: values.doctor_consultations,
    },
    {
      label: LABEL_TOTAL_REVENUE,
      value: values.total_revenue,
    },
  ];

  const deals = [
    {
      label: LABEL_NEW_CUSTOMERS,
      value: values.new_customers,
    },
    {
      label: LABEL_CUSTOMERS,
      value: values.customers,
    },
    {
      label: LABEL_TOTAL_PRODUCTS,
      value: values.total_products,
    },
    {
      label: LABEL_TOTAL_REVENUE,
      value: values.deal_total_revenue,
    },
  ];

  const followups = [
    {
      label: LABEL_OVER_DUE,
      value: values.overdue,
    },
    {
      label: LABEL_COMPLETED,
      value: values.completed,
    },
  ];

  const activities = [
    {
      label: LABEL_VET_CAMPS,
      value: values.veterinary_camps,
    },
    {
      label: LABEL_TRAININGS,
      value: values.farmers_trainings,
    },
    {
      label: LABEL_CLINICAL_TRIALS,
      value: values.clinical_trials,
    },
  ];

  const [selectedFarmVisits, setSelectedFarmVisits] = useState(
    farmVisits?.[0]?.label || LABEL_TOTAL_FARM_VISITS,
  );
  const [selectedDeals, setSelectedDeals] = useState(
    deals?.[0]?.label || LABEL_TOTAL_DEALS,
  );
  const [selectedActivities, setSelectedActivities] = useState(
    activities?.[0]?.label || LABEL_CLUSTER_ACTIVITIES,
  );

  return (
    <>
      {loading ? (
        <PageLoader />
      ) : (
        <ScrollView>
          <Text style={styles.heading}>Welcome {`${adminName}` || ''}</Text>
          <TouchableOpacity
            style={{ position: 'relative', left: 365, top: -30 }}
            onPress={() =>

              generateDealcsv()

            }>
            <FontAwesome
              name="download"
              size={26}
              color="blue"
              style={{ fontWeight: '900' }}
            />
          </TouchableOpacity>
          {cro && cro.length !== 0 && !isCro && (
            <>
              <View
                style={{ padding: 10, backgroundColor: 'white', marginTop: -15 }}>
                <SelectDropdown
                  data={states}
                  onSelect={selectedItem => {
                    setSelectedState(selectedItem);
                    setCro([{ id: 0, name: SELECT_ALL }, ...cro]);
                  }}
                  defaultButtonText={STATE}
                  buttonTextAfterSelection={selectedItem => selectedItem}
                  rowTextForSelection={item => item}
                  buttonStyle={[
                    styles.dropdown1BtnStyle,
                    isCroSelected && styles.dropdownDisabled,
                  ]}
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  renderDropdownIcon={isOpened => (
                    <FontAwesome
                      name={isOpened ? 'chevron-up' : 'chevron-down'}
                      color={'#444'}
                      size={18}
                    />
                  )}
                  dropdownIconPosition={'right'}
                  renderCustomizedButtonChild={() => (
                    <View>
                      <Text
                        style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                        {selectedState.state_name !== SELECT_ALL
                          ? selectedState.state_name
                          : LABEL_SELECTED_ALL_STATES}
                      </Text>
                    </View>
                  )}
                  dropdownStyle={styles.dropdown1DropdownStyle}
                  rowStyle={styles.dropdown1RowStyle}
                  rowTextStyle={styles.dropdown1RowTxtStyle}
                  renderCustomizedRowChild={item => (
                    <View>
                      <Text>{item.state_name}</Text>
                    </View>
                  )}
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
                <SelectDropdown
                  data={croWithAll}
                  onSelect={selectedItem => {
                    setSalespersonName(selectedItem.name);
                    setCurrentSalesPerson(selectedItem.id);
                  }}
                  defaultButtonText={SELECT_CRO}
                  buttonTextAfterSelection={selectedItem => selectedItem}
                  rowTextForSelection={item => item}
                  buttonStyle={[styles.dropdown1BtnStyle]}
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  renderDropdownIcon={isOpened => (
                    <FontAwesome
                      name={isOpened ? 'chevron-up' : 'chevron-down'}
                      color={'#444'}
                      size={18}
                    />
                  )}
                  dropdownIconPosition={'right'}
                  renderCustomizedButtonChild={() => (
                    <View>
                      <Text
                        style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                        {salespersonName !== SELECT_ALL
                          ? salespersonName
                          : !isSM
                            ? LABEL_SELECTED_ALL_CRO
                            : LABEL_SELECTED_ALL_FSO}
                      </Text>
                    </View>
                  )}
                  dropdownStyle={styles.dropdown1DropdownStyle}
                  rowStyle={styles.dropdown1RowStyle}
                  rowTextStyle={styles.dropdown1RowTxtStyle}
                  renderCustomizedRowChild={item => (
                    <View>
                      <Text>{item.name}</Text>
                    </View>
                  )}
                />
              </View>
            </>
          )}

          {dataTime === CUSTOM && (
            <View style={{ padding: 10, backgroundColor: 'white' }}>
              <View style={styles.dateFilterContainer}>
                <View style={styles.inputWrap}>
                  <Item regular={true} style={styles.filterDateItem}>
                    <Input
                      placeholder={PLACEHOLDER_FROM_DATE}
                      disabled={true}
                      value={fromDate}
                    />
                    <MaterialIcons
                      name="date-range"
                      style={styles.filterDateIcon}
                      onPress={() => setFromDateVisible(!fromDateVisible)}
                    />
                    <DateTimePickerModal
                      isVisible={fromDateVisible}
                      mode="date"
                      onConfirm={handleFromDate}
                      onCancel={() => setFromDateVisible(!fromDateVisible)}
                      maximumDate={new Date()}
                    />
                  </Item>
                </View>
                <View style={styles.inputWrap}>
                  <Item regular={true} style={styles.filterDateItem}>
                    <Input
                      placeholder={PLACEHOLDER_TO_DATE}
                      disabled={true}
                      value={toDate}
                    />
                    <MaterialIcons
                      name="date-range"
                      style={styles.filterDateIcon}
                      onPress={() => setToDateVisible(!toDateVisible)}
                    />
                    <DateTimePickerModal
                      isVisible={toDateVisible}
                      mode="date"
                      onConfirm={handleToDate}
                      onCancel={() => setToDateVisible(!toDateVisible)}
                      maximumDate={new Date()}
                    />
                  </Item>
                </View>
              </View>
            </View>
          )}

          {((isAdmin && isSM) || isFSO || (isWebAdmin && type === 'deal')) && (
            <>
              <View
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexDirection: 'row',
                  backgroundColor: 'white',
                  alignSelf: 'center',
                  marginTop: 17,
                }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignSelf: 'center',
                  }}>
                  <TouchableOpacity
                    onPress={() => setType(TYPE_FARM_VISITS)}
                    style={
                      type === TYPE_FARM_VISITS
                        ? { backgroundColor: Color.primaryButton, borderRadius: 5 }
                        : { backgroundColor: 'white', borderRadius: 5 }
                    }>
                    <Text
                      style={
                        type === TYPE_FARM_VISITS
                          ? { color: 'white', fontSize: 18, padding: 4, paddingHorizontal: 8 }
                          : { color: 'black', fontSize: 18, padding: 4, paddingHorizontal: 8 }
                      }>
                      {FARM_VISITS}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setType(TYPE_DEALS)}
                    style={
                      type === TYPE_DEALS
                        ? { backgroundColor: Color.primaryButton, borderRadius: 5 }
                        : { backgroundColor: 'white', borderRadius: 5 }
                    }>
                    <Text
                      style={
                        type === TYPE_DEALS
                          ? { color: 'white', fontSize: 18, padding: 4, paddingHorizontal: 8 }
                          : { color: 'black', fontSize: 18, padding: 4, paddingHorizontal: 8 }
                      }>
                      {TYPE_DEALS}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => setType(TYPE_ACTIVITIES)}
                    style={
                      type === TYPE_ACTIVITIES ? { backgroundColor: Color.primaryButton, borderRadius: 5 }
                        : { backgroundColor: 'white', borderRadius: 5 }
                    }>
                    <Text
                      style={
                        type === TYPE_ACTIVITIES
                          ? { color: 'white', fontSize: 18, padding: 4, paddingHorizontal: 8 }
                          : { color: 'black', fontSize: 18, padding: 4, paddingHorizontal: 8 }
                      }>
                      Activities
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {type === TYPE_FARM_VISITS && (
                <View style={styles.card}>
                  <View style={styles.grid}>
                    <TouchableOpacity style={[styles.totalminiCard]}>
                      <Text style={[styles.miniValue]}>
                        {values.total_farm_visits}
                      </Text>
                      <Text style={[styles.miniLabel]}>{LABEL_TOTAL_FARM_VISITS}</Text>
                    </TouchableOpacity>
                  </View>
                  <View style={styles.grid}>
                    {farmVisits.map(item => {
                      const active = selectedFarmVisits === item.label;
                      return (
                        <TouchableOpacity
                          key={item.label}
                          style={[styles.miniCard, active && styles.activeMini]}
                          onPress={() => setSelectedFarmVisits(item.label)}>
                          <Text
                            style={[
                              styles.miniValue,
                              active && styles.activeText,
                            ]}>
                            {item.value}
                          </Text>
                          <Text
                            style={[
                              styles.miniLabel,
                              active && styles.activeText,
                            ]}>
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}

              {type === TYPE_DEALS && (
                <>
                  <View style={styles.card}>
                    <View style={styles.grid}>
                      <TouchableOpacity style={[styles.totalminiCard]}>
                        <Text style={[styles.miniValue]}>
                          {values.total_deals}
                        </Text>
                        <Text style={[styles.miniLabel]}>{LABEL_TOTAL_DEALS}</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.grid}>
                      {deals.map(item => {
                        const active = selectedDeals === item.label;
                        return (
                          <TouchableOpacity
                            key={item.label}
                            style={[styles.miniCard, active && styles.activeMini]}
                            onPress={() => setSelectedDeals(item.label)}>
                            <Text
                              style={[
                                styles.miniValue,
                                active && styles.activeText,
                              ]}>
                              {item.value}
                            </Text>
                            <Text
                              style={[
                                styles.miniLabel,
                                active && styles.activeText,
                              ]}>
                              {item.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>

                  <View style={[styles.card]}>
                    <Text style={[styles.subHeading]}>Followups</Text>
                    <View style={styles.grid}>
                      <TouchableOpacity style={[styles.totalminiCard]}>
                        <Text style={[styles.miniValue]}>
                          {values.total_followups}
                        </Text>
                        <Text style={[styles.miniLabel]}>Total Followups</Text>
                      </TouchableOpacity>
                    </View>
                    <View style={styles.grid}>
                      {followups.map(item => {
                        const active = selectedDeals === item.label;
                        return (
                          <TouchableOpacity
                            key={item.label}
                            style={[
                              styles.miniCard,
                              active && styles.activeMini,
                              item.label === LABEL_OVER_DUE && {
                                backgroundColor: '#eb6262',
                                borderColor: '#eb6262',
                              },
                            ]}
                            onPress={() => setSelectedDeals(item.label)}>
                            <Text
                              style={[
                                styles.miniValue,
                                item.label === LABEL_OVER_DUE && { color: '#fff' },
                                active && styles.activeText,
                              ]}>
                              {item.value}
                            </Text>
                            <Text
                              style={[
                                styles.miniLabel,
                                active && styles.activeText,
                                item.label === LABEL_OVER_DUE && { color: '#fff' },
                              ]}>
                              {item.label}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                </>
              )}

              {type === TYPE_ACTIVITIES && (
                <View style={styles.card}>
                  <TouchableOpacity style={styles.totalFullCard}>
                    <Text style={styles.totalValue}>
                      {values.total_activities}
                    </Text>
                    <Text style={styles.totalLabel}>Total</Text>
                  </TouchableOpacity>

                  <View style={styles.rowThree}>
                    {activities.map(item => {
                      const active = selectedActivities === item.label;
                      return (
                        <TouchableOpacity
                          key={item.label}
                          style={[
                            styles.miniCardEqual,
                            active && styles.activeMini,
                          ]}
                          onPress={() => setSelectedActivities(item.label)}>
                          <Text
                            style={[
                              styles.miniValue,
                              active && styles.activeText,
                            ]}>
                            {item.value}
                          </Text>
                          <Text
                            style={[
                              styles.miniLabel,
                              active && styles.activeText,
                            ]}>
                            {item.label}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              )}
            </>
          )}

          <View
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: isSM ? '40%' : isFSO ? '75%' : '65%',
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

function mapStatetoProps(state) {
  return { authData: state.auth };
}

export default connect(mapStatetoProps)(Dashboard);