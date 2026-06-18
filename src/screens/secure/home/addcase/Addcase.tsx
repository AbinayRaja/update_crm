import { Text, View } from 'native-base';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  PermissionsAndroid,
  Platform,
  ScrollView,
  ToastAndroid,
  TouchableOpacity,
  Image,
} from 'react-native';
import { FormikProvider, useFormik } from 'formik';
import * as Yup from 'yup';

import styles from './StyleSheet';
import { http, http1 } from '../../../../lib/http';
import Icon from 'react-native-vector-icons/AntDesign';
import * as layout from '../../../../navigation/layouts';
import { Navigation } from 'react-native-navigation';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { RadioButton, Switch, TextInput } from 'react-native-paper';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import {
  ADD_COMMENTS,
  AGE,
  BREED_TYPES,
  BUFFALO,
  BUFFALO_CALF,
  CALVING_HISTORY_LABEL,
  CATTLE_BREED_TYPES,
  CATTLE_TYPE,
  COW,
  COW_CALF,
  COW_HEIFER,
  DAIRY_FARM_VISIT,
  DAIRY_INDUSTRY,
  DAYS,
  DEAL,
  DISEASED_ANIMAL_MILK_PRODUCTION,
  DRY_COWS,
  DUNG,
  DUNG_LABEL,
  ERROR,
  ERROR_CATTLE_TYPES,
  ERROR_PRODUCTS,
  FEED_INTAKE,
  FEED_INTAKE_LABEL,
  GENDER,
  GENERAL_ENQUIRY,
  GOATS,
  LAND_SIZE,
  LOCATION,
  MILCHING_COWS,
  MONTHS,
  NAME,
  NUM_CALVINGS,
  NUMBER_OF_CALVING_LABEL,
  PETS,
  PINCODE,
  POSTURE,
  POSTURE_LABEL,
  POULTRY,
  PREGNANCY_STATUS,
  REGULAR_TREATMENT_COST,
  SELECT_CASE_TYPE,
  SEX,
  SEX_LABEL,
  SHEEP_BREED_TYPES,
  SHEEPS,
  SOURCE,
  STATE,
  TREATMENT_GOING,
  URINE,
  URINE_LABEL,
  WATER_INTAKE,
  WATER_INTAKE_LABEL,
  WEEKS,
  WHATSAPP_NUMBER,
  YEARS,
} from '../../../../../src/constants/constant';
import uploadImageOnS3 from '../../../../lib/s3-bucket';
import ImageResizer from 'react-native-image-resizer';
import { ComponentIds } from '../../../../../src/constants';
import { createDeal } from '../../../../services/dealCreate';

// ─── Constants ───────────────────────────────────────────────────────────────

const CASE_TYPES_LIST = [
  { id: '1', label: 'Consultation', value: 'Direct Treatment' },
  { id: '3', label: 'General Enquiry', value: 'General Enquiry' },
];

const DEAL_TYPES_LIST = [
  { id: '3', label: 'Lead Capture', value: 'General Enquiry' },
  { id: '4', label: 'Dairy Farm Visit', value: 'Dairy Farm Visit' },
];

const PRESCRIPTION_TYPES = [
  { name: 'Yourfarm medicines (EVM)', value: 'EVM' },
  { name: 'Home Remedy', value: 'Home Remedy' },
];

const DISCOUNT_OPTIONS = ['0', '10', '20'];

const CLINICAL_CASE_TYPES = ['Direct Treatment', 'Consultation', 'Dairy Farm Visit'];

// ─── Validation Schemas ───────────────────────────────────────────────────────

const baseUserSchema = {
  mobile_no: Yup.string()
    .matches(/^[6-9][0-9]{9}$/, 'Invalid mobile number')
    .required('Mobile number is required'),
  name: Yup.string().required('Name is required'),
  location: Yup.string().required('Location is required'),
  state: Yup.string().required('State is required'),
  pincode: Yup.string()
    .matches(/^[1-9][0-9]{5}$/, 'Invalid pincode')
    .required('Pincode is required'),
  cattle_type: Yup.string().required('Cattle type is required'),
  message: Yup.string().required('Message is required'),
  addcomment: Yup.string().required('Comment is required'),
};

const generalEnquirySchema = Yup.object().shape({
  ...baseUserSchema,
  source: Yup.string().required('Source is required'),
});

const clinicalSchema = Yup.object().shape({
  ...baseUserSchema,
  breed: Yup.string().required('Breed is required'),
  sex: Yup.string().required('Sex is required'),
  feed_intake: Yup.string().required('Feed intake is required'),
  water_intake: Yup.string().required('Water intake is required'),
  dung: Yup.string().required('Dung is required'),
  urine: Yup.string().required('Urine is required'),
  posture: Yup.string().required('Posture is required'),
  weeks: Yup.string().required('Illness duration (weeks) is required'),
  days: Yup.string().required('Illness duration (days) is required'),
});

// ─── Initial Form Values ──────────────────────────────────────────────────────

const initialUserValues = {
  mobile_no: '', name: '', pincode: '', location: '',
  age: '', gender: '', di_id: 1, company_name: '',
  user_id: 0, UserType: '', state: '',
};

const initialFarmValues = {
  cows: '', cow_calf: '', cow_heifer: '', milching_cows: '',
  dry_cows: '', baffalo_calf: '', buffalo: '', goats: '',
  sheeps: '', poultry: '', pets: '', land_size: '', farm_id: '',
};

const initialClinicalValues = {
  cattle_name: 'Cattle', cattle_type: 'Cattle',
  sex: '', calving_history: '', num_calvings: '',
  breed: '', months: '', years: '',
};

const initialAnimalHistory = {
  posture: '', urine: '', dung: '',
  water_intake: '', feed_intake: '',
  medical_shop_treatment: '', doctor_treatment: '',
  weeks: '', days: '',
};

const initialCaseValues = {
  source: '', message: '', doctor: '', vet_id: null,
  prescriptions: '', prescription_obj: { medicines: [] },
  madicines: [], quantity: 1, alt_treat_cost: null,
  milk_litres: null, ConsultationTime: '',
  orderNo: '', addcomment: '', order_id: null,
};

const initialDealValues = { Solution: '', value: '', discount: '' };

// ─── Component ────────────────────────────────────────────────────────────────

const Addcase = (props: any) => {
  const { Addcase, Editcase, admin_id, mobile_no } = props;
  const role = props.Addcase?.webAdminRole?.toLowerCase();

  // ── State ──────────────────────────────────────────────────────────────────
  const isSubmittingRef = useRef(false);

  const [couponDiscount, setCouponDiscount] = useState(0);
  const [radioValue, setRadioValue] = useState('0');
  const [subTotal, setSubTotal] = useState(0);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [nextPage, setNextPage] = useState(false);
  const [dairyIndustries, setDairyIndustries] = useState([]);
  const [products, setProducts] = useState([]);
  const [sources, setSources] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [caseType, setCaseType] = useState('');
  const [cattleItems, setCattleItems] = useState([]);
  const [isDoctorConsulted, setIsDoctorConsulted] = useState(false);
  const [isDoctorTreatment, setIsDoctorTreatment] = useState(false);
  const [showDealForm, setShowDealForm] = useState(false);
  const [isDealToggle, setIsDealToggle] = useState(false);
  const [states, setStates] = useState([]);
  const [dealStatus, setDealStatus] = useState(
    Editcase?.isDeal ? Editcase.status : 'Open',
  );
  const [milkExceedLimit, setMilkExceedLimit] = useState(false);
  const [costExceedLimit, setCostExceedLimit] = useState(false);
  const [radioButtonsLocal, setRadioButtonsLocal] = useState([
    { id: 1, label: 'Open', value: 'Open', selected: true },
    { id: 2, label: 'Closed', value: 'Closed', selected: false },
  ]);
  const [farmLoading, setFarmloading] = useState(false);
  const [presObj, setPresObj] = useState([{ medicine_name: '', rate: 0, id: 0, qty: 1 }]);
  const [photos, setPhotos] = useState([]);
  const [isMedicalShopAssisted, setIsMedicalShopAssisted] = useState(false);
  const [isMobileValid, setIsMobileValid] = useState(false);
  const [cartId, setCartId] = useState(null);
  const [quantity, setQuantity] = useState();






  const validationSchema = CLINICAL_CASE_TYPES.includes(caseType)
    ? clinicalSchema
    : caseType === GENERAL_ENQUIRY
      ? generalEnquirySchema
      : clinicalSchema;

  // ── Formik ─────────────────────────────────────────────────────────────────

  const formik = useFormik({
    enableReinitialize: false,
    initialValues: {
      ...initialUserValues,
      ...initialFarmValues,
      ...initialClinicalValues,
      ...initialAnimalHistory,
      ...initialCaseValues,
      ...initialDealValues,
      message_type: caseType,
    },
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      if (isSubmittingRef.current) return;
      isSubmittingRef.current = true;

      setSubmitting(true);
      setIsLoading(true);

      try {
        let params: any = {};

        if (caseType === GENERAL_ENQUIRY) {
          params = buildGeneralEnquiryParams(values);
        } else if (caseType === DAIRY_FARM_VISIT) {
          const uploadedImageUrls = await uploadImagesToServer();
          params = buildDairyFarmVisitParams(values, uploadedImageUrls);
        } else {
          params = buildDirectTreatmentParams(values);
        }

        const response = await http.post('/v1/conversations', params);
        ToastAndroid.show(`Created Case: ${response.id}`, ToastAndroid.BOTTOM);
        if (values.age || values.gender) {
          await updateUser({
            // di_id: values.di_id,
            age: values.age,
            gender: values.gender,

          });
        }


        const newConversationId = response?.id;

        if (isDealToggle) {
          await createDeal({
            mobile_no: values.mobile_no,
            name: values.name,
            pincode: values.pincode,
            location: values.location,
            state: values.state,
            message_type: 'Deal',
            cattle_type: values.cattle_type,
            comments: values.addcomment,
            value: values.value,
            status: 'Open',
            conversation_id: newConversationId,
            prescription_obj: { medicines: values.madicines },
          });
        }

        if (CLINICAL_CASE_TYPES.includes(caseType)) {
          await saveFarmDetails(values, response?.user_id);
        }

        resetForm();
        Navigation.popTo(ComponentIds.Conversation);
      } catch (error) {
        ToastAndroid.show(ERROR, ToastAndroid.BOTTOM);
      } finally {
        setIsLoading(false);
        setSubmitting(false);
        isSubmittingRef.current = false;
      }
    },
  });

  const { values, handleChange, setFieldValue, handleSubmit, resetForm } = formik;

  // ── Param Builders ─────────────────────────────────────────────────────────

  const buildGeneralEnquiryParams = (values: any) => ({
    mobile_no: values.mobile_no,
    name: values.name,
    pincode: values.pincode,
    location: values.location,
    state: values.state,
    source: values.source,
    cattle_type: values.cattle_type,
    message_type: caseType,
    message: values.message,
    cro_comments: values.addcomment,
  });

  const buildDairyFarmVisitParams = (values: any, uploadedImageUrls: string[]) => {
    const imageUrlsString = uploadedImageUrls.filter(Boolean).join(',');
    const params: any = {
      mobile_no: values.mobile_no,
      name: values.name,
      pincode: values.pincode,
      location: values.location,
      state: values.state,
      di_id: values.di_id,
      age: values.age,
      gender: values.gender,
      source: values.source,
      cattle_type: values.cattle_type,
      message_type: caseType,
      message: values.message,
      assignee_id: admin_id,
      value: values.value,
      prescription_obj: {
        prescription_type: values.prescriptions,
        medicines: values.madicines.map(item => ({
          medicine_name: item.medicine_name,
          qty: Number(item.qty),
          rate: item.rate,
          id: item.id,
        })),
      },
      case_status: TREATMENT_GOING,
      cattle_detail: {
        milk_litres: Number(values.milk_litres),
        alt_treat_cost: Number(values.alt_treat_cost),
        img_before_url: imageUrlsString || '',
        clinical_data: {
          animal_type: values.cattle_type || '',
          breed: values.breed || '',
          age: { years: values.years, months: values.months },
          num_calvings: values.num_calvings || '',
          calving_history: values.calving_history || '',
          sex: values.sex || '',
        },
        animal_signs: {
          feed_intake: values.feed_intake || '',
          water_intake: values.water_intake || '',
          dung: values.dung || '',
          urine: values.urine || '',
          posture: values.posture || '',
        },
        other_info: {
          doctor_treatment: isDoctorTreatment ? 'Yes' : 'No',
          medical_shop_treatment: isMedicalShopAssisted ? 'Yes' : 'No',
          illness_duration: { weeks: values.weeks, days: values.days },
        },
      },
      cro_comments: values.addcomment || '',
    };
    if (Number(values.vet_id) > 0) params.vet_id = Number(values.vet_id);
    if (values.ConsultationTime) params.prescription_obj.consultation_min = values.ConsultationTime;
    return params;
  };

  const buildDirectTreatmentParams = (values: any) => {
    const params: any = {
      mobile_no: values.mobile_no,
      name: values.name,
      pincode: values.pincode,
      location: values.location,
      state: values.state,
      di_id: values.di_id,
      age: values.age,
      gender: values.gender,
      source: values.source,
      cattle_type: values.cattle_type,
      message_type: caseType,
      message: values.message,
      value: values.value,
      vet_id: Number(values.vet_id),
      prescription_obj: {
        prescription_type: values.prescriptions,
        medicines: values.madicines.map(item => ({
          medicine_name: item.medicine_name,
          qty: Number(item.qty),
          rate: item.rate,
          id: item.id,
        })),
        order_id: values.order_id || null,
      },
      cro_comments: values.addcomment,
      case_status: TREATMENT_GOING,
      cattle_detail: {
        milk_litres: Number(values.milk_litres),
        alt_treat_cost: Number(values.alt_treat_cost),
        clinical_data: {
          animal_type: values.cattle_type || '',
          breed: values.breed || '',
          age: { years: values.years, months: values.months },
          num_calvings: values.num_calvings || '',
          calving_history: values.calving_history || '',
          sex: values.sex || '',
        },
        animal_signs: {
          feed_intake: values.feed_intake || '',
          water_intake: values.water_intake || '',
          dung: values.dung || '',
          urine: values.urine || '',
          posture: values.posture || '',
        },
        other_info: {
          doctor_treatment: isDoctorTreatment ? 'Yes' : 'No',
          medical_shop_treatment: isMedicalShopAssisted ? 'Yes' : 'No',
          illness_duration: { weeks: values.weeks, days: values.days },
        },
      },
    };
    if (values.ConsultationTime) params.prescription_obj.consultation_min = values.ConsultationTime;
    return params;
  };

  // ── Farm Save ──────────────────────────────────────────────────────────────

  const saveFarmDetails = async (values: any, responseUserId: number) => {
    const farmParams = {
      cows: Number(values.cows), cow_calf: Number(values.cow_calf),
      cow_heifer: Number(values.cow_heifer), milching_cows: Number(values.milching_cows),
      dry_cows: Number(values.dry_cows), baffalo_calf: Number(values.baffalo_calf),
      buffalo: Number(values.buffalo), goats: Number(values.goats),
      sheeps: Number(values.sheeps), poultry: Number(values.poultry),
      pets: Number(values.pets), total_land_size: Number(values.land_size),
      user_id: Number(responseUserId) || Number(values.user_id),
    };

    if (values.farm_id) {
      await http1.put(`/v1/user/farm2/${values.farm_id}`, farmParams);
    } else {
      await http1.post('/v1/user/farm2/', farmParams);
    }
    ToastAndroid.show('Successfully created farm details', ToastAndroid.BOTTOM);
  };

  // ── API Fetches ────────────────────────────────────────────────────────────

  const getSources = async () => {
    if (caseType === 'Deal') return;
    try {
      const response = await http.get('/v1/conversations/source_types');
      setSources(response?.sources);
    } catch (err) {
    }
  };

  const getDoctors = () => {
    http.get('/v1/professors', { params: { page: 1, perPage: 50 } })
      .then((response: any) => {
        setDoctors(response?.professors?.filter((item: any) => item.name.includes('Dr')));
      })
      .catch(() => { });
  };

  const getDairyIndustries = async () => {
    try {
      const res = await http1.get('/v1/admin/dairyindustries');
      setDairyIndustries(res?.data || []);
    } catch { }
  };

  const getCategoryProduct = async () => {
    try {
      const url =
        role === 'fso' || role === 'sm'
          ? '/v1/user/products/category/partner/herbal'
          : '/v1/user/products/category/herbal';

      const response = await http1.get(url);
      setProducts(response?.data || []);
    } catch (err) {
      ToastAndroid.show(ERROR_PRODUCTS, ToastAndroid.BOTTOM);
    }
  };

  const getCattleTypes = async () => {
    try {
      const response = await http1.get('/v1/user/productcategory/0');

      setCattleItems(response?.data || []);
    } catch (err) {
      ToastAndroid.show(ERROR_CATTLE_TYPES, ToastAndroid.BOTTOM);
      setCattleItems([]);
    }
  };


  const getStates = async () => {
    const res: any = await http1.get('v1/states');
    setStates(res?.data || []);
  };

  // ── Effects ────────────────────────────────────────────────────────────────

  useEffect(() => {
    getStates();
    getDoctors();
    getSources();
    getDairyIndustries();
    getCategoryProduct();
    getCattleTypes();
    getQuantity();
  }, []);

  useEffect(() => {
    if (Addcase.isDeal === true) setCaseType('Deal');
  }, []);

  useEffect(() => {
    if (
      (role === 'fso' || role === 'sm') &&
      !values.source
    ) {
      setFieldValue('source', 'cluster');
    }
  }, [role]);

  useEffect(() => {
    const initialize = async () => {
      if (!Editcase?.isDealEdit) return;
      setIsLoading(true);
      setNextPage(true);
      setCaseType('Deal');

      if (Editcase?.user?.mobile_no?.length === 13) {
        setAndCheckMobileNo(Editcase.user.mobile_no.replace('+91', ''));
      }

      setFieldValue('pincode', Editcase?.user?.pincode || '');
      setFieldValue('location', Editcase?.user?.location || '');
      setFieldValue('state', Editcase?.user?.state || '');
      setFieldValue('cattle_type', Editcase?.cattle_type || '');
      setFieldValue('Solution', Editcase?.solution_details || '');
      setFieldValue('value', Editcase.value || '');
      setFieldValue('discount', Editcase.discount || '');
      setFieldValue('vet_id', Editcase.vet_id || null);
      setRadioValue(Editcase.discount?.toString() || '0');
      setDealStatus(Editcase.status || 'Open');

      if (Editcase?.prescription_obj?.medicines) {
        setPresObj(Editcase.prescription_obj.medicines);
        setFieldValue('madicines', Editcase.prescription_obj.medicines);
      }
      onPressRadioButton(Editcase.status === 'Open' ? 1 : 2, Editcase.status === 'Open' ? 'Open' : 'Closed');
      setFieldValue('addcomment', Editcase?.comments || '');
      await getOrderData();
      setIsLoading(false);
    };
    initialize();
  }, []);

  // ── Mobile Number Handler ──────────────────────────────────────────────────

  const setAndCheckMobileNo = async (numb: string) => {
    setFieldValue('mobile_no', numb);
    resetUserFields();
    reinitiaizeFarm();

    if (numb.length === 10 && /^[6-9][0-9]{9}$/.test(numb)) {
      setFarmloading(true);
      try {
        const response = await http.get(`/v1/users/mobile/+91${numb}`).catch(() => null);
        if (response) {
          setFieldValue('name', response?.name || '');
          setFieldValue('UserType', response.user_type || '');
          setFieldValue('pincode', response?.pincode || '');
          setFieldValue('location', response?.location || '');
          setFieldValue('state', response?.state || '');
          setFieldValue('user_id', response?.id || 0);
          setFieldValue('di_id', response?.di_id);
          setFieldValue('age', response?.age && Number(response.age) !== 0 ? String(response.age) : null);
          setFieldValue('gender', response?.gender);
          setIsMobileValid(true);
          await getUserFarmDetails(response?.id);
          await getCart(response?.id);
          if (!Editcase?.isDealEdit) {
            ToastAndroid.show('User already exists', ToastAndroid.LONG);
          }
        }
      } finally {
        setFarmloading(false);
      }
    } else {
      setIsMobileValid(false);
    }
  };

  const resetUserFields = () => {
    ['name', 'UserType', 'pincode', 'location', 'user_id', 'di_id', 'age', 'gender'].forEach(
      field => setFieldValue(field, field === 'user_id' ? 0 : ''),
    );
  };

  const reinitiaizeFarm = () => {
    ['cows', 'cow_calf', 'cow_heifer', 'milching_cows', 'dry_cows',
      'baffalo_calf', 'buffalo', 'goats', 'sheeps', 'poultry', 'pets',
      'land_size', 'user_id', 'farm_id'].forEach(field => setFieldValue(field, ''));
  };

  // ── Farm / Cart ────────────────────────────────────────────────────────────

  const getUserFarmDetails = async (id: number) => {
    try {
      const response = await http1.get(`/v1/user/farm/${Number(id)}`);
      const farm = response?.data?.[0];
      if (!farm) return;
      const fields = ['cows', 'cow_calf', 'cow_heifer', 'milching_cows', 'dry_cows',
        'baffalo_calf', 'buffalo', 'goats', 'sheeps', 'poultry', 'pets'];
      fields.forEach(f => setFieldValue(f, farm[f]?.toString() || ''));
      setFieldValue('land_size', farm.total_land_size?.toString() || '');
      setFieldValue('user_id', farm.user_id?.toString() || '');
      setFieldValue('farm_id', farm.id?.toString() || '');
    } catch { }
  };

  const getCart = async (id: number) => {
    const res = await http1.get(`v1/user/mycart/${Number(id)}`);
    const id_ = res?.data[0]?.id;
    setCartId(id_);
    return id_;
  };

  const getQuantity = async () => {
    const response = await http.get('v1/conversations/milk_quantity');
    setQuantity(response?.milk_litres)

  };

  const updateUser = async params => {
    try {
      await http.put(`/v1/users/${values.user_id}`, params);
      ToastAndroid.show(
        'Successfully updated user details',
        ToastAndroid.BOTTOM,
      );
    } catch (error) {
      // ToastAndroid.show('Failed to update user details', ToastAndroid.BOTTOM);
    }
  };

  const getOrderData = async () => {
    if (!Editcase.prescription_obj?.order_id) return;
    try {
      setIsLoading(true);
      const res = await http1.get(`/v1/user/myorder/${Editcase.prescription_obj.order_id}`);
      const order = res?.data[0];
      if (order) {
        setTotal(order.total_amount || 0);
        const discountPct = order.subtotal ? (order.coupon_discount / order.subtotal) * 100 : 0;
        setRadioValue(Math.round(discountPct).toString());
        setCouponDiscount(order.coupon_discount || 0);
        setSubTotal(order.subtotal || 0);
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ── Prescription Helpers ───────────────────────────────────────────────────

  const handleMedicineChanges = (index: number, key: string, value: any) => {
    const updated = [...presObj];
    if (key === 'medicine_name') {
      updated[index] = { ...updated[index], medicine_name: value.medicine_name, rate: value.rate, id: value.id };
    } else {
      updated[index] = { ...updated[index], [key]: value };
    }
    setPresObj(updated);
    setFieldValue('madicines', updated);
    recalculate(radioValue, updated);
  };

  const handleQtyChanges = (index: number, key: string, qty: string) => {
    const updated = [...presObj];
    updated[index] = { ...updated[index], [key]: qty };
    setPresObj(updated);
    setFieldValue('madicines', updated);
    recalculate(radioValue, updated);
  };

  const recalculate = (discountValue: string, customPresObj?: any[]) => {
    const source = customPresObj || presObj;
    let subtotal = 0;
    source.forEach(e => { subtotal += (Number(e.rate) || 0) * (Number(e.qty) || 0); });
    const coupon = Math.round((subtotal * Number(discountValue)) / 100);
    const totalAmt = Math.round(subtotal - coupon);
    setSubTotal(subtotal);
    setCouponDiscount(coupon);
    setTotal(totalAmt);
    setFieldValue('value', totalAmt.toString());
  };

  const handleRadioChange = (value: string) => {
    setRadioValue(value);
    recalculate(value);
  };

  const addMorePrescrib = () => {
    setPresObj(prev => [...prev, { medicine_name: '', qty: '1', rate: 0, id: 0 }]);
  };

  const removeMorePrescrib = (index: number) => {
    const updated = presObj.filter((_, i) => i !== index);
    setPresObj(updated);
    setFieldValue('madicines', updated);
  };

  // ── Photo Helpers ──────────────────────────────────────────────────────────

  const convertToWebP = async (imageUri: string) => {
    const resized = await ImageResizer.createResizedImage(imageUri, 800, 800, 'WEBP', 80, 0, undefined, true);
    return resized;
  };

  const uploadImage = async (file: any, stage: string) => {
    try {
      const resized = await convertToWebP(file.uri);
      file.fileName = resized.name;
      file.uri = resized.uri;
      return await uploadImageOnS3(file, 'FarmVisits');
    } catch {
      ToastAndroid.show('Error', 'Failed to upload image. Please try again.', ToastAndroid.BOTTOM);
      throw new Error('Image upload failed');
    }
  };

  const uploadImagesToServer = async (): Promise<string[]> => {
    const updated = await Promise.all(
      photos.map(async photo => {
        const url = await uploadImage(photo.file, photo.stage);
        return { ...photo, url };
      }),
    );
    setPhotos(updated);
    return updated.map(p => p.url);
  };

  const setPhoto = (stage: string, response: any) => {
    if (!response.assets?.[0]) return;
    const image = { url: response.assets[0].uri, file: response.assets[0], stage };
    setPhotos(prev => {
      const idx = prev.findIndex(p => p.stage === stage);
      if (idx !== -1) {
        const copy = [...prev];
        copy[idx] = image;
        return copy;
      }
      return [...prev, image];
    });
  };

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const openCamera = async (stage: string) => {
    if (!(await requestCameraPermission())) {
      ToastAndroid.show('Permission Denied', 'Camera access is required.', ToastAndroid.SHORT);
      return;
    }
    launchCamera({ mediaType: 'photo', includeBase64: false }, response => {
      if (response.didCancel || response.errorCode) return;
      setPhoto(stage, response);
      ToastAndroid.show('Photo captured', ToastAndroid.SHORT);
    });
  };

  const openGallery = (stage: string) => {
    launchImageLibrary({ mediaType: 'photo', includeBase64: false }, response => {
      if (response.didCancel || response.errorCode) return;
      setPhoto(stage, response);
      ToastAndroid.show('Photo selected', ToastAndroid.SHORT);
    });
  };

  const handleUploadPhoto = (stage: string) => {

    Alert.alert('Upload Photo', 'Choose an option', [
      { text: 'Camera', onPress: () => openCamera(stage) },
      { text: 'Gallery', onPress: () => openGallery(stage) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  // ── Misc Helpers ───────────────────────────────────────────────────────────

  const onPressRadioButton = (id: number, value: string) => {
    setDealStatus(value);
    setRadioButtonsLocal(prev => prev.map(item => ({ ...item, selected: item.id === id })));
  };

  const getBreedTypes = () => {
    switch (values.cattle_type?.toLowerCase()) {
      case 'cattle': case 'calf': return CATTLE_BREED_TYPES;
      case 'sheep': return SHEEP_BREED_TYPES;
      case 'buffalo': case 'goat': case 'poultry': return BREED_TYPES;
      default: return [];
    }
  };

  const isFormFilled = () => {
    const base = values.mobile_no && values.name && values.pincode;
    if (caseType === 'Deal') {
      return base && values.location && values.state && values.cattle_name && values.value && values.addcomment;
    }
    if (CLINICAL_CASE_TYPES.includes(caseType)) {
      return (
        base && values.cattle_type && values.addcomment &&
        values.breed && values.sex && values.feed_intake &&
        values.water_intake && values.dung && values.urine &&
        values.posture && values.weeks && values.days &&
        values.alt_treat_cost && values.milk_litres
      );
    }
    if (caseType === DAIRY_FARM_VISIT) {
      const requiresSource = role === 'cro';
      return base && values.cattle_type && values.addcomment && (requiresSource ? values.source : true);
    }
    return base && values.cattle_type && values.addcomment;
  };

  // const NEXT_PAGE_ENABLED =
  //   /^[6-9][0-9]{9}$/.test(values.mobile_no) &&
  //   values.name && values.pincode && values.location &&
  //   values.state && String(values.age) !== '' && values.gender &&
  //   values.land_size && values.cows && values.cow_calf &&
  //   values.cow_heifer && values.milching_cows && values.dry_cows &&
  //   values.baffalo_calf && values.buffalo && values.goats &&
  //   values.sheeps && values.poultry && values.pets;
  const NEXT_PAGE_ENABLED =
    values.mobile_no.length === 10 &&
    /^[6-9][0-9]{9}$/.test(values.mobile_no) &&
    values.name.length > 0 &&
    values.pincode.length > 0 &&
    values.location.length > 0 &&
    values.state.length > 0 &&
    String(values.age) !== '' &&
    // values.source !== '' &&
    values.gender !== '' &&
    values.land_size !== '' &&
    values.cows !== '' &&
    values.cow_calf !== '' &&
    values.cow_heifer !== '' &&
    values.milching_cows !== '' &&
    values.dry_cows !== '' &&
    values.baffalo_calf !== '' &&
    values.buffalo !== '' &&
    values.goats !== '' &&
    values.sheeps !== '' &&
    values.poultry !== '' &&
    values.pets !== '';


  const matchedItem = cattleItems.find(
    item => item?.category === values?.cattle_name,
  );

  const productdata = matchedItem
    ? products.filter(
      e =>
        e.cattle_type.toLowerCase() === matchedItem?.category.toLowerCase(),
    )
    : [];

  const allProducts =
    role === 'fso' || role === 'sm'
      ? products
      : productdata;

  const medicines = allProducts.map(obj => {
    const english = obj.language?.find(e => e.language_code === 'en');

    const name = english?.medicine_name || '';

    return {
      id: obj.id,
      medicine_name: `${name} (${obj.package_weight_in_gram || 0}g)`,
      rate: obj.price?.[0]?.amount || 0,
    };
  });


  const renderCaseTypeSelector = () => {
    if (caseType) return null;
    const isCroOrAdmin = ['Cro', 'CRM', 'Admin'].includes(props.Addcase?.webAdminRole);
    const isFsoOrSm = ['SM', 'FSO'].includes(props.Addcase?.webAdminRole);



    return (
      <View style={{ marginTop: 10, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-around' }}>
        {isCroOrAdmin && (
          <SelectDropdown
            data={CASE_TYPES_LIST}
            onSelect={item => setCaseType(item.label)}
            defaultButtonText={SELECT_CASE_TYPE}
            buttonTextAfterSelection={item => item.label}
            rowTextForSelection={item => item.label}
            renderCustomizedButtonChild={selected => (
              <View><Text style={{ color: Editcase?.isDealEdit ? '#8a8a8a' : 'black', paddingLeft: 7 }}>
                {Editcase?.isDealEdit ? 'Deals' : selected?.label || SELECT_CASE_TYPE}
              </Text></View>
            )}
            disabled={Editcase?.isDealEdit}
            buttonStyle={[styles.dropdown1BtnStyle, Editcase?.isDealEdit && { borderColor: '#8a8a8a' }]}
            buttonTextStyle={styles.dropdown1BtnTxtStyle}
            renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color={Editcase?.isDealEdit ? '#8a8a8a' : '#fff'} size={18} />}
            dropdownIconPosition="right"
            dropdownStyle={styles.dropdown1DropdownStyle}
            rowStyle={styles.dropdown1RowStyle}
            rowTextStyle={styles.dropdown1RowTxtStyle}
            renderCustomizedRowChild={item => <View><Text>{item.label}</Text></View>}
          />
        )}
        {isFsoOrSm && (
          <SelectDropdown
            data={DEAL_TYPES_LIST}
            onSelect={item => setCaseType(item.value)}
            defaultButtonText={SELECT_CASE_TYPE}
            buttonTextAfterSelection={item => item.label}
            rowTextForSelection={item => item.label}
            renderCustomizedButtonChild={selected => (
              <View><Text style={{ color: Editcase.isDealEdit ? '#8a8a8a' : 'black' }}>
                {!Editcase.isDealEdit ? SELECT_CASE_TYPE : selected?.label || SELECT_CASE_TYPE}
              </Text></View>
            )}
            disabled={Editcase.isDealEdit}
            buttonStyle={[styles.dropdown1BtnStyle, Editcase.isDealEdit && { borderColor: '#8a8a8a' }]}
            buttonTextStyle={styles.dropdown1BtnTxtStyle}
            renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color={Editcase.isDealEdit ? '#8a8a8a' : '#fff'} size={18} />}
            dropdownIconPosition="right"
            dropdownStyle={styles.dropdown1DropdownStyle}
            rowStyle={styles.dropdown1RowStyle}
            rowTextStyle={styles.dropdown1RowTxtStyle}
            renderCustomizedRowChild={item => <View><Text style={{ padding: 10 }}>{item.label}</Text></View>}
          />
        )}
      </View>
    );
  };

  const renderDropdownField = (label: string, data: any[], value: string, onSelect: (item: any) => void, getLabel: (item: any) => string, disabled = false) => (
    <View style={styles.dropdownView}>
      {value ? (
        <Text style={{ position: 'absolute', left: 15, top: -1, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>
          {label}
        </Text>
      ) : null}
      <SelectDropdown
        data={data}
        onSelect={onSelect}
        defaultButtonText={`Select ${label}`}
        buttonTextAfterSelection={getLabel}
        rowTextForSelection={getLabel}
        renderCustomizedButtonChild={() => (
          <View><Text style={{ color: value ? 'black' : 'grey', fontSize: 16, paddingLeft: 7 }}>{value || `Select ${label}`}</Text></View>
        )}
        buttonStyle={disabled ? styles.disabledDropdownBtnStyle : value ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
        buttonTextStyle={styles.dropdown1BtnTxtStyle}
        renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
        dropdownIconPosition="right"
        dropdownStyle={styles.dropdown1DropdownStyle}
        rowStyle={styles.dropdown1RowStyle}
        rowTextStyle={styles.dropdown1RowTxtStyle}
        renderCustomizedRowChild={item => <View><Text>{getLabel(item)}</Text></View>}
        disabled={disabled}
      />
    </View>
  );

  const renderPrescriptionRows = (disabled = false) =>
    presObj.map((prescs, index) => {
      const selectedMedicines = [...new Set(presObj.map(p => p.medicine_name).filter(Boolean))];
      const isAddMoreDisabled = medicines.length <= selectedMedicines.length || disabled;

      return (
        <View key={index} style={{ flexDirection: 'row', height: 62, marginTop: 5, marginBottom: 22, marginLeft: '3%' }}>
          <SelectDropdown
            data={medicines}
            defaultValue={medicines.find(m => m.id === prescs.id)}
            onSelect={selected => {
              if (selectedMedicines.includes(selected.medicine_name)) {
                ToastAndroid.show('Duplicate', 'This medicine is already selected.', ToastAndroid.SHORT);

                return;
              }
              handleMedicineChanges(index, 'medicine_name', selected);
            }}
            buttonTextAfterSelection={item => item.medicine_name}
            rowTextForSelection={item => item.medicine_name}
            renderCustomizedButtonChild={() => (
              <View>
                <Text style={{ color: prescs?.medicine_name ? 'black' : 'grey', paddingLeft: 7 }}>
                  {prescs?.medicine_name || 'Select Medicine'}
                </Text>
              </View>
            )}
            buttonStyle={prescs.medicine_name ? styles.dropdownMedicine1BtnStyle : styles.dropdownMedicine2BtnStyle}
            buttonTextStyle={styles.dropdown1BtnTxtStyle}
            renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
            dropdownIconPosition="right"
            dropdownStyle={{ width: '60%', padding: 10 }}
            rowStyle={styles.dropdown1RowStyle}
            rowTextStyle={styles.dropdown1RowTxtStyle}
            renderCustomizedRowChild={item => {
              const isDis = selectedMedicines.includes(item.medicine_name);
              return <View style={{ opacity: isDis ? 0.4 : 1, padding: 10 }}><Text style={{ color: isDis ? 'gray' : 'black' }}>{item.medicine_name}</Text></View>;
            }}
            disabled={disabled}
          />
          <TextInput
            mode="outlined" outlineColor="lightgreen" activeOutlineColor="green" label="Quantity"
            maxLength={3}
            onChangeText={text => handleQtyChanges(index, 'qty', text)}
            value={prescs.qty !== undefined ? prescs.qty.toString() : '1'}
            style={styles.handleQtyChanges}
            keyboardType="number-pad"
            disabled={disabled}
          />
          {index > 0 && !disabled && (
            <View style={styles.cancelMorePres}>
              <TouchableOpacity onPress={() => removeMorePrescrib(index)}>
                <FontAwesome name="times-circle" size={30} color="red" />
              </TouchableOpacity>
            </View>
          )}
          {!disabled && (
            <TouchableOpacity
              onPress={!isAddMoreDisabled ? addMorePrescrib : undefined}
              style={index < 1 ? [styles.addMorePres, { right: 50 }] : styles.addMorePres}
              disabled={isAddMoreDisabled}>
              <FontAwesome name="plus-circle" size={30} color="green" />
            </TouchableOpacity>
          )}
        </View>
      );
    });

  // ── Main Render ────────────────────────────────────────────────────────────

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
      <View style={{ paddingHorizontal: '3%' }}>
        {renderCaseTypeSelector()}

        {caseType !== '' && (
          <View style={{ marginBottom: '20%' }}>
            <FormikProvider value={formik}>

              {/* ── Page 1: User Details + Farm Details ── */}
              {(Editcase.isDealEdit || !nextPage) && (
                <View>
                  <Text style={{ marginTop: 10, fontSize: 17, fontWeight: '700' }}>
                    {caseType === 'Deal' ? 'User & Deal Details' : 'User Details'}
                  </Text>

                  {/* Mobile */}
                  <TextInput
                    mode="outlined"
                    outlineColor={/^[6-9][0-9]{9}$/.test(values.mobile_no) ? 'lightgreen' : 'red'}
                    activeOutlineColor="green" label={WHATSAPP_NUMBER} keyboardType="numeric"
                    disabled={Editcase.isDealEdit}
                    onChangeText={text => { handleChange('mobile_no')(text); if (text.length === 10) setAndCheckMobileNo(text); }}
                    value={values.mobile_no} maxLength={10} style={styles.addCasefields}
                  />
                  <TextInput mode="outlined" outlineColor={values.name ? 'lightgreen' : 'red'} activeOutlineColor="green"
                    label={NAME} onChangeText={handleChange('name')} value={values.name}
                    disabled={Editcase.isDealEdit} style={styles.addCasefields} />
                  <TextInput mode="outlined" outlineColor={/^[1-9][0-9]{5}$/.test(values.pincode) ? 'lightgreen' : 'red'}
                    activeOutlineColor="green" label={PINCODE} onChangeText={handleChange('pincode')}
                    disabled={Editcase.isDealEdit} value={values.pincode} keyboardType="number-pad" style={styles.addCasefields} />
                  <TextInput mode="outlined" outlineColor={values.location ? 'lightgreen' : 'red'}
                    activeOutlineColor="green" label={LOCATION} onChangeText={handleChange('location')}
                    value={values.location} disabled={Editcase.isDealEdit} style={styles.addCasefields} />

                  {/* State Dropdown */}
                  <View style={{ marginTop: 10, backgroundColor: 'white' }}>
                    {values.state ? (
                      <Text style={{ position: 'absolute', left: 15, top: -10, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>State</Text>
                    ) : null}
                    <SelectDropdown
                      data={states}
                      onSelect={item => { setFieldValue('state', item?.state_name); }}
                      defaultButtonText={STATE}
                      buttonTextAfterSelection={item => item.state_name}
                      rowTextForSelection={item => item.state_name}
                      buttonStyle={Editcase.isDealEdit ? styles.disabledDropdownBtnStyle : values.state ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
                      buttonTextStyle={styles.dropdown1BtnTxtStyle}
                      renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
                      dropdownIconPosition="right"
                      renderCustomizedButtonChild={() => (
                        <View><Text style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>{values.state || 'Select state'}</Text></View>
                      )}
                      dropdownStyle={styles.dropdown1DropdownStyle}
                      rowStyle={styles.dropdown1RowStyle} rowTextStyle={styles.dropdown1RowTxtStyle}
                      renderCustomizedRowChild={item => <View><Text>{item.state_name}</Text></View>}
                      disabled={Editcase.isDealEdit}
                    />
                  </View>

                  <TextInput mode="outlined" outlineColor={values.age ? 'lightgreen' : 'red'} activeOutlineColor="green"
                    label={AGE} keyboardType="numeric" disabled={Editcase.isDealEdit}
                    onChangeText={handleChange('age')} value={values.age} style={styles.addCasefields} />

                  {/* Gender */}
                  {renderDropdownField('Gender', GENDER, values.gender,
                    item => setFieldValue('gender', item),
                    item => item, Editcase.isDealEdit)}

                  {/* Dairy Industries */}
                  <View style={styles.dropdownView}>
                    {values.di_id ? (
                      <Text style={{ position: 'absolute', left: 15, top: -1, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>Dairy Industries</Text>
                    ) : null}
                    <SelectDropdown
                      data={dairyIndustries}
                      onSelect={item => { setFieldValue('di_id', item.id); setFieldValue('company_name', item.company_name); }}
                      defaultButtonText={DAIRY_INDUSTRY}
                      buttonTextAfterSelection={item => item.company_name}
                      rowTextForSelection={item => item.company_name}
                      buttonStyle={Editcase.isDealEdit ? styles.disabledDropdownBtnStyle : values.di_id ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
                      buttonTextStyle={styles.dropdown1BtnTxtStyle}
                      renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
                      dropdownIconPosition="right"
                      renderCustomizedButtonChild={() => (
                        <View><Text style={{ color: values.di_id ? 'black' : 'grey' }}>
                          {dairyIndustries.find((e: any) => e.id === values?.di_id)?.company_name || 'Select Dairy Industries'}
                        </Text></View>
                      )}
                      dropdownStyle={styles.dropdown1DropdownStyle}
                      rowStyle={styles.dropdown1RowStyle} rowTextStyle={styles.dropdown1RowTxtStyle}
                      renderCustomizedRowChild={item => <View><Text>{item.company_name}</Text></View>}
                      disabled={Editcase.isDealEdit}
                    />
                  </View>

                  <View style={{ borderBottomColor: 'grey', borderBottomWidth: 1, marginVertical: 10, padding: 10 }} />
                </View>
              )}

              {/* Farm Details (only for non-Deal, page 1) */}
              {caseType !== 'Deal' && !nextPage ? (
                <>
                  {farmLoading && values.mobile_no && (
                    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, justifyContent: 'center', alignItems: 'center', zIndex: 99 }}>
                      <ActivityIndicator size={50} color="green" />
                    </View>
                  )}
                  <Text style={{ marginTop: 10, fontSize: 17, fontWeight: '700', marginVertical: 10 }}>Farm Details</Text>

                  {[
                    { label: LAND_SIZE, field: 'land_size' },
                    { label: COW, field: 'cows' },
                    { label: COW_CALF, field: 'cow_calf' },
                    { label: COW_HEIFER, field: 'cow_heifer' },
                    { label: MILCHING_COWS, field: 'milching_cows' },
                    { label: DRY_COWS, field: 'dry_cows' },
                    { label: BUFFALO_CALF, field: 'baffalo_calf' },
                    { label: BUFFALO, field: 'buffalo' },
                    { label: GOATS, field: 'goats' },
                    { label: SHEEPS, field: 'sheeps' },
                    { label: POULTRY, field: 'poultry' },
                    { label: PETS, field: 'pets' },
                  ].map(({ label, field }) => (
                    <TextInput key={field} mode="outlined"
                      outlineColor={values[field] ? 'lightgreen' : 'red'} activeOutlineColor="green"
                      label={label} style={styles.addCasefields}
                      onChangeText={handleChange(field)} keyboardType="numeric" value={values[field]} />
                  ))}

                  <View style={{ marginTop: 20 }}>
                    <Button color="green" onPress={() => setNextPage(true)} title="Next" disabled={!NEXT_PAGE_ENABLED} />
                  </View>
                </>
              ) : (
                <>
                  {/* ── Page 2: Clinical Data ── */}
                  {caseType !== 'Deal' && (
                    <View style={{ marginTop: 20 }}>
                      <Text style={{ fontSize: 17, fontWeight: '700' }}>Clinical Data</Text>
                      <TouchableOpacity onPress={() => setNextPage(false)}>
                        <Text style={{ alignSelf: 'flex-end', textDecorationLine: 'underline', color: 'blue', position: 'relative', bottom: 30, right: 10 }}>
                          ← Back
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Cattle Type */}
                  <View style={styles.dropdownView}>
                    {values.cattle_type ? (
                      <Text style={{ position: 'absolute', left: 15, top: -1, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>Cattle Type</Text>
                    ) : null}
                    <SelectDropdown
                      data={cattleItems}
                      onSelect={item => { setFieldValue('cattle_type', item.category); setFieldValue('cattle_name', item.category); setPresObj([{ medicine_name: null, qty: '1', rate: 0, id: 0 }]); }}
                      defaultButtonText={CATTLE_TYPE}
                      buttonTextAfterSelection={item => item.category}
                      rowTextForSelection={item => item.category}
                      renderCustomizedButtonChild={() => (
                        <View><Text style={{ color: 'black', paddingLeft: 7 }}>{values.cattle_name || CATTLE_TYPE}</Text></View>
                      )}
                      buttonStyle={Editcase.isDealEdit ? styles.disabledDropdownBtnStyle : values.cattle_name ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
                      buttonTextStyle={styles.dropdown1BtnTxtStyle}
                      renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
                      dropdownIconPosition="right"
                      dropdownStyle={styles.dropdown1DropdownStyle}
                      rowStyle={styles.dropdown1RowStyle} rowTextStyle={styles.dropdown1RowTxtStyle}
                      renderCustomizedRowChild={item => <View><Text>{item.category}</Text></View>}
                      disabled={!!Editcase.isDealEdit}
                    />
                  </View>

                  {/* General Enquiry Source */}
                  {caseType === GENERAL_ENQUIRY && (
                    <View style={styles.dropdownView}>
                      {values.source ? (
                        <Text style={{ position: 'absolute', left: 15, top: -1, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>Source</Text>
                      ) : null}
                      <SelectDropdown
                        data={sources}
                        onSelect={item => setFieldValue('source', item)}
                        defaultButtonText={SOURCE}
                        defaultValue={role === 'fso' || role === 'sm' ? 'cluster' : values.source}
                        buttonTextAfterSelection={item => item}
                        rowTextForSelection={item => item}
                        renderCustomizedButtonChild={() => (
                          <View><Text style={{ color: 'black', paddingLeft: 7 }}>{values.source || SOURCE}</Text></View>
                        )}
                        buttonStyle={role === 'fso' || role === 'sm' ? styles.disabledDropdownBtnStyle : values.source ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
                        buttonTextStyle={styles.dropdown1BtnTxtStyle}
                        renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
                        dropdownIconPosition="right"
                        dropdownStyle={styles.dropdown1DropdownStyle}
                        rowStyle={styles.dropdown1RowStyle} rowTextStyle={styles.dropdown1RowTxtStyle}
                        renderCustomizedRowChild={item => <View><Text>{item}</Text></View>}
                        disabled={role === 'fso' || role === 'sm'}
                      />
                    </View>
                  )}

                  {/* Clinical Fields (non-Deal, non-General Enquiry) */}
                  {caseType !== DEAL && caseType !== GENERAL_ENQUIRY && (
                    <>
                      {/* Breed */}
                      {renderDropdownField('Breed Types', getBreedTypes(), values.breed,
                        item => setFieldValue('breed', item.label),
                        item => item.label, !!Editcase.isDealEdit)}

                      {/* Age of Cattle */}
                      <View style={{ marginTop: 12 }}>
                        <Text style={{ fontSize: 14, fontWeight: '600', color: 'gray', backgroundColor: 'white', alignSelf: 'flex-start', paddingHorizontal: 6, position: 'absolute', top: -10, left: 20, zIndex: 1 }}>
                          Age of Cattle
                        </Text>
                        <View style={{ borderWidth: 1, borderColor: 'lightgreen', borderRadius: 8, padding: 10 }}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <TextInput mode="outlined" outlineColor={values.years ? 'lightgreen' : 'red'} activeOutlineColor="green"
                              label={YEARS} onChangeText={handleChange('years')} value={values.years}
                              style={[styles.addNumberFields, { flex: 1, marginRight: 8 }]} keyboardType="number-pad"
                              disabled={!!Editcase.isDealEdit} maxLength={2} />
                            <TextInput mode="outlined" outlineColor={values.months ? 'lightgreen' : 'red'} activeOutlineColor="green"
                              label={MONTHS} onChangeText={handleChange('months')} value={values.months}
                              style={[styles.addNumberFields, { flex: 1 }]} keyboardType="number-pad"
                              disabled={!!Editcase.isDealEdit} maxLength={2} />
                          </View>
                        </View>
                      </View>

                      {/* Sex */}
                      {renderDropdownField(SEX_LABEL, SEX, values.sex,
                        item => setFieldValue('sex', item.label),
                        item => item.label, !!Editcase.isDealEdit)}

                      {/* Female-only fields */}
                      {values.sex?.toLowerCase() === 'female' && (
                        <>
                          {renderDropdownField(NUMBER_OF_CALVING_LABEL, NUM_CALVINGS, values.num_calvings,
                            item => setFieldValue('num_calvings', item.label),
                            item => item.label, !!Editcase.isDealEdit)}
                          {renderDropdownField(CALVING_HISTORY_LABEL, PREGNANCY_STATUS, values.calving_history,
                            item => setFieldValue('calving_history', item.label),
                            item => item.label, !!Editcase.isDealEdit)}
                        </>
                      )}

                      <View style={{ borderBottomColor: 'grey', borderBottomWidth: 1, marginVertical: 10, padding: 10 }} />
                      <Text style={{ padding: 10, fontSize: 17, fontWeight: '700' }}>History of the affected animal</Text>

                      {/* Animal Signs */}
                      {renderDropdownField(FEED_INTAKE_LABEL, FEED_INTAKE, values.feed_intake, item => setFieldValue('feed_intake', item.label), item => item.label, !!Editcase.isDealEdit)}
                      {renderDropdownField(WATER_INTAKE_LABEL, WATER_INTAKE, values.water_intake, item => setFieldValue('water_intake', item.label), item => item.label, !!Editcase.isDealEdit)}
                      {renderDropdownField(DUNG_LABEL, DUNG, values.dung, item => setFieldValue('dung', item.label), item => item.label, !!Editcase.isDealEdit)}
                      {renderDropdownField(URINE_LABEL, URINE, values.urine, item => setFieldValue('urine', item.label), item => item.label, !!Editcase.isDealEdit)}
                      {renderDropdownField(POSTURE_LABEL, POSTURE, values.posture, item => setFieldValue('posture', item.label), item => item.label, !!Editcase.isDealEdit)}

                      {/* Duration of illness */}
                      <View style={{ marginTop: 12 }}>
                        <Text style={{ fontSize: 14, fontWeight: '600', color: 'gray', backgroundColor: 'white', alignSelf: 'flex-start', paddingHorizontal: 6, position: 'absolute', top: -10, left: 20, zIndex: 1 }}>
                          Duration of illness
                        </Text>
                        <View style={{ borderWidth: 1, borderColor: 'lightgreen', borderRadius: 8, padding: 10 }}>
                          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                            <TextInput mode="outlined" outlineColor={values.weeks ? 'lightgreen' : 'red'} activeOutlineColor="green"
                              label={WEEKS} value={values.weeks} onChangeText={handleChange('weeks')}
                              style={[styles.addNumberFields, { flex: 1, marginRight: 8 }]} keyboardType="number-pad"
                              disabled={Editcase.status === 'Closed'} maxLength={2} />
                            <TextInput mode="outlined" outlineColor={values.days ? 'lightgreen' : 'red'} activeOutlineColor="green"
                              label={DAYS} value={values.days} onChangeText={handleChange('days')}
                              style={[styles.addNumberFields, { flex: 1 }]} keyboardType="number-pad"
                              disabled={Editcase.status === 'Closed'} maxLength={2} />
                          </View>
                        </View>
                      </View>

                      {/* Medical Shop Toggle */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 5, marginTop: 15, borderWidth: 1, borderRadius: 5, borderColor: 'lightgreen', paddingHorizontal: 10, paddingVertical: 5, justifyContent: 'space-between', minHeight: 60 }}>
                        <Text style={{ flex: 1, fontSize: 16, marginRight: 10 }}>Any treatment done with the help of medical shop?</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                          <Switch trackColor={{ false: '#ccc', true: 'lightgreen' }} thumbColor={isMedicalShopAssisted ? 'green' : '#f4f3f4'}
                            value={isMedicalShopAssisted} onValueChange={v => { setIsMedicalShopAssisted(v); if (!v) setFieldValue('medical_shop_treatment', v); }} />
                          <Text style={{ marginLeft: 8, fontSize: 16 }}>{isMedicalShopAssisted ? 'Yes' : 'No'}</Text>
                        </View>
                      </View>
                    </>
                  )}

                  {/* ── Deal Prescription Section ── */}
                  {caseType === 'Deal' && (
                    <>
                      <View style={{ marginTop: '4%', paddingTop: '5%', borderWidth: 2, borderColor: 'green', borderRadius: 5 }}>
                        {renderPrescriptionRows(Editcase.isDealEdit)}
                      </View>

                      {/* Discount */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                        <Text style={{ fontSize: 16 }}>Discount</Text>
                        {DISCOUNT_OPTIONS.map(opt => (
                          <React.Fragment key={opt}>
                            <RadioButton value={opt} status={radioValue === opt ? 'checked' : 'unchecked'} onPress={() => handleRadioChange(opt)} color="green" disabled={Editcase.isDealEdit} />
                            <Text>{opt}%</Text>
                          </React.Fragment>
                        ))}
                      </View>

                      <TextInput mode="outlined" label="Deal Value (₹)"
                        value={total ? total.toString() : values.value?.toString() || ''}
                        editable={false} keyboardType="number-pad"
                        outlineColor={values.value ? 'lightgreen' : 'red'}
                        disabled={Editcase.isDealEdit} style={{ marginTop: 9, width: '63%' }} />
                      <View style={{ marginTop: -42, width: '27%', marginLeft: '70%' }}>
                        <Button color="green" title="Calculate" onPress={() => recalculate(radioValue)} disabled={Editcase.isDealEdit} />
                      </View>

                      {Editcase.isDealEdit && (
                        <View style={{ marginTop: 20 }}>
                          {Editcase?.prescription_obj?.order_id > 0 ? (
                            <Text style={{ color: 'gray' }}>Order Id: {Editcase?.prescription_obj?.order_id}</Text>
                          ) : Editcase?.conversation_id > 0 ? (
                            <Text style={{ color: 'gray' }}>Case No: {Editcase?.conversation_id}</Text>
                          ) : null}
                        </View>
                      )}

                      {/* Deal Status */}
                      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 10 }}>
                        <Text style={{ fontWeight: '300', margin: 5 }}>Deal Status:</Text>
                        {radioButtonsLocal.map(btn => (
                          <View key={btn.id} style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <RadioButton value={btn.value} status={dealStatus === btn.value ? 'checked' : 'unchecked'}
                              onPress={() => onPressRadioButton(btn.id, btn.value)} color="green" disabled={Editcase.status === 'Closed'} />
                            <Text style={{ fontWeight: btn.value === dealStatus ? 'bold' : 'normal', color: dealStatus === 'Closed' ? 'gray' : 'black' }}>{btn.label}</Text>
                          </View>
                        ))}
                      </View>
                    </>
                  )}

                  {/* ── Non-Deal Case Details ── */}
                  {caseType !== 'Deal' && caseType !== 'General Enquiry' && (
                    <>
                      {/* Doctor Treatment Toggle */}
                      {(['SM', 'FSO'].includes(props.Addcase?.webAdminRole) ||
                        caseType === 'Direct Treatment' || caseType === 'Consultation') && (
                          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 5, borderWidth: 1, height: 46, marginTop: 15, borderRadius: 5, borderColor: 'lightgreen' }}>
                            <Text style={{ fontSize: 16, marginRight: 10, marginLeft: 10 }}>Already treated by doctor?</Text>
                            <Switch color="green" value={isDoctorTreatment} onValueChange={v => { setIsDoctorTreatment(v); if (!v) setFieldValue('doctor_treatment', v); }} />
                            <Text>{isDoctorTreatment ? 'Yes' : 'No'}</Text>
                          </View>
                        )}

                      <View style={{ borderBottomColor: 'grey', borderBottomWidth: 1, marginVertical: 10, padding: 10 }} />
                      <Text style={{ marginTop: 10, fontSize: 17, fontWeight: '700', marginVertical: 10 }}>Case Details</Text>

                      {/* Source for Direct/Consultation */}
                      {['Direct Treatment', 'Consultation'].includes(caseType) && (
                        <View style={styles.dropdownView}>
                          {values.source ? (
                            <Text style={{ position: 'absolute', left: 15, top: -1, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>Source</Text>
                          ) : null}
                          <SelectDropdown
                            data={sources} onSelect={item => setFieldValue('source', item)}
                            defaultButtonText="Select source" buttonTextAfterSelection={item => item} rowTextForSelection={item => item}
                            renderCustomizedButtonChild={() => <View><Text style={{ color: 'black', paddingLeft: 7 }}>{values.source || 'Select Source'}</Text></View>}
                            buttonStyle={values.source ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
                            buttonTextStyle={styles.dropdown1BtnTxtStyle}
                            renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
                            dropdownIconPosition="right" dropdownStyle={styles.dropdown1DropdownStyle}
                            rowStyle={styles.dropdown1RowStyle} rowTextStyle={styles.dropdown1RowTxtStyle}
                            renderCustomizedRowChild={item => <View><Text>{item}</Text></View>}
                          />
                        </View>
                      )}

                      {/* Doctor selector (Cro/CRM) */}
                      {['Cro', 'CRM'].includes(props.Addcase?.webAdminRole) && (
                        <View style={styles.dropdownView}>
                          {values.doctor ? (
                            <Text style={{ position: 'absolute', left: 15, top: -1, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>Doctor Name</Text>
                          ) : null}
                          <SelectDropdown
                            data={doctors} onSelect={item => { setFieldValue('doctor', item.name); setFieldValue('vet_id', item.id); }}
                            defaultButtonText="Select doctor" buttonTextAfterSelection={item => item.name} rowTextForSelection={item => item.name}
                            buttonStyle={values.doctor ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
                            buttonTextStyle={styles.dropdown1BtnTxtStyle}
                            renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
                            dropdownIconPosition="right"
                            renderCustomizedButtonChild={() => <View><Text style={{ color: 'black', paddingLeft: 7 }}>{values.doctor || 'Select doctor'}</Text></View>}
                            dropdownStyle={styles.dropdown1DropdownStyle} rowStyle={styles.dropdown1RowStyle} rowTextStyle={styles.dropdown1RowTxtStyle}
                            renderCustomizedRowChild={item => <View><Text>{item.name}</Text></View>}
                          />
                        </View>
                      )}

                      {/* Dairy Farm Visit: Doctor consultation toggle */}
                      {caseType === DAIRY_FARM_VISIT && (
                        <>
                          <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 5, borderWidth: 1, height: 46, marginTop: 15, borderRadius: 5, borderColor: 'lightgreen' }}>
                            <Text style={{ fontSize: 16, marginRight: 10, marginLeft: 5 }}>Consultation done with yourfarm doctor?</Text>
                            <Switch color="green" value={isDoctorConsulted}
                              onValueChange={v => { setIsDoctorConsulted(v); if (!v) formik.setFieldValue('doctor', v); }} />
                            <Text>{isDoctorConsulted ? 'Yes' : 'No'}</Text>
                          </View>
                          {isDoctorConsulted && (
                            <View style={styles.dropdownView}>
                              {values.doctor ? (
                                <Text style={{ position: 'absolute', left: 15, top: -1, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>Doctor Name</Text>
                              ) : null}
                              <SelectDropdown
                                data={doctors} onSelect={item => { setFieldValue('doctor', item.name); setFieldValue('vet_id', item.id); }}
                                defaultButtonText="Select doctor" buttonTextAfterSelection={item => item.name} rowTextForSelection={item => item.name}
                                buttonStyle={values.doctor ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
                                buttonTextStyle={styles.dropdown1BtnTxtStyle}
                                renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
                                dropdownIconPosition="right"
                                renderCustomizedButtonChild={() => <View><Text style={{ color: 'black', paddingLeft: 7 }}>{values.doctor || 'Select doctor'}</Text></View>}
                                dropdownStyle={styles.dropdown1DropdownStyle} rowStyle={styles.dropdown1RowStyle} rowTextStyle={styles.dropdown1RowTxtStyle}
                                renderCustomizedRowChild={item => <View><Text>{item.name}</Text></View>}
                              />
                            </View>
                          )}
                        </>
                      )}

                      <TextInput mode="outlined" outlineColor={values.ConsultationTime ? 'lightgreen' : 'red'} activeOutlineColor="green"
                        label="Consultation Time (Minutes)" onChangeText={handleChange('ConsultationTime')}
                        value={values.ConsultationTime} keyboardType="number-pad" style={styles.addCasefields} />

                      {/* Prescription Type */}
                      <View style={styles.dropdownView}>
                        {values.prescriptions ? (
                          <Text style={{ position: 'absolute', left: 15, top: -1, fontSize: 14, color: 'gray', backgroundColor: 'white', paddingHorizontal: 4, zIndex: 1 }}>Prescriptions</Text>
                        ) : null}
                        <SelectDropdown
                          data={PRESCRIPTION_TYPES} onSelect={item => setFieldValue('prescriptions', item.value)}
                          defaultButtonText="Prescription Type" buttonTextAfterSelection={item => item.name}
                          defaultValue={PRESCRIPTION_TYPES.find(p => p.value === values.prescriptions)}
                          rowTextForSelection={item => item.name}
                          buttonStyle={values.prescriptions ? styles.dropdown1BtnStyle : styles.dropdown2BtnStyle}
                          buttonTextStyle={styles.dropdown1BtnTxtStyle}
                          renderDropdownIcon={isOpened => <FontAwesome name={isOpened ? 'chevron-up' : 'chevron-down'} color="#444" size={18} />}
                          dropdownIconPosition="right"
                          renderCustomizedButtonChild={selected => <View><Text style={{ color: 'black', paddingLeft: 7 }}>{selected?.name || 'Prescription Type'}</Text></View>}
                          dropdownStyle={styles.dropdown1DropdownStyle} rowStyle={styles.dropdown1RowStyle} rowTextStyle={styles.dropdown1RowTxtStyle}
                          renderCustomizedRowChild={item => <View><Text>{item.name}</Text></View>}
                        />
                      </View>

                      {values.prescriptions === 'EVM' && (
                        <View style={styles.prescripGrp}>
                          {renderPrescriptionRows(Editcase.isDealEdit)}
                        </View>
                      )}

                      {/* Deal Toggle (Dairy Farm Visit + EVM) */}
                      {caseType === 'Dairy Farm Visit' && values.prescriptions === 'EVM' && (
                        <View style={{ flexDirection: 'row', alignItems: 'center', marginVertical: 5, marginTop: 15, borderWidth: 1, borderRadius: 5, borderColor: 'lightgreen', paddingHorizontal: 10, paddingVertical: 5, justifyContent: 'space-between', minHeight: 60 }}>
                          <Text style={{ flex: 1, fontSize: 16, marginRight: 10 }}>Do You Create The Deal?</Text>
                          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Switch trackColor={{ false: '#ccc', true: 'lightgreen' }} thumbColor={isDealToggle ? 'green' : '#f4f3f4'}
                              value={isDealToggle} onValueChange={v => { setIsDealToggle(v); setShowDealForm(v); }} />
                            <Text style={{ marginLeft: 8, fontSize: 16 }}>{isDealToggle ? 'Yes' : 'No'}</Text>
                          </View>
                        </View>
                      )}

                      {/* Milk Litres + Treatment Cost */}
                      {CLINICAL_CASE_TYPES.includes(caseType) && (
                        <>
                          <TextInput mode="outlined"
                            outlineColor={values.milk_litres && quantity && Number(values.milk_litres) <= quantity?.milk_litres_max ? 'lightgreen' : 'red'}
                            activeOutlineColor="green" label={DISEASED_ANIMAL_MILK_PRODUCTION}
                            onChangeText={text => {
                              if (quantity && Number(text) <= quantity?.milk_litres_max) { handleChange('milk_litres')(text); setMilkExceedLimit(false); }
                              else setMilkExceedLimit(true);
                            }}
                            value={values.milk_litres} keyboardType="number-pad" style={styles.addCasefields} />
                          {milkExceedLimit && quantity && <Text style={{ color: 'red', fontSize: 12, marginTop: 4, marginLeft: 8 }}>Maximum milk production allowed is {quantity?.milk_litres_max} Litres only</Text>}

                          <TextInput mode="outlined"
                            outlineColor={values.alt_treat_cost && Number(values.alt_treat_cost) <= quantity?.alt_treat_cost_max ? 'lightgreen' : 'red'}
                            activeOutlineColor="green" label={REGULAR_TREATMENT_COST}
                            onChangeText={text => {
                              if (Number(text) <= quantity?.alt_treat_cost_max) { handleChange('alt_treat_cost')(text); setCostExceedLimit(false); }
                              else setCostExceedLimit(true);
                            }}
                            value={values.alt_treat_cost} keyboardType="number-pad" style={styles.addCasefields} />
                          {costExceedLimit && <Text style={{ color: 'red', fontSize: 12, marginTop: 4, marginLeft: 8 }}>Maximum cost allowed is {quantity?.alt_treat_cost_max} only</Text>}
                        </>
                      )}
                    </>
                  )}

                  {/* Message */}
                  {/* <TextInput multiline mode="outlined" outlineColor={values.message ? 'lightgreen' : 'red'}
                    activeOutlineColor="green" label="Problem / Message" value={values.message}
                    onChangeText={handleChange('message')} style={[styles.addCasefields, { height: 80 }]}
                    disabled={Editcase.status === 'Closed'} /> */}

                  {/* Comments */}
                  <TextInput multiline mode="outlined" outlineColor={values.addcomment ? 'lightgreen' : 'red'}
                    activeOutlineColor="green" label={ADD_COMMENTS} value={values.addcomment}
                    onChangeText={handleChange('addcomment')} style={[styles.addCasefields, { height: 100 }]}
                    disabled={Editcase.status === 'Closed'} />

                  {Editcase.isDealEdit && (
                    <View style={{ fontWeight: '900', margin: 5 }}>
                      <Text style={{ color: 'gray' }}>FSO comments</Text>
                      <ScrollView nestedScrollEnabled style={{ height: 250, marginTop: 7, borderColor: '#bfbfbf', borderWidth: 1.5 }}>
                        <Text style={{ color: 'gray', paddingLeft: 10 }}>{values.addcomment}</Text>
                      </ScrollView>
                    </View>
                  )}

                  {/* Photos (Dairy Farm Visit) */}
                  {caseType === 'Dairy Farm Visit' && (
                    <>
                      <Text style={{ fontSize: 17, marginLeft: 10, fontWeight: '600', marginTop: 12, color: '#000' }}>
                        Photos of the treated animal
                      </Text>
                      <View style={styles.container}>
                        {['before', 'after'].map(stage => {
                          const isBefore = stage === 'before';
                          const photo = photos.find((p: any) => p.stage === stage);
                          return (
                            <View key={stage} style={styles.card}>
                              <TouchableOpacity
                                style={[styles.uploadButton, isBefore ? styles.activeButton : styles.disabledButton]}
                                disabled={!isBefore}
                                onPress={() => isBefore && handleUploadPhoto(stage)}>
                                <Text style={styles.photos}>{stage.charAt(0).toUpperCase() + stage.slice(1)}</Text>
                              </TouchableOpacity>
                              <View style={styles.imageWrapper}>
                                <TouchableOpacity disabled={!isBefore} onPress={() => isBefore && handleUploadPhoto(stage)}>
                                  {photo ? (
                                    <>
                                      <Image source={{ uri: photo.url }} style={styles.image} resizeMode="contain" />
                                      {isBefore && <View style={styles.overlayIcon}><Icon name="edit" size={24} color="#fff" /></View>}
                                    </>
                                  ) : (
                                    <View style={{ width: 80, height: 80, borderRadius: 10, borderWidth: 1, borderColor: 'gray', backgroundColor: '#f0f0f0', justifyContent: 'center', alignItems: 'center', padding: 5 }}>
                                      {isBefore && <Text style={{ fontSize: 13, textAlign: 'center', fontWeight: '600', color: '#1565c0', fontStyle: 'italic' }}>Select Image</Text>}
                                    </View>
                                  )}
                                </TouchableOpacity>
                              </View>
                            </View>
                          );
                        })}
                      </View>
                    </>
                  )}

                  {/* Submit */}
                  <View style={{ alignItems: 'center', marginTop: 30 }}>
                    <View style={{ width: 180, marginTop: 10 }}>
                      {isLoading ? (
                        <ActivityIndicator size={50} color="green" />
                      ) : caseType !== 'Deal' ? (

                        <TouchableOpacity
                          style={{
                            backgroundColor: 'green',
                            paddingVertical: 10,
                            paddingHorizontal: 10,
                            borderRadius: 10,
                            alignItems: 'center',
                          }}
                          disabled={isLoading || !isFormFilled() || Editcase.status === 'Closed'}

                          onPress={() => {
                            if (!isSubmittingRef.current) handleSubmit();
                          }}>
                          <Text style={{ color: 'white', fontSize: 20 }}>
                            Submit
                          </Text>

                        </TouchableOpacity>
                      ) : (
                        <Button
                          color="green"
                          disabled={isLoading || Editcase.status === 'Closed'}
                          title={Editcase.isDealEdit ? 'Save' : 'Submit'}
                        />
                      )}
                    </View>
                  </View>
                </>
              )}
            </FormikProvider>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

export default Addcase;