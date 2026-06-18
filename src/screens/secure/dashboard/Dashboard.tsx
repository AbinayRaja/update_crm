import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { Input, Item, View } from 'native-base';
import {
  PermissionsAndroid,
  Platform,
  ScrollView,
  Text,
  ToastAndroid,
  TouchableOpacity,
  LayoutAnimation,
  UIManager
} from 'react-native';
import { Navigation } from 'react-native-navigation';
import { Color } from '../../../../src/styles';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import styles from './StyleSheet';
import moment from 'moment';
import SelectDropdown from 'react-native-select-dropdown';
import { http, http1 } from '../../../lib/http';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { connect } from 'react-redux';
import { useFormik } from 'formik';
import PageLoader from '../../../../src/components/PageLoader';
import RNFetchBlob from 'rn-fetch-blob';
import { TrackEvent } from '../../../lib/analytics';
import DynamicProgressBar from './progress';
import {
  DATE_FORMAT, DIRECT_CALL, NEWUSER,
  WHATSAPP_BOT, MOBILE_APP_BOT, SELECT_ALL, CSV_HEADERS,
  NEW_CUSTOMERS, CUSTOMERS, LEADS, ASSIGNED,
  COMPLETED, EXISTING_USERS, NEWUSERS, CONSULTATION, TOTAL_CASES,
  MOBILE_BOT, REVENUE, TOTAL_ORDERS, VERSION, WELCOME, SELECT_STATE,
  SELECT_SALESPERSON, FROM_DATE, TO_DATE, CONVERSION_RATE, NEW_USER,
  EXISTING_USER, ATTENDED, AVG_FRT_MINS, INBOUND, OUTBOUND, NEW_USERS,
  CONSULTATIONS, FARM_VISITS, NEW_FARMERS, EXISTING_FARMERS,
  DOCTOR_CONSULTATIONS, TOTAL_REVENUE, DEALS, TOTAL_PRODUCTS, FOLLOW_UPS,
  OVER_DUE, CLUSTER_ACTIVITIES, VETERINARY_CAMPS, FARMERS_TRAININGS,
  CLINICAL_TRIALS, ROLE_ADMIN, ROLE_PROFESSOR, ROLE_SM, ROLE_FSO, ROLE_CRO,
  ROLE_CRM, FILTER_ALL, SOURCE_MOBILE_APP, SOURCE_WHATSAPP,
  SOURCE_DIRECT_CALL, PERMISSION_DENIED, DOWNLOAD_FAILED, STORAGE_PERMISSION_DENIED,
  DOWNLOAD_DIR_NOT_FOUND, FAILED_TO_LOAD_INITIAL_DATA, OPEN, CLOSED, AVG_FRT_MIN,
  LEAD_TO_ALL_CUSTOMERS_PERCENT,
  HMR,
  CONSULTATION1,
  PENDING,
  LABEL_TOTAL_FOLLOWUPS
} from '../../../constants/constant';
import { Animated } from 'react-native';
import followupStyles from './StyleSheetFollowups';

const Dashboard = props => {

  const isAdmin = props?.authData?.data?.role === ROLE_ADMIN;
  const isCro = props?.authData?.data?.role === ROLE_PROFESSOR;
  const isSM = props?.authData?.data?.web_admin_role === ROLE_SM;
  const isFSO = props?.authData?.data?.web_admin_role === ROLE_FSO;
  const isCros = props?.authData?.data?.web_admin_role === ROLE_CRO;
  const isCrm = props?.authData?.data?.web_admin_role === ROLE_CRM;

  const isWebAdmin = props?.authData?.data?.web_admin_role === ROLE_ADMIN;
  const croID = props?.authData?.data?.id;
  const adminName = props?.authData?.data?.name;

  const [dataTime, setDataTime] = useState('Today');
  const [type, setType] = useState('leads');
  const [fromDate, setFromDate] = useState(moment().format(DATE_FORMAT));
  const [fromDateVisible, setFromDateVisible] = useState(false);
  const [toDate, setToDate] = useState(moment().format(DATE_FORMAT));
  const [toDateVisible, setToDateVisible] = useState(false);
  const [states, setStates] = useState([{ id: 0, state_name: 'All' }]);
  const [cro, setCro] = useState([{ id: 0, name: 'All' }]);
  const [breaks, setBreaks] = useState([]);
  const [prevBreakstatus, setPrevBreakstatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [currentSalesPerson, setCurrentSalesPerson] = useState(
    isAdmin ? 0 : props?.authData?.data?.id,
  );
  const [salespersonName, setSalespersonName] = useState('All');
  const [selectedCaseTypes, setSelectedCaseTypes] = useState<Set<string>>(new Set());
  const [selectedFollowupsTypes, setSelectedFollowupsTypes] = useState<Set<string>>(new Set());

  const [selectedState, setSelectedState] = useState({
    id: 0,
    state_code: 'Al',
    state_name: 'All',
  });

  const fromdat = useRef(moment().format(DATE_FORMAT));
  const todat = useRef(moment().format(DATE_FORMAT));

  const [dashboardData, setDashboardData] = useState({
    orderReport: {},
    caseReport: {},
    detailUser: '',
    dealReport: {},
    leadsUsers: {},
    newLeadsRes: {},
    followupRes: {}
  });
  const [followupData, setFollowupData] = useState<any>({});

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
      totalCasesAllUsers: 0,
      totalRevenueDash: 0,
      caseTypeCounts: [] as any[],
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
      leadsMobileBot: 0,
      leadsWhatsappBot: 0,
      leadToAllCustomers: 0,
      source: '',
    },
    onSubmit: () => { },
  });

  const { values, setFieldValue, resetForm } = formik;

  const derivedValues = useMemo(() => {
    const caseReport = dashboardData.caseReport || {};
    const orderReport = dashboardData.orderReport || {};
    const detailUser = dashboardData.detailUser || {};
    const leadsUsers = dashboardData?.caseReport || {};
    const newLeadsUsers = dashboardData?.caseReport || {};

    const caseData = Array.isArray(caseReport?.data) ? caseReport.data : [];
    const orderData = Array.isArray(orderReport.data) ? orderReport.data : [];
    const userData = Array.isArray(detailUser.data) ? detailUser.data : [];
    const leadsUsersData = Array.isArray(leadsUsers?.data) ? leadsUsers?.data : [];
    const newLeadsUsersData = newLeadsUsers?.data?.[0] || {};

    const caseTypeCounts = caseData[0]?.case_type_counts || [];

    const consultationNewUsers = caseTypeCounts.reduce(
      (sum, e) =>
        sum + (e.case_type === DIRECT_CALL && e.type_of_user === NEWUSER ? e.num_cases : 0),
      0,
    );
    const consultationExistingUsers = caseTypeCounts.reduce(
      (sum, e) =>
        sum + (e.case_type === DIRECT_CALL && e.type_of_user === EXISTING_USER ? e.num_cases : 0),
      0,
    );

    const consultation = caseTypeCounts.reduce(
      (sum, e) => sum + (e.case_type === DIRECT_CALL ? e.num_cases : 0),
      0,
    );
    const consultationCompleted = caseTypeCounts.reduce(
      (sum, e) => sum + (e.case_type === DIRECT_CALL ? e.completed_cases || 0 : 0),
      0,
    );
    const consultationAssigned = caseTypeCounts.reduce(
      (sum, e) => sum + (e.case_type === DIRECT_CALL ? e.num_cases || 0 : 0),
      0,
    );

    const whatsappBot = caseTypeCounts.reduce(
      (sum, e) => sum + (e.case_type === WHATSAPP_BOT ? e.num_cases : 0),
      0,
    );
    const whatsappBotAssinged = whatsappBot;
    const whatsappBotCompleted = caseTypeCounts.reduce(
      (sum, e) => sum + (e.case_type === WHATSAPP_BOT ? e.completed_cases : 0),
      0,
    );
    const whatsappNewUser =
      caseTypeCounts.find(
        e => e.case_type === WHATSAPP_BOT && e.type_of_user === NEWUSER,
      )?.num_cases || 0;
    const whatsappExistingUser = caseTypeCounts.reduce(
      (sum, e) =>
        sum + (e.case_type === WHATSAPP_BOT && e.type_of_user === EXISTING_USER ? e.num_cases : 0),
      0,
    );

    const mobileBot = caseTypeCounts.reduce(
      (sum, e) => sum + (e.case_type === MOBILE_APP_BOT ? e.num_cases : 0),
      0,
    );
    const botNewUser = caseTypeCounts.reduce(
      (sum, e) =>
        sum + (e.case_type === MOBILE_APP_BOT && e.type_of_user === NEWUSER ? e.num_cases : 0),
      0,
    );
    const botExistingUser = caseTypeCounts.reduce(
      (sum, e) =>
        sum + (e.case_type === MOBILE_APP_BOT && e.type_of_user === EXISTING_USER ? e.num_cases : 0),
      0,
    );
    const mobileBotAssigned = mobileBot;
    const botCompleted = caseTypeCounts.reduce(
      (sum, e) => sum + (e.case_type === MOBILE_APP_BOT ? e.completed_cases : 0),
      0,
    );

    const orderNewUser = orderData.reduce(
      (sum, item) => sum + (item.user_type?.new_customer || 0),
      0,
    );
    const orderExistingUser = orderData.reduce(
      (sum, item) => sum + (item.user_type?.customer || 0),
      0,
    );

    const newUsers = userData.reduce(
      (sum, e) => sum + (e.type_of_user === NEWUSER ? e.num_users : 0),
      0,
    );
    const existingUsers = userData.reduce(
      (sum, e) => sum + (e.type_of_user === EXISTING_USER ? e.num_users : 0),
      0,
    );

    const TotalLeads = leadsUsersData[0]?.leads?.total_leads;
    const openLeads = leadsUsersData[0]?.leads?.open || 0;
    const closedLeads = leadsUsersData[0]?.leads?.closed || 0;
    const totalLeadsFrt = leadsUsersData[0]?.leads?.avg_frt || 0;
    const totalConversionRate = leadsUsersData[0]?.leads?.lead_to_all_customers || 0;
    const totalProspects = leadsUsersData[0]?.prospects?.total_prospects || 0;
    const totalCustomers = leadsUsersData[0]?.customers?.total_customers || 0;
    const newCustomersLeads = leadsUsersData[0]?.new_customers?.total_new_customers || 0;
    const leadToProspectConversionRate = leadsUsersData[0]?.prospects?.lead_to_propsects || 0;
    const prospectToCustomerConversionRate = leadsUsersData[0]?.customers?.prospect_to_customer || 0;
    const leadToCustomerConversionRate = leadsUsersData[0]?.customers?.lead_to_customer || 0;
    const prospectToNewCustomerConversionRate = leadsUsersData[0]?.new_customers?.prospect_to_new_customer || 0;
    const leadToNewCustomerConversionRate = leadsUsersData[0]?.new_customers?.lead_to_new_customer || 0;
    const totalNewLeadsFrt = newLeadsUsersData?.leads?.avg_frt || 0;
    const leadToAllCustomers = newLeadsUsersData?.leads?.lead_to_all_customers || 0;
    const source = newLeadsUsersData?.leads?.source || 0;

    return {
      totalCases: caseData[0]?.total_cases || 0,
      totalCasesNewUser: caseData[0]?.new_users || 0,
      totalCasesExistingUser: caseData[0]?.existing_users || 0,
      totalCasesAllUsers: caseData[0]?.total_users || 0,
      totalRevenueDash: caseData[0]?.total_revenue || 0,
      TotalLeads: caseData[0]?.total_users || 0,

      caseTypeCounts: caseTypeCounts,
      totalfrt: Number(caseData[0]?.avg_frt?.toFixed() || 0),
      consultationNewUsers,
      consultationExistingUsers,
      consultation,
      consultationCompleted,
      consultationAssigned,
      whatsappBot,
      whatsappNewUser,
      whatsappExistingUser,
      whatsappBotCompleted,
      whatsappBotAssinged,
      mobileBot,
      botNewUser,
      botExistingUser,
      mobileBotAssigned,
      botCompleted,
      totalOrders: orderReport?.total_orders || 0,
      totalRevenue: orderReport?.total_revenue ?? 0,
      totalcart: orderReport?.total_carts || 0,
      orderExistingUser,
      orderNewUser,
      totalUsers: detailUser?.total_count || 0,
      frtUsers: Number(detailUser?.avg_frt?.toFixed() || 0),
      newUsers,
      existingUsers,
      openLeads,
      closedLeads,
      leadsFrt: Number(totalNewLeadsFrt.toFixed() || 0),
      totalConversionRate: Number(totalConversionRate.toFixed() || 0),
      totalProspects,
      totalCustomers,
      newCustomersLeads,
      leadToProspectConversionRate: Number(leadToProspectConversionRate.toFixed(2) || 0),
      prospectToCustomerConversionRate: Number(prospectToCustomerConversionRate.toFixed(2) || 0),
      leadToCustomerConversionRate: Number(leadToCustomerConversionRate.toFixed(2) || 0),
      prospectToNewCustomerConversionRate: Number(prospectToNewCustomerConversionRate.toFixed(2) || 0),
      leadToNewCustomerConversionRate: Number(leadToNewCustomerConversionRate.toFixed(2) || 0),
      leadToAllCustomers: Number(leadToAllCustomers.toFixed(2) || 0),
      source,
      newLeadsData: newLeadsUsersData,
    };
  }, [dashboardData]);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);

    const commonParams = {
      from: fromdat.current,
      to: todat.current,
      ...(selectedState.state_name !== SELECT_ALL && { state_name: selectedState.state_name }),
      ...(currentSalesPerson !== 0 && { assignee_id: currentSalesPerson }),
    };

    const ordersParams = {
      from: fromdat.current,
      to: todat.current,
      ...(selectedState.state_name !== SELECT_ALL && { state_id: selectedState.id }),
      ...(currentSalesPerson !== 0 && { sales_person: currentSalesPerson }),
    };

    try {
      if (isSM || isFSO) {
        const dealRes = await http.get('/v1/deals/dashboard', { params: commonParams });
        setDashboardData(prev => ({ ...prev, dealReport: dealRes }));
      } else {
        const [orderRes, caseRes, userRes, followupRes] = await Promise.all([
          http1.get('/v1/admin/orders/dashboard', { params: ordersParams }),
          http.get('/v1/conversations/dashboard3', { params: commonParams }),
          http.get('/v1/users/dashboard', { params: commonParams }),
          http.get('/v1/followups/dashboard', {
            params: commonParams,
          }),
        ]);


        setDashboardData({
          dealReport: {},
          orderReport: orderRes,
          caseReport: caseRes,
          detailUser: userRes,
          leadsUsers: {},
          newLeadsRes: {},


        });
        setFollowupData(followupRes?.data || {});

      }

    } catch {
    } finally {
      setLoading(false);
    }
  }, [currentSalesPerson, selectedState.state_name, selectedState.id, isSM, isFSO]);

  const fetchDashboardDataRef = useRef(fetchDashboardData);
  useEffect(() => {
    fetchDashboardDataRef.current = fetchDashboardData;
  }, [fetchDashboardData]);

  const fetchInitialData = useCallback(async () => {
    try {
      await Promise.all([
        http.get('/v1/cro_status/types').then(response => setBreaks(response?.status)),
        http.get('v1/cro_status/current').then(response => {
          const matchedData = response.data.find(entry => entry.admin.id === croID);
          if (matchedData) { setPrevBreakstatus(matchedData.status_type); }
        }),
        http
          .get('/v1/team_members', { params: { page: 1, perPage: 50 } })
          .then(response => setCro([...response?.data])),
        http1
          .get('v1/states')
          .then(res => setStates([{ id: 0, state_name: 'All' }, ...res?.data])),
      ]);
    } catch {
      ToastAndroid.show(FAILED_TO_LOAD_INITIAL_DATA, ToastAndroid.BOTTOM);
    }
  }, [croID]);



  const croWithAll = useMemo(() => {
    const filtered = cro.filter(item => item.name !== SELECT_ALL);
    return [{ id: 0, name: SELECT_ALL }, ...filtered];
  }, [cro]);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [type, currentSalesPerson, selectedState.state_name]);

  useEffect(() => {
    MaterialIcons.getImageSource('logout', 22, 'white').then(logOutIcon => {
      Navigation.mergeOptions(props.componentId, {
        topBar: {
          rightButtons: [
            { id: 'custom', text: 'Custom', color: Color.darkColor, showAsAction: 'never' },
            { id: 'month', text: 'This Month', color: Color.darkColor, showAsAction: 'never' },
            { id: 'week', text: 'This Week', color: Color.darkColor, showAsAction: 'never' },
            { id: 'today', text: 'Today', color: Color.darkColor, showAsAction: 'never' },
            { id: 'yesterday', text: 'Yesterday', color: Color.darkColor, showAsAction: 'never' },
          ],
          title: { text: dataTime },
          leftButtons: [{ id: 'logout', icon: logOutIcon }],
        },
      });
    });

    const buttonListener = Navigation.events().registerNavigationButtonPressedListener(
      ({ buttonId }) => {
        switch (buttonId) {
          case 'DashboardReport':
            break;
          case 'yesterday':
            fromdat.current = moment().subtract(1, 'days').format(DATE_FORMAT);
            todat.current = moment().subtract(1, 'days').format(DATE_FORMAT);
            setFromDate(fromdat.current);
            setToDate(todat.current);
            setDataTime('Yesterday');
            fetchDashboardDataRef.current();
            break;
          case 'today':
            fromdat.current = moment().format(DATE_FORMAT);
            todat.current = moment().format(DATE_FORMAT);
            setFromDate(fromdat.current);
            setToDate(todat.current);
            setDataTime('Today');
            fetchDashboardDataRef.current();
            break;
          case 'week':
            fromdat.current = moment().startOf('isoWeek').format(DATE_FORMAT);
            todat.current = moment().endOf('isoWeek').format(DATE_FORMAT);
            setFromDate(fromdat.current);
            setToDate(todat.current);
            setDataTime('This Week');
            fetchDashboardDataRef.current();
            break;
          case 'month':
            fromdat.current = moment().startOf('month').format(DATE_FORMAT);
            todat.current = moment().endOf('month').format(DATE_FORMAT);
            setFromDate(fromdat.current);
            setToDate(todat.current);
            setDataTime('This Month');
            fetchDashboardDataRef.current();
            break;
          case 'custom':
            setDataTime('Custom');
            break;
        }
      },
    );

    return () => buttonListener.remove();
  }, [dataTime, type]);

  const updateBreakstatus = async currentstatus => {
    if (currentstatus !== prevBreakstatus) {
      await http.put(`/v1/cro_status/${croID}`, {
        new_status: currentstatus,
        old_status: prevBreakstatus,
      }).catch(() => { });
      setPrevBreakstatus(currentstatus);
    }
  };

  const hasAndroidPermission = async () => {
    if (Number(Platform.Version) >= 33) { return true; }
    const permission = PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE;
    const hasPermission = await PermissionsAndroid.check(permission);
    if (hasPermission) { return true; }
    const status = await PermissionsAndroid.request(permission);
    return status === 'granted';
  };

  const writeCSV = async (pathToWrite: string, csvString: string) => {
    const granted = await hasAndroidPermission();
    if (!granted) {
      ToastAndroid.show(PERMISSION_DENIED, ToastAndroid.BOTTOM);
      return;
    }
    await RNFetchBlob.fs
      .writeFile(pathToWrite, csvString, 'utf8')
      .then(() =>
        ToastAndroid.show(`File Downloaded ${RNFetchBlob.fs.dirs.DownloadDir}`, ToastAndroid.SHORT),
      )
      .catch(() =>
        ToastAndroid.show(DOWNLOAD_FAILED, ToastAndroid.SHORT),
      );
  };

  const generatecsv = async () => {
    const Values = [
      values.cunseltation, values.consultationCompleted, values.consultationrevcase,
      values.consutationrev, values.dtcase, values.dtcompleted, values.dtpaid,
      values.dtpaidcase, values.botcompleted, values.botcases, values.totalcase,
      values.totalCasesNewUser, values.totalCasesExistingUser, values.directCall,
      values.regular, values.mobileBot, values.mobileBotAssigned, values.consultationNewUsers,
      values.consultationExistingUsers, values.botExistingUser, values.botNewUser,
      values.whatsappNewUser, values.whatsappBotCompleted, values.whatsappBotAssinged,
      values.whatsappBot, values.whatsappExistingUser, values.mobileBot,
    ];
    const header = CSV_HEADERS.CASES_HEADER;
    const title = salespersonName !== SELECT_ALL ? salespersonName : SELECT_ALL;
    await writeCSV(
      `${RNFetchBlob.fs.dirs.DownloadDir}/${title}_Dashboard_cases_Report_${fromDate}_to_${toDate}.csv`,
      `${header}${Values.map(d => `${d},`).join('')}`,
    );
  };

  const generateOrdercsv = async () => {
    const Values = [
      values.totalcart, values.totalOrders, values.revenue, values.herbalOrders,
      values.herbalRevenue, values.feedOrders, values.feedRevenue, values.totalUser,
      values.orderNewUser, values.orderExistingUser,
    ];
    const header = CSV_HEADERS.ORDERS_HEADER;
    await writeCSV(
      `${RNFetchBlob.fs.dirs.DownloadDir}/${salespersonName}_Dashboard_Orders_Report_${fromDate}_to_${toDate}.csv`,
      `${header}${Values.map(d => `${d},`).join('')}`,
    );
  };

  const generateLeadscsv = async () => {
    try {
      const sources = [SOURCE_MOBILE_APP, SOURCE_WHATSAPP, SOURCE_DIRECT_CALL];

      const sourceRows = sources.map(src => {
        const leadsRow = (newLeadsData?.leads || []).find((l: any) => l.source === src) || {};
        const prospectsRow = (newLeadsData?.prospects || []).find((l: any) => l.source === src) || {};
        const newCustRow = (newLeadsData?.new_customers || []).find((l: any) => l.source === src) || {};
        const custRow = (newLeadsData?.customers || []).find((l: any) => l.source === src) || {};

        return [
          src,
          leadsRow.total_leads ?? 0,
          leadsRow.open ?? 0,
          leadsRow.closed ?? 0,
          leadsRow.avg_frt?.toFixed(0) ?? 0,
          leadsRow.lead_to_all_customers ?? 0,
          prospectsRow.total_prospects ?? 0,
          prospectsRow.lead_to_propsects ?? 0,
          prospectsRow.prospect_to_all_customers ?? 0,
          newCustRow.total_new_customers ?? 0,
          newCustRow.lead_to_new_customer ?? 0,
          newCustRow.prospect_to_new_customer ?? 0,
          custRow.total_customers ?? 0,
          custRow.lead_to_customer ?? 0,
          custRow.prospect_to_customer ?? 0,
        ].join(',');
      }).join('\n');

      const overallRow = [
        values.TotalLeads ?? 0,
        values.openLeads ?? 0,
        values.closedLeads ?? 0,
        values.leadsMobileBot ?? 0,
        values.leadsWhatsappBot ?? 0,
        values.leadsFrt ?? 0,
        values.totalConversionRate ?? 0,
        values.totalProspects ?? 0,
        values.totalCustomers ?? 0,
        values.newCustomersLeads ?? 0,
        values.leadToProspectConversionRate ?? 0,
        values.prospectToCustomerConversionRate ?? 0,
        values.leadToCustomerConversionRate ?? 0,
        values.prospectToNewCustomerConversionRate ?? 0,
        values.leadToNewCustomerConversionRate ?? 0,
      ].join(',') + '\n';

      const csvString =
        CSV_HEADERS.LEADS_HEADER +
        overallRow +
        '\n' +
        CSV_HEADERS.LEADS_SOURCE_HEADER +
        sourceRows;

      const downloadDir = RNFetchBlob.fs.dirs.DownloadDir || RNFetchBlob.fs.dirs.DocumentDir;

      if (!downloadDir) {
        ToastAndroid.show(DOWNLOAD_DIR_NOT_FOUND, ToastAndroid.SHORT);
        return;
      }

      const fileName = `${salespersonName}_Leads_Report_${fromDate}_to_${toDate}.csv`;
      const safeFileName = fileName.replace(/[^a-zA-Z0-9._\-]/g, '_');
      const pathToWrite = `${downloadDir}/${safeFileName}`;

      const granted = await hasAndroidPermission();
      if (!granted) {
        ToastAndroid.show(STORAGE_PERMISSION_DENIED, ToastAndroid.LONG);
        return;
      }

      await RNFetchBlob.fs.writeFile(pathToWrite, csvString, 'utf8');
      ToastAndroid.show(`Downloaded: ${safeFileName}`, ToastAndroid.LONG);

    } catch (error: any) {
      ToastAndroid.show(
        `Download Failed: ${error?.message || 'Unknown error'}`,
        ToastAndroid.LONG,
      );
    }
  };

  const generateDealcsv = async () => {
    const Values = [
      values.total_deals, values.open_deals, values.closed_deals,
      values.deal_total_revenue, values.leads, values.prospects,
      values.customers, values.total_products, values.new_customers,
    ];
    const header = CSV_HEADERS.DEALS_HEADER;
    const title = salespersonName !== SELECT_ALL ? salespersonName : SELECT_ALL;
    await writeCSV(
      `${RNFetchBlob.fs.dirs.DownloadDir}/${title}_Dashboard_Deal_Report_${fromDate}_to_${toDate}.csv`,
      `${header}${Values.map(d => `${d},`).join('')}`,
    );
  };

  const handleFromDate = (date: Date) => {
    const dateFormat = moment(date).format(DATE_FORMAT);
    setFromDate(dateFormat);
    fromdat.current = dateFormat;
    setFromDateVisible(false);
    setToDateVisible(true);

  };

  const handleToDate = (date: Date) => {
    const dateFormat = moment(date).format(DATE_FORMAT);
    setToDate(dateFormat);
    todat.current = dateFormat;
    setToDateVisible(false);
    if (fromdat.current) {
      resetForm();
      fetchDashboardData();
    }
  };

  useEffect(() => {
    const {
      totalCases, totalCasesExistingUser, totalCasesNewUser, totalfrt,
      totalCasesAllUsers, totalRevenueDash, caseTypeCounts,
      mobileBot, consultation, consultationCompleted, consultationAssigned,
      totalOrders, totalRevenue, totalcart, totalUsers, frtUsers,
      mobileBotAssigned, consultationNewUsers, consultationExistingUsers,
      whatsappNewUser, whatsappBotCompleted, whatsappBotAssinged,
      whatsappBot, whatsappExistingUser, botExistingUser, botNewUser,
      orderExistingUser, orderNewUser, TotalLeads, openLeads, closedLeads,
      leadsFrt, totalConversionRate, totalProspects, totalCustomers,
      newCustomersLeads, leadToProspectConversionRate, prospectToCustomerConversionRate,
      leadToCustomerConversionRate, prospectToNewCustomerConversionRate,
      leadToNewCustomerConversionRate, botCompleted, leadToAllCustomers, source,
    } = derivedValues;

    setFieldValue('totalcase', totalCases);
    setFieldValue('totalCasesExistingUser', totalCasesExistingUser);
    setFieldValue('totalCasesNewUser', totalCasesNewUser);
    setFieldValue('totalCasesAllUsers', totalCasesAllUsers);
    setFieldValue('totalRevenueDash', totalRevenueDash);
    setFieldValue('caseTypeCounts', caseTypeCounts);
    setFieldValue('totalfrtcase', totalfrt);
    setFieldValue('mobileBot', mobileBot);
    setFieldValue('mobileBotAssigned', mobileBotAssigned);
    setFieldValue('cunseltation', consultation);
    setFieldValue('consultationCompleted', consultationCompleted);
    setFieldValue('consultationAssigned', consultationAssigned);
    setFieldValue('consultationNewUsers', consultationNewUsers);
    setFieldValue('consultationExistingUsers', consultationExistingUsers);
    setFieldValue('whatsappBot', whatsappBot);
    setFieldValue('whatsappBotAssinged', whatsappBotAssinged);
    setFieldValue('whatsappBotCompleted', whatsappBotCompleted);
    setFieldValue('whatsappNewUser', whatsappNewUser);
    setFieldValue('whatsappExistingUser', whatsappExistingUser);
    setFieldValue('botExistingUser', botExistingUser);
    setFieldValue('botNewUser', botNewUser);
    setFieldValue('botcompleted', botCompleted);
    setFieldValue('totalOrders', totalOrders);
    setFieldValue('revenue', totalRevenue);
    setFieldValue('totalcart', totalcart);
    setFieldValue('orderNewUser', orderNewUser);
    setFieldValue('orderExistingUser', orderExistingUser);
    setFieldValue('totalUser', totalUsers);
    setFieldValue('totalfrtuser', frtUsers);
    setFieldValue('TotalLeads', TotalLeads);
    setFieldValue('openLeads', openLeads);
    setFieldValue('closedLeads', closedLeads);
    setFieldValue('leadsFrt', leadsFrt);
    setFieldValue('totalConversionRate', totalConversionRate);
    setFieldValue('totalProspects', totalProspects);
    setFieldValue('totalCustomers', totalCustomers);
    setFieldValue('newCustomersLeads', newCustomersLeads);
    setFieldValue('leadToProspectConversionRate', leadToProspectConversionRate);
    setFieldValue('prospectToCustomerConversionRate', prospectToCustomerConversionRate);
    setFieldValue('leadToCustomerConversionRate', leadToCustomerConversionRate);
    setFieldValue('prospectToNewCustomerConversionRate', prospectToNewCustomerConversionRate);
    setFieldValue('leadToNewCustomerConversionRate', leadToNewCustomerConversionRate);
    setFieldValue('leadToAllCustomers', leadToAllCustomers);

    const farmData = dashboardData.dealReport?.data || {};
    setFieldValue('total_deals', farmData?.deals?.total_deals || 0);
    setFieldValue('open_deals', farmData?.deals?.open_deals || 0);
    setFieldValue('closed_deals', farmData?.deals?.closed_deals || 0);
    setFieldValue('deal_total_revenue', farmData?.deals?.total_revenue || 0);
    setFieldValue('leads', farmData?.deals?.leads || 0);
    setFieldValue('prospects', farmData?.deals?.prospects || 0);
    setFieldValue('customers', farmData?.deals?.customers || 0);
    setFieldValue('total_products', farmData?.deals?.total_products || 0);
    setFieldValue('new_customers', farmData?.deals?.new_customers || 0);
    setFieldValue('total_farm_visits', farmData?.farm_visits?.total_farm_visits || 0);
    setFieldValue('new_farm_visits', farmData?.farm_visits?.new_farm_visits || 0);
    setFieldValue('existing_farm_visits', farmData?.farm_visits?.existing_farm_visits || 0);
    setFieldValue('doctor_consultations', farmData?.farm_visits?.doctor_consultations || 0);
    setFieldValue('total_revenue', farmData?.farm_visits?.total_revenue || 0);
    setFieldValue('total_followups', farmData?.followups?.total_followups || 0);
    setFieldValue('overdue', farmData?.followups?.overdue || 0);
    setFieldValue('completed', farmData?.followups?.completed || 0);
    setFieldValue('total_activities', farmData?.field_activities?.total_activities || 0);
    setFieldValue('veterinary_camps', farmData?.field_activities?.veterinary_camps || 0);
    setFieldValue('farmers_trainings', farmData?.field_activities?.farmers_trainings || 0);
    setFieldValue('clinical_trials', farmData?.field_activities?.clinical_trials || 0);
  }, [derivedValues, dashboardData.dealReport, setFieldValue]);


  const newLeadsData = useMemo(() => {
    return dashboardData?.newLeadsRes?.data?.[0] || {};
  }, [dashboardData.newLeadsRes]);

  // All unique sources
  const allSources = useMemo(() => {
    const all: string[] = [
      ...(newLeadsData?.leads || []).map((l: any) => l.source),
      ...(newLeadsData?.prospects || []).map((l: any) => l.source),
      ...(newLeadsData?.new_customers || []).map((l: any) => l.source),
      ...(newLeadsData?.customers || []).map((l: any) => l.source),
    ];
    return [...new Set(all)] as string[];
  }, [newLeadsData]);

  const [selectedSource, setSelectedSource] = useState<string | null>(null);
  const [selectedCaseType, setSelectedCaseType] = useState<string | null>(null);

  const [selectedLeads, setSelectedLeads] = useState(LEADS);
  const [selectedLabel, setSelectedLabel] = useState('Cases');
  const [selectedOrderLabel, setSelectedOrderLabel] = useState(orders?.[0]?.label || 'Total Order');


  const leads = [
    { label: LEADS, value: values.TotalLeads },
    { label: TOTAL_CASES, value: values.totalcase },
  ];
  const followups = [
    { label: OVER_DUE, value: followupData.overdue },
    { label: COMPLETED, value: followupData.completed },
  ];

  const cases = [
    {
      label: TOTAL_CASES,
      value: values.totalcase,
      conversions: [
        { title: NEWUSER, rate: values.totalCasesNewUser },
        { title: EXISTING_USER, rate: values.totalCasesExistingUser },
      ],
    },
    {
      label: CONSULTATION,
      value: values.cunseltation,
      conversions: [
        { title: ASSIGNED, rate: values.consultationAssigned },
        { title: COMPLETED, rate: values.consultationCompleted },
        { title: NEWUSER, rate: values.consultationNewUsers },
        { title: EXISTING_USER, rate: values.consultationExistingUsers },
      ],
    },
    {
      label: WHATSAPP_BOT,
      value: values.whatsappBot,
      conversions: [
        { title: ASSIGNED, rate: values.whatsappBotAssinged },
        { title: COMPLETED, rate: values.whatsappBotCompleted },
        { title: NEWUSERS, rate: values.whatsappNewUser },
        { title: EXISTING_USERS, rate: values.whatsappExistingUser },
      ],
    },
    {
      label: MOBILE_BOT,
      value: values.mobileBot,
      conversions: [
        { title: ASSIGNED, rate: values.mobileBotAssigned },
        { title: COMPLETED, rate: values.botcompleted },
        { title: NEWUSERS, rate: values.botNewUser },
        { title: EXISTING_USERS, rate: values.botExistingUser },
      ],
    },
  ];

  const orders = [
    { label: TOTAL_ORDERS, value: values.totalOrders },
    { label: REVENUE, value: values.revenue },
    { label: NEW_CUSTOMERS, value: values.orderNewUser },
    { label: CUSTOMERS, value: values.orderExistingUser },
  ];

  const total = values.orderExistingUser + values.orderNewUser;

  const totalConversionRate =
    values.TotalLeads > 0
      ? ((total / values.TotalLeads) * 100)
      : 0;


  const orderLabelSelected = useMemo(
    () => orders.find(item => item.label === selectedOrderLabel),
    [orders, selectedOrderLabel],
  );


  const getSourceDetails = useCallback((source: string) => {
    const leadsRow: any = (newLeadsData?.leads || []).find((l: any) => l.source === source) || {};

    return [
      { title: OPEN, rate: leadsRow.open ?? 0, style: styles.leadsOpen },
      { title: CLOSED, rate: leadsRow.closed ?? 0, style: styles.leadsClosed },
      { title: AVG_FRT_MIN, rate: leadsRow.avg_frt?.toFixed(0) ?? 0, style: styles.leadsAvgFrt },
      { title: LEAD_TO_ALL_CUSTOMERS_PERCENT, rate: leadsRow.lead_to_all_customers ?? 0, style: styles.leadsConvRate },
    ];
  }, [newLeadsData]);

  const sourceDetailCards = useMemo(() => {
    if (!selectedSource) { return []; }
    return getSourceDetails(selectedSource);
  }, [selectedSource, getSourceDetails]);

  const caseConversionStyleMap = {
    'New User': styles.newUserBox,
    'Existing User': styles.existingUserBox,
    Assigned: styles.assignedBox,
    Completed: styles.completedBox,
    'New Users': styles.newUserBox,
    'Existing Users': styles.existingUserBox,
  };
  if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }

  const activeTabStyle = { backgroundColor: Color.primaryButton, borderRadius: 5 };
  const inactiveTabStyle = { backgroundColor: 'white', borderRadius: 5 };
  const activeTextStyle = { color: 'white', fontSize: 18, padding: 4, paddingHorizontal: 8 };
  const inactiveTextStyle = { color: 'black', fontSize: 18, padding: 4, paddingHorizontal: 8 };

  useEffect(() => {
    setSelectedSource(null);
    setSelectedCaseType(null);
  }, [newLeadsData, selectedLeads]);

  const BlinkingArrow = () => {
    const translateX = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(translateX, { toValue: 6, duration: 800, useNativeDriver: true }),
          Animated.timing(translateX, { toValue: 0, duration: 800, useNativeDriver: true }),
        ])
      ).start();
    }, []);

    return (
      <Animated.Text
        style={{
          transform: [{ translateX }],
          fontSize: 24,
          color: '#2563eb',
          fontWeight: '900',
          marginLeft: 4,
          marginTop: -6,
        }}
      >
        ›
      </Animated.Text>
    );
  };



  return (
    <>
      {loading ? (
        <PageLoader />
      ) : (
        <ScrollView>
          <Text style={styles.heading}>{WELCOME} {`${adminName}` || ''}</Text>
          <TouchableOpacity
            style={{ position: 'relative', left: 365, top: -30 }}
            onPress={() => {
              if (isSM) { generateDealcsv(); }
              else if (type === 'leads') { generateLeadscsv(); }
              else { generateOrdercsv(); }
            }}>
            <FontAwesome name="download" size={26} color="blue" style={{ fontWeight: '900' }} />
          </TouchableOpacity>

          {(isAdmin || isSM || isCrm) && (
            <>
              <View style={{ padding: 10, backgroundColor: 'white', marginTop: -15 }}>
                <SelectDropdown
                  data={states}
                  onSelect={selectedItem => {
                    setSelectedState(selectedItem);
                    setCro([{ id: 0, name: 'All' }, ...cro]);
                  }}
                  defaultButtonText={SELECT_STATE}
                  buttonTextAfterSelection={selectedItem => selectedItem}
                  rowTextForSelection={item => item}
                  buttonStyle={styles.dropdown1BtnStyle}
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  renderDropdownIcon={isOpened => (
                    <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color={'#444'} size={18} />
                  )}
                  dropdownIconPosition={'right'}
                  renderCustomizedButtonChild={() => (
                    <View>
                      <Text style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                        {selectedState.state_name !== FILTER_ALL ? selectedState.state_name : FILTER_ALL + ' '}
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

              <View style={{ padding: 10, marginTop: -5, backgroundColor: 'white', justifyContent: 'center', alignItems: 'center' }}>
                <SelectDropdown
                  data={croWithAll}
                  onSelect={(selectedItem) => {
                    setCurrentSalesPerson(selectedItem.id);
                    setSalespersonName(selectedItem.name);
                  }}
                  defaultButtonText={SELECT_SALESPERSON}
                  buttonTextAfterSelection={selectedItem => selectedItem.name}
                  rowTextForSelection={item => item.name}
                  buttonStyle={[styles.dropdown1BtnStyle, { width: '100%' }]}
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  renderDropdownIcon={isOpened => (
                    <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color={'#444'} size={18} />
                  )}
                  dropdownIconPosition={'right'}
                  renderCustomizedButtonChild={() => (
                    <View>
                      <Text style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                        {salespersonName}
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

          {dataTime === 'Custom' && (
            <View style={{ padding: 10, backgroundColor: 'white' }}>
              <View style={styles.dateFilterContainer}>
                <View style={styles.inputWrap}>
                  <Item regular={true} style={styles.filterDateItem}>
                    <Input placeholder={FROM_DATE} disabled={true} value={fromDate} />
                    <MaterialIcons
                      name="date-range"
                      style={styles.filterDateIcon}
                      onPress={() => setFromDateVisible(true)}
                    />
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
                  <Item regular={true} style={styles.filterDateItem}>
                    <Input placeholder={TO_DATE} disabled={true} value={toDate} />
                    <MaterialIcons
                      name="date-range"
                      style={styles.filterDateIcon}
                      onPress={() => setToDateVisible(true)}
                    />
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

          {/* ── Tab Bar ── */}
          <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexDirection: 'row', backgroundColor: 'white' }}>
            {isWebAdmin ? (
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignSelf: 'center' }}>
                {['leads', 'order', 'deal'].map(tab => (
                  <TouchableOpacity
                    key={tab}
                    onPress={() => setType(tab)}
                    style={type === tab ? activeTabStyle : inactiveTabStyle}>
                    <Text style={type === tab ? activeTextStyle : inactiveTextStyle}>
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}s
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : !isSM && !isFSO ? (
              <View style={{ flexDirection: 'row', width: '50%', marginLeft: 125, padding: 5 }}>
                {['leads', 'order'].map(tab => (
                  <TouchableOpacity
                    key={tab}
                    onPress={() => setType(tab)}
                    style={type === tab ? activeTabStyle : inactiveTabStyle}>
                    <Text style={type === tab ? { ...activeTextStyle, paddingHorizontal: tab === 'leads' ? 10 : 8 } : { ...inactiveTextStyle, paddingHorizontal: tab === 'leads' ? 10 : 8 }}>
                      {tab.charAt(0).toUpperCase() + tab.slice(1)}
                      {tab !== 'leads' ? 's' : ''}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            ) : null}
            <View style={{ flexDirection: 'row', width: '10%' }} />
          </View>

          {!isSM && !isFSO && type === 'leads' && (
            <View style={styles.container}>
              <View style={styles.rateCard}>
                <Text style={styles.rateTitle}>{CONVERSION_RATE}</Text>
                <Text style={styles.rateValue}>
                  {Math.min(Number(totalConversionRate), 100).toFixed(2)}%
                </Text>
                <View style={styles.progressWrapper}>
                  <DynamicProgressBar conversionRate={Math.min(Number(totalConversionRate), 100).toFixed(2)} />
                </View>
              </View>

              <View style={styles.card}>
                {/* ── Mini Cards: Leads | Cases ── */}
                <View style={styles.grid}>
                  {leads.map(item => {
                    const active = selectedLeads === item.label;
                    return (
                      <TouchableOpacity
                        key={item.label}
                        style={[styles.miniCard, active && styles.activeMini]}
                        onPress={() => {
                          setSelectedLeads(item.label);
                          setSelectedSource(null);
                        }}>
                        <Text style={[styles.miniValue, active && styles.activeText]}>{item.value}</Text>
                        <Text style={[styles.miniLabel, active && styles.activeText]}>{item.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>


                {selectedLeads === LEADS && (
                  <View style={styles.details}>
                    <View
                      style={{
                        width: '100%',
                        borderTopWidth: 1,
                        borderTopColor: 'gray',
                        marginVertical: 20,
                        marginTop: 5
                      }}
                    />

                    {/* New User */}
                    <View style={[styles.userBox, styles.newUserBox]}>
                      <Text style={styles.userLabel}>{NEW_USER}</Text>
                      <View style={styles.countBox}>
                        <Text style={styles.countText}>
                          {values.totalCasesNewUser}
                        </Text>
                      </View>
                    </View>

                    {/* Existing User */}
                    <View style={[styles.userBox, styles.existingUserBox]}>
                      <Text style={styles.userLabel}>{EXISTING_USER}</Text>
                      <View style={styles.countBox}>
                        <Text style={styles.countText}>
                          {values.totalCasesExistingUser}
                        </Text>
                      </View>
                    </View>
                  </View>
                )}

                {selectedLeads === TOTAL_CASES && (
                  <View style={styles.details}>
                    {(values.caseTypeCounts || []).length > 0 && (
                      <View style={{ width: '100%', borderTopWidth: 1, borderTopColor: 'gray', marginVertical: 20 }} />
                    )}

                    {(values.caseTypeCounts || []).map((ct: any, i: number) => {
                      const isActive = selectedCaseTypes.has(ct.case_type);
                      const isDirectCall = ct.case_type === 'Direct Call';
                      const isFarmVisit = ct.case_type === 'Farm Visit';
                      const isWhatsApp = ct.case_type === 'WhatsApp Bot';

                      if (isFarmVisit) {
                        return null;
                      }

                      return (
                        <View key={i} style={{ width: '100%' }}>

                          <TouchableOpacity
                            onPress={() => {
                              LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
                              setSelectedCaseTypes(prev => {
                                const next = new Set(prev);
                                if (next.has(ct.case_type)) {
                                  next.delete(ct.case_type);
                                } else {
                                  next.add(ct.case_type);
                                }
                                return next;
                              });
                            }}
                            style={[
                              styles.userBox,
                              styles.Customers2,
                              isActive && { borderWidth: 2, borderColor: 'lightgreen' },
                              { flexDirection: 'row', alignItems: 'center', marginTop: isActive ? 12 : 1 },
                            ]}>
                            <Text style={[styles.userLabel, { flex: 1 }]} numberOfLines={1}>
                              {ct.case_type}
                            </Text>

                            <View style={[styles.countBox, { marginLeft: 8 }]}>
                              <Text style={styles.countText}>{ct.num_cases}</Text>
                            </View>

                            {!isActive && <BlinkingArrow />}
                          </TouchableOpacity>

                          {isActive && (
                            <View style={{ width: '100%', paddingHorizontal: 8, marginTop: 8 }}>

                              <View
                                style={{
                                  flexDirection: 'row',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  paddingHorizontal: 4,
                                  paddingVertical: 6,
                                  marginBottom: 8,
                                }}>
                                {!isDirectCall ? (
                                  <Text style={{ fontSize: 15, color: '#444', fontWeight: '500' }}>
                                    {AVG_FRT_MINS}{'  '}
                                    <Text style={{ fontSize: 17, fontWeight: '700', color: '#065F46' }}>
                                      {ct.avg_frt ? Number(ct.avg_frt.toFixed(0)) : 0}
                                    </Text>
                                  </Text>
                                ) : ''}

                                {!isDirectCall ? (
                                  <Text style={{ fontSize: 15, color: '#444', fontWeight: '500' }}>
                                    {PENDING}{' '}
                                    <Text style={{ fontSize: 17, fontWeight: '700', color: '#065F46' }}>
                                      {Math.abs((ct?.completed_cases || 0) - (ct?.num_cases || 0))}
                                    </Text>
                                  </Text>
                                ) : (
                                  <View style={{ width: '100%', alignItems: 'flex-end' }}>
                                    <Text style={{ fontSize: 15, color: '#444', fontWeight: '500' }}>
                                      {CONSULTATION1}{' '}
                                      <Text style={{ fontSize: 17, fontWeight: '700', color: '#065F46' }}>
                                        {ct.num_consultations ?? 0}
                                      </Text>
                                    </Text>
                                  </View>
                                )}

                              </View>

                              <View
                                style={{
                                  width: '100%',
                                  borderTopWidth: 1,
                                  borderTopColor: 'gray',
                                  marginVertical: 12,
                                  marginTop: -5,
                                }}
                              />

                              <View style={styles.details}>
                                <View style={[styles.userBox, styles.assignedBox]}>
                                  <Text style={styles.userLabel}>{INBOUND}</Text>
                                  <View style={styles.countBox}>
                                    <Text style={styles.countText}>{ct.inbound ?? 0}</Text>
                                  </View>
                                </View>

                                <View style={[styles.userBox, styles.completedBox]}>
                                  <Text style={styles.userLabel}>{OUTBOUND}</Text>
                                  <View style={styles.countBox}>
                                    <Text style={styles.countText}>{ct.outbound ?? 0}</Text>
                                  </View>
                                </View>
                              </View>

                              <View style={styles.details}>
                                <View style={[styles.userBox, styles.newUserBox]}>
                                  <Text style={styles.userLabel}>{NEW_USERS}</Text>
                                  <View style={styles.countBox}>
                                    <Text style={styles.countText}>{ct.new_users ?? 0}</Text>
                                  </View>
                                </View>

                                <View style={[styles.userBox, styles.leadsConvRate]}>
                                  <Text style={styles.userLabel}>{EXISTING_USERS}</Text>
                                  <View style={styles.countBox}>
                                    <Text style={styles.countText}>{ct.existing_users ?? 0}</Text>
                                  </View>
                                </View>
                              </View>



                            </View>
                          )}

                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            </View>
          )}

          {/* ── ORDER TYPE ── */}
          {!isSM && !isFSO && type === 'order' && (
            <View style={styles.container}>
              <View style={styles.card}>
                <View style={styles.grid}>
                  {orders.map(item => {
                    const active = selectedOrderLabel === item.label;
                    return (
                      <TouchableOpacity
                        key={item.label}
                        style={[styles.miniCard, active && styles.activeMini]}
                        onPress={() => setSelectedOrderLabel(item.label)}>
                        <Text style={[styles.miniValue, active && styles.activeText]}>{item.value}</Text>
                        <Text style={[styles.miniLabel, active && styles.activeText]}>{item.label}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <View style={styles.details}>
                  {orderLabelSelected?.conversions?.map((c, i) => (
                    <View key={i} style={styles.detailRow}>
                      <Text style={styles.detailText}>{c.title}</Text>
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>{c.rate}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}
          {!isSM && !isFSO && type === 'leads' && (
            <View style={followupStyles.container}>

              {/* ── Followups Heading ── */}
              <View style={followupStyles.headingRow}>
                <View style={followupStyles.headingBar} />

                <Text style={followupStyles.headingText}>
                  {FOLLOW_UPS}
                </Text>
              </View>

              {/* ── Main Followups Card ── */}
              <View style={followupStyles.mainCard}>

                {/* ── Total Followups Row ── */}
                <View style={followupStyles.totalRow}>
                  <Text style={followupStyles.totalLabel}>
                    {LABEL_TOTAL_FOLLOWUPS}
                  </Text>

                  <View style={followupStyles.totalCountBadge}>
                    <Text style={followupStyles.totalCountText}>
                      {followupData?.total_followups ?? 0}
                    </Text>
                  </View>
                </View>

                {/* ── Overdue & Completed Cards ── */}
                <View style={followupStyles.statusRow}>

                  {/* Overdue */}
                  <View style={followupStyles.overdueCard}>
                    <Text style={followupStyles.overdueValue}>
                      {followupData?.overdue ?? 0}
                    </Text>

                    <Text style={followupStyles.overdueLabel}>
                      {OVER_DUE}
                    </Text>
                  </View>

                  {/* Completed */}
                  <View style={followupStyles.completedCard}>
                    <Text style={followupStyles.completedValue}>
                      {followupData?.completed ?? 0}
                    </Text>

                    <Text style={followupStyles.completedLabel}>
                      {COMPLETED}
                    </Text>
                  </View>
                </View>

                {/* ── Separator ── */}
                {(followupData?.followup_type_counts || []).length > 0 && (
                  <View style={followupStyles.separator} />
                )}

                {/* ── Followup Types ── */}
                {(followupData?.followup_type_counts || []).map((ct: any, i: number) => {
                  const isActive = selectedFollowupsTypes.has(ct.followup_type);

                  return (
                    <View key={i}>

                      {/* Type Row */}
                      <TouchableOpacity
                        onPress={() => {
                          LayoutAnimation.configureNext(
                            LayoutAnimation.Presets.easeInEaseOut
                          );

                          setSelectedFollowupsTypes(prev => {
                            const next = new Set(prev);

                            if (next.has(ct?.followup_type)) {
                              next.delete(ct?.followup_type);
                            } else {
                              next.add(ct?.followup_type);
                            }

                            return next;
                          });
                        }}
                        style={[
                          followupStyles.typeRow,
                          isActive && followupStyles.activeTypeRow,
                        ]}>

                        <Text
                          style={[
                            followupStyles.typeLabel,
                            isActive && followupStyles.activeTypeLabel,
                          ]}
                          numberOfLines={1}>
                          {ct.followup_type}
                        </Text>

                        <View
                          style={[
                            followupStyles.typeCountBadge,
                            isActive && followupStyles.activeTypeCountBadge,
                          ]}>
                          <Text style={followupStyles.typeCountText}>
                            {ct.followups_count}
                          </Text>
                        </View>

                        {!isActive && <BlinkingArrow />}
                      </TouchableOpacity>

                      {/* Expanded Boxes */}
                      {isActive && (
                        <View style={followupStyles.subBoxRow}>

                          {/* Overdue */}
                          <View style={followupStyles.subOverdueCard}>
                            <Text style={followupStyles.subOverdueLabel}>
                              {OVER_DUE}
                            </Text>

                            <View style={followupStyles.subOverdueBadge}>
                              <Text style={followupStyles.subOverdueValue}>
                                {ct?.overdue_count ?? 0}
                              </Text>
                            </View>
                          </View>

                          {/* Completed */}
                          <View style={followupStyles.subCompletedCard}>
                            <Text style={followupStyles.subCompletedLabel}>
                              {COMPLETED}
                            </Text>

                            <View style={followupStyles.subCompletedBadge}>
                              <Text style={followupStyles.subCompletedValue}>
                                {ct?.completed_count ?? 0}
                              </Text>
                            </View>
                          </View>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          )}


          <View style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', marginTop: isSM ? '40%' : isFSO ? '75%' : '65%' }}>
            <Text style={{ color: 'grey', fontSize: 15 }}>{VERSION}</Text>
          </View>
        </ScrollView >
      )}
    </>
  );
};

function mapStatetoProps(state) {
  return { authData: state.auth };
}

export default connect(mapStatetoProps)(Dashboard);