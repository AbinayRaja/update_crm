import React, { useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ToastAndroid,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
  PermissionsAndroid,
  Image,
} from 'react-native';
import { Switch, TextInput } from 'react-native-paper';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import { http, http1 } from '../../../../lib/http';
import { Navigation } from 'react-native-navigation';
import { ComponentIds } from '../../../../constants';
import Color from '../../../../styles/colors';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import uploadImageOnS3 from '../../../../lib/s3-bucket';
import ImageResizer from 'react-native-image-resizer';
import ImageViewing from 'react-native-image-viewing';

import {
  BREED_TYPES,
  DUNG,
  FEED_INTAKE,
  NUM_CALVINGS,
  POSTURE,
  PREGNANCY_STATUS,
  SEX,
  STATUS_CASE,
  URINE,
  WATER_INTAKE,
} from '../../../../constants/constant';

import DateTimePickerModal from 'react-native-modal-datetime-picker';
import moment from 'moment';
import { color } from '@rneui/base';

interface UserDetails {
  id?: number;
  mobile_no?: string;
  assigned_to?: string | null;
  pincode?: string;
  user_id?: number;
  cattle_type?: string;
  message_type?: string;
  name?: string;
  location?: string;
  di_id: number | null;
  company_name: string;
  age?: number;
  gender?: string;
}

interface FarmValues {
  land_size: string;
  cows: string;
  cow_calf: string;
  cow_heifer: string;
  milching_cows: string;
  dry_cows: string;
  baffalo_calf: string;
  buffalo: string;
  goats: string;
  sheeps: string;
  poultry: string;
  pets: string;
  farm_id: number;
}

interface CattleType {
  name: string;
  cattle_type: string;
  language?: Array<{ language_code: string; medicine_name: string }>;
  id?: number;
  price?: Array<{ amount: number }>;
}

interface Conversation {
  id?: number;
  cattle_type?: string;
  source?: string;
  vet_id?: number;
  prescription_obj?: {
    consultation_min?: number;
    prescription_type?: string;
    order_id?: string;
    medicines?: Array<{
      medicine_name?: string;
      qty?: number;
      rate?: number;
      id?: number;
    }>;
  };
  cro_comments?: string;
  prescriptions: string;
  message_type?: string;
  mobile_no?: string;
  name?: string;
  pincode?: string;
  location?: string;
  cattle_detail?: {
    alt_treat_cost?: number;
    milk_litres?: number;
    img_before_url?: string;
    img_during_url?: string;
    img_after_url?: string;
  };
}

interface Doctor {
  id: number;
  name: string;
}

interface Prescription {
  value: string;
  name: string;
}

interface Photo {
  stage: string;
  file?: { uri: string; type: string; fileName: string };
  imageUrl?: string;
}

interface EditPageProps {
  componentId: string;
  EditPage: {
    webAdminRole?: string;
    userDetails?: UserDetails;
    isDeal?: boolean;
  };
}

const validationSchema = Yup.object().shape({
  source: Yup.string().when('$caseType', {
    is: 'General Enquiry',
    then: Yup.string().required('Source is required'),
  }),
  ConsultationTime: Yup.number()
    .min(0, 'Consultation time must be non-negative')
    .when('$caseType', {
      is: (val: string) => val !== 'General Enquiry',
      then: Yup.number().required('Consultation time is required'),
    }),
  prescriptions: Yup.string().when('$caseType', {
    is: (val: string) => val !== 'General Enquiry',
    then: Yup.string().required('Prescription type is required'),
  }),
  doctor: Yup.string().when('$caseType', {
    is: (val: string) => val !== 'General Enquiry',
    then: Yup.string().required('Doctor is required'),
  }),
  name: Yup.string().required('Name is required'),
  pincode: Yup.string()
    .matches(/^[0-9]{6}$/, 'Pincode must be 6 digits')
    .required('Pincode is required'),
  location: Yup.string().required('Location is required'),
  cro_comments: Yup.string().optional(),
  age: Yup.number()
    .required('Age is required')
    .min(0, 'Age must be non-negative'),
  gender: Yup.string().required('Gender is required'),
});

const EditPage: React.FC<EditPageProps> = ({ componentId, EditPage }) => {
  const { userDetails, webAdminRole } = EditPage;

  const [isLoading, setIsLoading] = useState({
    data: false,
    submit: false,
  });
  const [userId, setUserId] = useState(userDetails?.user_id || 0);
  const [caseType, setCaseType] = useState('');
  const [date, setDate] = useState(new Date());

  const [editfarm, setEditfarm] = useState(false);
  const [sources, setSources] = useState<string[]>([]);
  const [cattleTypes, setCattleTypes] = useState<CattleType[]>([]);
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [companies, setCompanies] = useState([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [farmData, setFarmData] = useState<FarmValues | null>(null);
  const [dairyName, setDairyName] = useState<number | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([
    { stage: 'before', imageUrl: null },
    // { stage: 'during', imageUrl: null },
    { stage: 'after', imageUrl: null },
  ]);

  const [showDoctor, setShowDoctor] = useState(false);
  const [editUserDetails, setEditUserDetails] = useState(false);
  const [clinicalData, setClinicalData] = useState(false);
  const [generalData, setGeneralData] = useState(true);
  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerImage, setViewerImage] = useState(null);
  const [selectedState, setSelectedState] = useState({
    id: 0,
    state_code: 'Al',
    state_name: 'All',
  });
  const [states, setStates] = useState([{}]);

  const [prescriptions] = useState<Prescription[]>([
    { name: 'Yourfarm medicines (EVM)', value: 'EVM' },
    { name: 'Home Remedy', value: 'Home Remedy' },
    // {name: 'Allopathy', value: 'Allopathy'},
  ]);
  const [solutions, setSolutions] = useState([]);
  const RECOVERY_DATE = 'Completely Recovered from the illness';
  const [presObj, setPresObj] = useState([
    {
      medicine_name: '',
      rate: 0,
      id: 0,
      qty: '1',
    },
  ]);
  const [cattleTypeItems, setCattleTypeItems] = useState<
    Array<{ category: string }>
  >([]);

  const setLoading = (key: keyof typeof isLoading, value: boolean) => {
    setIsLoading(prev => ({ ...prev, [key]: value }));
  };
  const [editHistoryOfAnimal, setEditHistoryOfAnimal] = useState(false);
  const formik = useFormik({
    initialValues: {
      land_size: '',
      cows: '',
      cow_calf: '',
      cow_heifer: '',
      milching_cows: '',
      dry_cows: '',
      baffalo_calf: '',
      buffalo: '',
      goats: '',
      sheeps: '',
      poultry: '',
      pets: '',
      farm_id: 0,
      user_id: userId,
      source: '',
      cattle_name: 'Cattle',
      cattle_type: 'Cattle',
      message: '',
      cro_comments: '',
      mobile_no: userDetails?.mobile_no?.replace('+91', '') || '',
      name: '',
      pincode: '',
      location: '',
      state: '',
      doctor: '',
      vet_id: null,
      ConsultationTime: '',
      prescriptions: '',
      order_id: '',
      di_id: null,
      company_name: '',
      alt_treat_cost: 0,
      milk_litres: 0,
      img_before_url: '',
      // img_during_url: '',
      img_after_url: '',
      age: 0,
      gender: '',
      madicines: [],
      case_status: '',
      recovered_at: '',
      posture: '',
      urine: '',
      dung: '',
      water_intake: '',
      feed_intake: '',
      sex: '',
      calving_history: '',
      num_calvings: '',
      breed: '',
      months: '',
      years: '',
      weeks: '',
      days: '',
      case_name: '',
      case_no: null,
      medical_shop_treatment: '',
      doctor_treatment: '',
      diagnosis: '',
    },

    // validationSchema,
    context: { caseType },
    enableReinitialize: true,
    onSubmit: async values => {
      setLoading('submit', true);
      try {
        if (!userDetails?.id || !userId) {
          throw new Error('User details or user ID is missing');
        }

        let updated = false;

        const userFields = [
          'name',
          'pincode',
          'location',
          'di_id',
          'age',
          'gender',
          'state',
        ];
        const isUserDirty = userFields.some(field => formik.touched[field]);
        if (isUserDirty) {
          const userParams = await updateUser(values);
          if (userParams) {
            updated = true;
            ToastAndroid.show(
              'User details updated successfully',
              ToastAndroid.SHORT,
            );
          }
        }

        const isGeneralEnquiry =
          conversation?.message_type === 'General Enquiry';
        const conversationFields = [
          'source',
          'vet_id',
          'ConsultationTime',
          'prescriptions',
          'order_id',
          'alt_treat_cost',
          'milk_litres',
        ];
        const isConversationDirty =
          conversationFields.some(field => formik.touched[field]) ||
          presObj.some(pres => pres.medicine_name?.trim());

        if (isConversationDirty) {
          const convParams = await updateConversation(values, isGeneralEnquiry);
          if (convParams) {
            updated = true;
            ToastAndroid.show(
              'Conversation updated successfully',
              ToastAndroid.SHORT,
            );
          }
        }

        const farmFields = [
          'land_size',
          'cows',
          'cow_calf',
          'cow_heifer',
          'milching_cows',
          'dry_cows',
          'baffalo_calf',
          'buffalo',
          'goats',
          'sheeps',
          'poultry',
          'pets',
        ];
        const isFarmDirty =
          editfarm && farmFields.some(field => formik.touched[field]);
        if (isFarmDirty && values.farm_id) {
          const farmParams = await updateFarm(values);
          if (farmParams) {
            updated = true;
            ToastAndroid.show(
              'Farm details updated successfully',
              ToastAndroid.SHORT,
            );
          }
        }

        if (updated) {
          ToastAndroid.show('Case updated successfully', ToastAndroid.SHORT);
          Navigation.popTo(ComponentIds.Conversation);
        } else {
          ToastAndroid.show('No changes to update', ToastAndroid.SHORT);
        }
      } catch (error: any) {
        console.error('Submit Error:', error.response?.data || error.message);
        ToastAndroid.show(
          error.response?.data?.message ||
          error.message ||
          'Failed to update case',
          ToastAndroid.LONG,
        );
      } finally {
        setLoading('submit', false);
      }
    },
  });

  const updateUser = async (values: any) => {
    const params: any = {};
    if (formik.touched.name) {
      params.name = values.name?.trim();
    }
    if (formik.touched.pincode) {
      params.pincode = values.pincode?.trim();
    }
    if (formik.touched.location) {
      params.location = values.location?.trim();
    }
    if (formik.touched.di_id || dairyName !== null) {
      params.di_id = dairyName;
    }
    if (formik.touched.age) {
      params.age = values.age;
    }
    if (formik.touched.gender) {
      params.gender = values.gender?.trim();
    }

    if (Object.keys(params).length === 0) {
      return false;
    }

    if (!params.name) {
      throw new Error('Name is required');
    }
    if (!params.pincode || !/^[0-9]{6}$/.test(params.pincode)) {
      throw new Error('Valid 6-digit pincode is required');
    }
    if (!params.location) {
      throw new Error('Location is required');
    }
    // if (!params.state) throw new Error('state is required');

    if (!params.age) {
      throw new Error('Age is required');
    }
    if (!params.gender) {
      throw new Error('Gender is required');
    }

    try {
      await http.put(`/v1/users/${userId}`, params);
      return true;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Failed to update user details',
      );
    }
  };

  const updateConversation = async (values: any, isGeneralEnquiry: boolean) => {
    const params: any = {};
    const prescriptions = presObj.filter(pres => pres.medicine_name?.trim());

    if (isGeneralEnquiry) {
      if (formik.touched.source) {
        params.source = values.source || null;
      }
    } else {
      await uploadImagesToServer();

      if (formik.touched.source) {
        params.source = values.source || null;
      }
      if (formik.touched.case_status) {
        params.case_status = values.case_status || null;
      }
      if (formik.touched.recovered_at && values.recovered_at) {
        params.recovered_at = values.recovered_at;
      }

      if (formik.touched.vet_id && values.vet_id) {
        params.vet_id = values.vet_id;
      }
      if (formik.touched.cattle_type && values.cattle_type) {
        params.cattle_type = values.cattle_type;
      }

      if (
        formik.touched.alt_treat_cost ||
        formik.touched.milk_litres ||
        formik.touched.img_before_url ||
        // formik.touched.img_during_url ||
        formik.touched.img_after_url ||
        [
          'Dairy Farm Visit',
          'Direct Treatment',
          'Consultation',
          'DT Followup',
          'DFV Followup',
        ].includes(caseType) ||
        caseType?.endsWith('Followup')
      ) {
        const img_before_url =
          photos.find(p => p.stage === 'before')?.imageUrl ||
          formik.values.img_before_url ||
          '';
        // const img_during_url =
        //   photos.find(p => p.stage === 'during')?.imageUrl ||
        //   formik.values.img_during_url ||
        //   '';
        const img_after_url =
          photos.find(p => p.stage === 'after')?.imageUrl ||
          formik.values.img_after_url ||
          '';

        params.cattle_detail = {
          alt_treat_cost: Number(values.alt_treat_cost) || 0,
          milk_litres: Number(values.milk_litres) || 0,
          img_before_url,
          // img_during_url,
          img_after_url,
        };
      }

      if (
        formik.touched.ConsultationTime ||
        formik.touched.prescriptions ||
        formik.touched.order_id ||
        prescriptions.length > 0
      ) {
        if (values.prescriptions === 'EVM' && prescriptions.length === 0) {
          throw new Error(
            'At least one medicine is required when prescription type is EVM.',
          );
        }

        params.prescription_obj = {
          consultation_min: formik.touched.ConsultationTime
            ? Number(values.ConsultationTime) || null
            : undefined,

          prescription_type: formik.touched.prescriptions
            ? values.prescriptions || null
            : undefined,

          order_id: formik.touched.order_id
            ? values.order_id
              ? Number(values.order_id)
              : null
            : undefined,

          medicines:
            values.prescriptions === 'EVM' && prescriptions.length > 0
              ? prescriptions.map(pres => ({
                medicine_name: pres.medicine_name?.trim(),
                qty: Number(pres.qty) || 1,
              }))
              : undefined,
        };
      }
    }
    if (params.prescription_obj.order_id > 0) {
      //get order from the order_id
      //params.revenue = order.total_amount - order.shipping_charge
      // const getOrderData = async () => {
      const res = await http1.get(
        `/v1/user/myorder/${params?.prescription_obj?.order_id}`,
      );
      const order = res?.data[0];
      params.revenue = order?.total_amount - order?.shipping_charges;
    }
    if (Object.keys(params).length === 0) {
      return false;
    }

    try {
      const res = await http.put(
        `/v1/conversations/${userDetails?.id}/update_conversation`,
        params,
      );

      return true;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Failed to update conversation',
      );
    }
  };

  const updateFarm = async (values: any) => {
    const farmParams: any = { user_id: values.user_id || userId };
    if (formik.touched.land_size) {
      farmParams.total_land_size = Number(values.land_size) || 0;
    }
    if (formik.touched.cows) {
      farmParams.cows = Number(values.cows) || 0;
    }
    if (formik.touched.cow_calf) {
      farmParams.cow_calf = Number(values.cow_calf) || 0;
    }
    if (formik.touched.cow_heifer) {
      farmParams.cow_heifer = Number(values.cow_heifer) || 0;
    }
    if (formik.touched.milching_cows) {
      farmParams.milching_cows = Number(values.milching_cows) || 0;
    }
    if (formik.touched.dry_cows) {
      farmParams.dry_cows = Number(values.dry_cows) || 0;
    }
    if (formik.touched.baffalo_calf) {
      farmParams.baffalo_calf = Number(values.baffalo_calf) || 0;
    }
    if (formik.touched.buffalo) {
      farmParams.buffalo = Number(values.buffalo) || 0;
    }
    if (formik.touched.goats) {
      farmParams.goats = Number(values.goats) || 0;
    }
    if (formik.touched.sheeps) {
      farmParams.sheeps = Number(values.sheeps) || 0;
    }
    if (formik.touched.poultry) {
      farmParams.poultry = Number(values.poultry) || 0;
    }
    if (formik.touched.pets) {
      farmParams.pets = Number(values.pets) || 0;
    }

    if (Object.keys(farmParams).length === 1) {
      return false;
    }

    try {
      await http1.put(`/v1/user/farm2/${values.farm_id}`, farmParams);
      return true;
    } catch (error: any) {
      throw new Error(
        error.response?.data?.message || 'Failed to update farm details',
      );
    }
  };

  const handleChanges = (index: number, field: string, value: string) => {
    const newPresObj = [...presObj];
    newPresObj[index] = { ...newPresObj[index], [field]: value };
    setPresObj(newPresObj);
    formik.setFieldValue('madicines', newPresObj);
  };

  const handleMedicineChanges = (
    index: number,
    key: string,
    selectedItem: any,
  ) => {
    const updatedPresObj = [...presObj];
    updatedPresObj[index] = {
      ...updatedPresObj[index],
      [key]: selectedItem.medicine_name,
      rate: selectedItem.rate,
      id: selectedItem.id,
    };
    setPresObj(updatedPresObj);
    formik.setFieldValue('madicines', updatedPresObj);
  };

  const handleQtyChanges = (index: number, key: string, qty: string) => {
    const updatedPresObj = [...presObj];
    updatedPresObj[index] = { ...updatedPresObj[index], [key]: qty };
    setPresObj(updatedPresObj);
    formik.setFieldValue('madicines', updatedPresObj);
  };

  const addMorePrescrib = () => {
    setPresObj(prev => [
      ...prev,
      {
        medicine_name: '',
        qty: '1',
        rate: 0,
        id: 0,
      },
    ]);
  };

  const removeMorePrescrib = (index: number) => {
    const updatedPresObj = [...presObj];
    updatedPresObj.splice(index, 1);
    setPresObj(updatedPresObj);
    formik.setFieldValue('madicines', updatedPresObj);
  };

  useEffect(() => {
    const fetchUserIdAndData = async () => {
      if (!userDetails?.mobile_no) {
        ToastAndroid.show('No mobile number provided', ToastAndroid.SHORT);
        return;
      }

      setLoading('data', true);
      try {
        let mobileNo = userDetails.mobile_no || '';
        if (mobileNo.startsWith('+91')) {
          mobileNo = mobileNo.replace('+91', '');
        }
        if (mobileNo && /^[6-9][0-9]{9}$/.test(mobileNo)) {
          const userResponse = await http.get(
            `/v1/users/mobile/+91${mobileNo}`,
          );
          const fetchedUserId =
            userResponse?.id ||
            userResponse?.data?.id ||
            userResponse?.user?.id ||
            0;
          if (fetchedUserId) {
            setUserId(fetchedUserId);
            formik.setValues(prev => ({
              ...prev,
              user_id: fetchedUserId,
              mobile_no: mobileNo,
              name: userResponse?.name || '',
              pincode: userResponse?.pincode || '',
              location: userResponse?.location || '',
              state: userResponse?.state || '',

              di_id: userResponse?.di_id || null,
              company_name: userResponse?.company_name || '',
              age: userResponse?.age || 0,
              gender: userResponse?.gender || '',
            }));
            setDairyName(userResponse?.di_id || null);
          } else {
            ToastAndroid.show('No valid user found', ToastAndroid.SHORT);
          }
        } else {
          ToastAndroid.show('Invalid mobile number', ToastAndroid.SHORT);
        }
      } catch (error: any) {
        console.error('Fetch Error:', error);
        ToastAndroid.show('Failed to load initial data', ToastAndroid.SHORT);
      } finally {
        setLoading('data', false);
      }
    };

    fetchUserIdAndData();
  }, [userDetails?.mobile_no]);

  useEffect(() => {
    const fetchSourcesAndData = async () => {
      try {
        const sourcesResponse = await http.get(
          '/v1/conversations/source_types',
        );
        setSources(sourcesResponse.sources || []);

        const cattleResponse = await http1.get(
          '/v1/user/products/category/herbal',
        );
        setCattleTypes(cattleResponse.data || []);

        const doctorsResponse = await http.get('/v1/professors', {
          params: { page: 1, perPage: 50 },
        });
        const filteredDoctors =
          doctorsResponse?.professors?.filter((item: any) =>
            item.name.includes('Dr'),
          ) || [];
        setDoctors(filteredDoctors);

        const dairyResponse = await http1.get('/v1/admin/dairyindustries');
        setCompanies(dairyResponse?.data || []);
      } catch (error: any) {
        console.error('Fetch Sources Error:', error);
        ToastAndroid.show('Failed to load sources data', ToastAndroid.SHORT);
      }
    };

    fetchSourcesAndData();
  }, []);

  useEffect(() => {
    const fetchFarmAndConversation = async () => {
      if (!userId) {
        return;
      }

      setLoading('data', true);
      try {
        const farmResponse = await http1.get(`/v1/user/farm/${userId}`);
        if (farmResponse?.data && farmResponse.data.length > 0) {
          const farm = farmResponse.data[0];
          setFarmData(farm);
          formik.setValues(prev => ({
            ...prev,
            land_size: farm.total_land_size?.toString() || '',
            cows: farm.cows?.toString() || '',
            cow_calf: farm.cow_calf?.toString() || '',
            cow_heifer: farm.cow_heifer?.toString() || '',
            milching_cows: farm.milching_cows?.toString() || '',
            dry_cows: farm.dry_cows?.toString() || '',
            baffalo_calf: farm.baffalo_calf?.toString() || '',
            buffalo: farm.buffalo?.toString() || '',
            goats: farm.goats?.toString() || '',
            sheeps: farm.sheeps?.toString() || '',
            poultry: farm.poultry?.toString() || '',
            pets: farm.pets?.toString() || '',
            farm_id: farm.id || 0,
            user_id: userId,
          }));
        } else {
          setFarmData(null);
          ToastAndroid.show('No farm details available', ToastAndroid.SHORT);
        }
      } catch (error: any) {
        console.error('Fetch Error:', error);
        // ToastAndroid.show(
        //   'Failed to load farm/conversation data',
        //   ToastAndroid.SHORT,
        // );
      } finally {
        setLoading('data', false);
      }
    };

    if (doctors.length > 0) {
      fetchFarmAndConversation();
    }
  }, [userId, userDetails, cattleTypes, doctors]);
  useEffect(() => {
    const fetchConversation = async () => {
      if (!userDetails.id) {
        return;
      }
      setLoading('data', true);

      try {
        const convResponse = await http.get(
          `/v1/conversations/${userDetails?.id}`,
        );

        const mes = convResponse?.messages?.map(e => e.user) || [];
        const result = mes.map(e =>
          e.name === 'User' ? convResponse?.messages.map(e => e.text) : '',
        );
        const lastArray = result[result.length - 1] || [];
        const cleanedLastElement =
          lastArray[lastArray.length - 1]?.trim() || '';
        // const CASE_NAME = convResponse?.solution_detail.map(e => e.name);
        setConversation(convResponse);

        if (convResponse) {
          const doctor = doctors.find(doc => doc.id === convResponse?.vet_id);

          formik.setValues(prev => ({
            ...prev,
            source: convResponse?.source || '',
            cattle_type: convResponse?.cattle_type || '',
            cattle_name:
              cattleTypes.find(
                ct => ct.cattle_type === convResponse?.cattle_type,
              )?.name || '',
            message: cleanedLastElement || '',
            cro_comments: convResponse?.cro_comments || '',
            vet_id: convResponse?.vet_id || null,
            doctor: doctor?.name || '',
            ConsultationTime:
              convResponse?.prescription_obj?.consultation_min?.toString() ||
              '',
            prescriptions:
              convResponse?.prescription_obj?.prescription_type || '',
            order_id:
              convResponse?.prescription_obj?.order_id?.toString() || '',
            alt_treat_cost:
              convResponse?.cattle_detail?.alt_treat_cost?.toString() || '0',
            milk_litres:
              convResponse?.cattle_detail?.milk_litres?.toString() || '0',
            img_before_url: convResponse?.cattle_detail?.img_before_url || '',
            // img_during_url: convResponse?.cattle_detail?.img_during_url || '',
            img_after_url: convResponse?.cattle_detail?.img_after_url || '',
            mobile_no:
              convResponse?.mobile_no?.replace('+91', '') || prev.mobile_no,
            name: convResponse?.name || prev.name,
            pincode: convResponse?.pincode || prev.pincode,
            location: convResponse?.location || prev.location,
            state: convResponse?.state || prev.state,

            breed: convResponse?.cattle_detail?.clinical_data?.breed || '',
            years:
              convResponse?.cattle_detail?.clinical_data?.age?.years?.toString() ||
              '',
            months:
              convResponse?.cattle_detail?.clinical_data?.age?.months?.toString() ||
              '',
            num_calvings:
              convResponse?.cattle_detail?.clinical_data?.num_calvings?.toString() ||
              '',
            calving_history:
              convResponse?.cattle_detail?.clinical_data?.calving_history?.toString() ||
              '',
            sex: convResponse?.cattle_detail?.clinical_data?.sex || '',
            feed_intake:
              convResponse?.cattle_detail?.animal_signs?.feed_intake || '',
            water_intake:
              convResponse?.cattle_detail?.animal_signs?.water_intake || '',
            urine: convResponse?.cattle_detail?.animal_signs?.urine || '',
            posture: convResponse?.cattle_detail?.animal_signs?.posture || '',
            dung: convResponse?.cattle_detail?.animal_signs?.dung || '',
            weeks:
              convResponse?.cattle_detail?.other_info?.illness_duration?.weeks?.toString() ||
              '',
            days:
              convResponse?.cattle_detail?.other_info?.illness_duration?.days?.toString() ||
              '',
            doctor_treatment:
              convResponse?.cattle_detail?.other_info?.doctor_treatment?.toString() ||
              '',
            medical_shop_treatment:
              convResponse?.cattle_detail?.other_info?.medical_shop_treatment?.toString() ||
              '',
            case_status: convResponse?.case_status || '',
            recovered_at: convResponse?.recovered_at || '',

            case_name: convResponse?.solution_detail[0]?.name || '',
          }));

          setPhotos([
            {
              stage: 'before',
              imageUrl: convResponse?.cattle_detail?.img_before_url || null,
            },
            // {
            //   stage: 'during',
            //   imageUrl: convResponse?.cattle_detail?.img_during_url || null,
            // },
            {
              stage: 'after',
              imageUrl: convResponse?.cattle_detail?.img_after_url || null,
            },
          ]);

          if (convResponse.prescription_obj?.medicines?.length) {
            setPresObj(
              convResponse.prescription_obj.medicines.map(med => ({
                medicine_name: med.medicine_name || '',
                qty: med.qty?.toString() || '1',
                rate: med.rate || 0,
                id: med.id || 0,
              })),
            );
          }
        }
        setLoading('data', false);
      } catch (error) {
        console.error('Error fetching conversation:', error);
      }
    };

    fetchConversation();
  }, [userDetails.id, doctors, cattleTypes]);

  const getSolution = async () => {
    const params = {
      cattle_type: formik.values.cattle_type,
    };

    try {
      const response = await http.get('/v1/solutions', params);

      const formatted = response?.solutions.map(item => ({
        label: item.case_name,
        value: item.case_no,
        case_name: item.case_name,
        case_no: item.case_no,
      }));

      setSolutions(formatted);
    } catch (err) {
      console.error('Error fetching solutions:', err);
    }
  };

  const updateDiagnosis = async (caseNo: string, caseName: string) => {
    const params = {
      case_no: caseNo,
      case_name: caseName,
    };
    const res = await http.put(
      `/v1/conversations/${userDetails?.id}/update_to_followup`,
      params,
    );
    return res;
  };

  useEffect(() => {
    if (userDetails?.isDeal) {
      setCaseType('Deal');
    } else if (['SM', 'FSO', 'Admin'].includes(webAdminRole || '')) {
      setCaseType(userDetails?.message_type || '');
    }
  }, [userDetails, webAdminRole]);

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const openCamera = async (stage: string) => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera access is required.');
      return;
    }
    const options = { mediaType: 'photo', includeBase64: false };
    launchCamera(options, async response => {
      if (response.didCancel || response.errorCode) {
        ToastAndroid.show('Camera operation cancelled', ToastAndroid.SHORT);
        return;
      }
      setPhoto(stage, response);
    });
  };

  const openGallery = async (stage: string) => {
    const options = { mediaType: 'photo', includeBase64: false };
    launchImageLibrary(options, async response => {
      if (response.didCancel || response.errorCode) {
        ToastAndroid.show('Gallery operation cancelled', ToastAndroid.SHORT);
        return;
      }
      setPhoto(stage, response);
    });
  };

  const handleUploadPhoto = (stage: string) => {
    Alert.alert('Upload Photo', 'Choose an option', [
      { text: 'Camera', onPress: () => openCamera(stage) },
      { text: 'Gallery', onPress: () => openGallery(stage) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const convertToWebP = async (imageUri: string) => {
    try {
      const resizedImage = await ImageResizer.createResizedImage(
        imageUri,
        800,
        800,
        'WEBP',
        80,
        0,
        undefined,
        true,
      );
      return resizedImage;
    } catch (error) {
      console.error('WebP conversion error:', error);
      ToastAndroid.show('Failed to convert image to WebP', ToastAndroid.SHORT);
      throw error;
    }
  };

  const uploadImagesToServer = async () => {
    try {
      const promises = photos
        .filter(photo => photo.file && !photo.imageUrl)
        .map(async photo => {
          const imageUrl = await uploadImage(photo.file!, photo.stage);
          return { ...photo, imageUrl };
        });

      const updatedPhotos = await Promise.all(promises);

      setPhotos(prev =>
        prev.map(p => {
          const updatedPhoto = updatedPhotos.find(up => up.stage === p.stage);
          if (updatedPhoto) {
            formik.setFieldValue(`img_${p.stage}_url`, updatedPhoto.imageUrl);
            return updatedPhoto;
          }
          return p;
        }),
      );
    } catch (error) {
      console.error('Error uploading images:', error);
      ToastAndroid.show('Failed to upload images', ToastAndroid.LONG);
      throw error;
    }
  };

  const setPhoto = async (stage: string, response: any) => {
    if (response.assets && response.assets[0]) {
      const image = response.assets[0];
      try {
        const resizedImage = await convertToWebP(image.uri);
        const file = {
          uri: resizedImage.uri,
          type: 'image/webp',
          fileName: resizedImage.name,
        };

        const s3Url = await uploadImage(file, stage);
        if (!s3Url) {
          throw new Error('No S3 URL returned');
        }

        setPhotos(prev =>
          prev.map(p =>
            p.stage === stage ? { ...p, file, imageUrl: s3Url } : p,
          ),
        );

        formik.setFieldValue(`img_${stage}_url`, s3Url);
      } catch (error) {
        console.error(`Error processing ${stage} photo:`, error);
        ToastAndroid.show(
          `Failed to process ${stage} photo`,
          ToastAndroid.SHORT,
        );
      }
    }
  };
  const uploadImage = async (file: any, stage: string) => {
    try {
      const url = await uploadImageOnS3(file, 'FarmVisits');
      if (!url) {
        throw new Error('Failed to upload image: No URL returned');
      }
      return url;
    } catch (error) {
      console.error(`Error uploading ${stage} image:`, error);
      Alert.alert(
        'Error',
        `Failed to upload ${stage} image. Please try again.`,
      );
      throw error;
    }
  };
  const getCattleTypes = async () => {
    try {
      const response = await http1.get('/v1/user/productcategory/0');

      setCattleTypeItems(response?.data || []);
    } catch (err) {
      console.error('Error fetching cattle types:', err);
      ToastAndroid.show('Failed to load cattle types', ToastAndroid.SHORT);
    }
  };

  const getStates = async () => {
    await http1.get('v1/states').then((res: any) => {
      setStates([...res?.data]);
    });
  };

  useEffect(() => {
    getCattleTypes();
    getSolution();
    getStates();
  }, []);

  const gender = ['Male', 'Female', 'Transgender'];

  const normalize = val => {
    if (!val) {
      return '';
    }
    val = val.toLowerCase();
    if (['cow', 'cattle'].includes(val)) {
      return 'cattle';
    }
    return val;
  };

  const matchedItem = cattleTypeItems.find(
    item => normalize(item.category) === normalize(formik.values.cattle_type),
  );

  const productdata = matchedItem
    ? cattleTypes.filter(
      e => normalize(e.cattle_type) === normalize(matchedItem.category),
    )
    : [];

  const medicines = productdata.map(obj => {
    const names = obj.language
      ?.filter(e => e.language_code === 'en')
      .map(e => e.medicine_name);

    return {
      medicine_name: names?.[0] || '',
      id: obj.id,
      rate: obj.price?.[0]?.amount || 0,
    };
  });

  if (!userDetails) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No case details available</Text>
      </View>
    );
  }

  useEffect(() => {
    if (webAdminRole === 'Doctor') {
      setShowDoctor(true);
    }
  });

  // if (isLoading.data) {
  //   return (
  //     <View style={styles.loadingContainer}>
  //       <ActivityIndicator
  //         size="large"
  //         color={Color.primaryLoader || 'green'}
  //       />
  //       <Text style={styles.loadingText}>Loading data...</Text>
  //     </View>
  //   );
  // }

  const [fromDatePickerVisible, setFromDatePickerVisible] = useState(false);
  // const [selectedDate, setSelectedDate] = useState('');

  const showFromDatePicker = () => setFromDatePickerVisible(true);
  const hideFromDatePicker = () => setFromDatePickerVisible(false);

  const handleFromDate = date => {
    const createdAt = moment(conversation?.messages?.[0]?.createdAt);
    const selected = moment(date);

    if (selected.isBefore(createdAt, 'day')) {
      Alert.alert(
        'Invalid Date',
        `Recovery date cannot be earlier than ${createdAt.format(
          'DD-MM-YYYY',
        )}.`,
      );
      hideFromDatePicker();
      return;
    }

    const backendFormat = selected.format('YYYY-MM-DD');

    formik.setFieldValue('recovered_at', backendFormat);

    hideFromDatePicker();
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {!showDoctor && (
        <>
          <Text style={styles.header}>User Details</Text>
          <TouchableOpacity
            style={{
              display: 'flex',
              flexDirection: 'column',
              // marginTop: 5,
              alignItems: 'center',
              borderBottomColor: 'green',
              // paddingBottom: 10,
            }}
            onPress={() => setEditUserDetails(!editUserDetails)}>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                marginTop: 5,
                alignItems: 'center',
                alignSelf: 'flex-end',
              }}>
              <TouchableOpacity
                onPress={() => setEditUserDetails(!editUserDetails)}
                style={{ marginLeft: -15, marginTop: -65 }}>
                <FontAwesome name="edit" size={25} color="green" />
              </TouchableOpacity>
              {isLoading.data && (
                <View style={{ marginLeft: 10, marginTop: 5 }}>
                  <ActivityIndicator size="small" color={Color.primaryLoader} />
                </View>
              )}
            </View>
          </TouchableOpacity>
          {editUserDetails && (
            <>
              <TextInput
                label="Phone"
                value={formik.values.mobile_no}
                mode="outlined"
                style={styles.input}
                theme={{ colors: { primary: Color?.primary || 'green' } }}
                onChangeText={formik.handleChange('mobile_no')}
                error={formik.touched.mobile_no && !!formik.errors.mobile_no}
                disabled
              />
              {formik.touched.mobile_no && formik.errors.mobile_no && (
                <Text style={styles.errorText}>{formik.errors.mobile_no}</Text>
              )}

              <TextInput
                label="Name"
                value={formik.values.name}
                mode="outlined"
                style={styles.input}
                outlineColor={formik.values.name !== '' ? 'lightgreen' : 'red'}
                activeOutlineColor="green"
                onChangeText={formik.handleChange('name')}
                error={formik.touched.name && !!formik.errors.name}
              />
              {formik.touched.name && formik.errors.name && (
                <Text style={styles.errorText}>{formik.errors.name}</Text>
              )}

              <TextInput
                label="Pincode"
                value={formik.values.pincode}
                mode="outlined"
                style={styles.input}
                onChangeText={formik.handleChange('pincode')}
                outlineColor={
                  formik.values.pincode !== '' ? 'lightgreen' : 'red'
                }
                activeOutlineColor="green"
                error={formik.touched.pincode && !!formik.errors.pincode}
              />
              {formik.touched.pincode && formik.errors.pincode && (
                <Text style={styles.errorText}>{formik.errors.pincode}</Text>
              )}

              <TextInput
                label="Location"
                value={formik.values.location}
                mode="outlined"
                style={styles.input}
                onChangeText={formik.handleChange('location')}
                outlineColor={
                  formik.values.location !== '' ? 'lightgreen' : 'red'
                }
                activeOutlineColor="green"
                error={formik.touched.location && !!formik.errors.location}
              />
              {formik.touched.location && formik.errors.location && (
                <Text style={styles.errorText}>{formik.errors.location}</Text>
              )}
              <View style={styles.dropdownView}>
                {formik.values.state ? (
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
                    State
                  </Text>
                ) : null}
                <SelectDropdown
                  data={states}
                  onSelect={selectedItem => {
                    setSelectedState(selectedItem);
                    formik.setFieldValue('state', selectedItem?.state_name);
                  }}
                  defaultButtonText={'Select State'}
                  buttonTextAfterSelection={selectedItem =>
                    selectedItem.state_name
                  }
                  rowTextForSelection={item => item.state_name}
                  buttonStyle={
                    formik.values.state
                      ? styles.dropdown1BtnStyle
                      : styles.dropdown2BtnStyle
                  }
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
                        style={{
                          color: formik.values.state ? 'black' : 'gray',
                          paddingLeft: 7,
                          fontSize: 16,
                        }}>
                        {formik.values.state
                          ? formik.values.state
                          : 'Select the State'}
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
              <TextInput
                mode="outlined"
                outlineColor={formik.values.age ? 'lightgreen' : 'red'}
                activeOutlineColor="green"
                label="Age"
                keyboardType="numeric"
                onChangeText={formik.handleChange('age')}
                value={formik.values.age.toString()}
                style={styles.input}
              />
              {formik.touched.age && formik.errors.age && (
                <Text style={styles.errorText}>{formik.errors.age}</Text>
              )}

              <View style={styles.dropdownView}>
                {formik.values.gender ? (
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
                    Gender
                  </Text>
                ) : null}
                <SelectDropdown
                  data={gender}
                  onSelect={selectedItem =>
                    formik.setFieldValue('gender', selectedItem)
                  }
                  buttonTextAfterSelection={selectedItem => selectedItem}
                  rowTextForSelection={item => item}
                  defaultButtonText="Select Gender"
                  buttonStyle={
                    formik.values.gender
                      ? styles.dropdown1BtnStyle
                      : styles.dropdown2BtnStyle
                  }
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  renderDropdownIcon={isOpened => (
                    <FontAwesome
                      name={isOpened ? 'chevron-up' : 'chevron-down'}
                      color="#444"
                      size={18}
                    />
                  )}
                  dropdownIconPosition="right"
                  renderCustomizedButtonChild={() => (
                    <View>
                      <Text
                        style={
                          formik.values.gender !== ''
                            ? { color: 'black' }
                            : { color: 'grey' }
                        }>
                        {formik.values.gender !== ''
                          ? formik.values.gender
                          : 'Select Gender'}
                      </Text>
                    </View>
                  )}
                  dropdownStyle={styles.dropdown1DropdownStyle}
                  rowStyle={styles.dropdown1RowStyle}
                  rowTextStyle={styles.dropdown1RowTxtStyle}
                />
              </View>
              {formik.touched.gender && formik.errors.gender && (
                <Text style={styles.errorText}>{formik.errors.gender}</Text>
              )}
              <View style={styles.dropdownView}>
                {formik.values.di_id ? (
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
                    Dairy Industries
                  </Text>
                ) : null}
                <SelectDropdown
                  data={companies}
                  onSelect={selectedItem => {
                    formik.setFieldValue('di_id', selectedItem.id);
                    formik.setFieldValue(
                      'company_name',
                      selectedItem.company_name,
                    );
                    setDairyName(selectedItem.id);
                  }}
                  defaultButtonText="Select dairy industries"
                  buttonTextAfterSelection={selectedItem =>
                    selectedItem.company_name
                  }
                  rowTextForSelection={item => item.company_name}
                  buttonStyle={
                    companies.find(doc => doc.id === dairyName)?.company_name
                      ? styles.dropdown1BtnStyle
                      : styles.dropdown2BtnStyle
                  }
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  renderDropdownIcon={isOpened => (
                    <FontAwesome
                      name={isOpened ? 'chevron-up' : 'chevron-down'}
                      color="#444"
                      size={18}
                    />
                  )}
                  dropdownIconPosition="right"
                  renderCustomizedButtonChild={() => (
                    <Text style={styles.dropdownText}>
                      {companies.find(doc => doc.id === dairyName)
                        ?.company_name || 'Select dairy industries'}
                    </Text>
                  )}
                  dropdownStyle={styles.dropdown1DropdownStyle}
                  rowStyle={styles.dropdown1RowStyle}
                  rowTextStyle={styles.dropdown1RowTxtStyle}
                />
              </View>
              <View
                style={{
                  borderBottomColor: 'grey',
                  borderBottomWidth: 1,
                  borderStyle: 'solid',
                  // marginVertical: 20,
                  // padding: 10,
                  marginVertical: 10,
                  padding: 10,
                }}
              />
            </>
          )}

          <Text style={[styles.header]}>Farm Details</Text>

          {conversation?.message_type !== 'Deal' && (
            <TouchableOpacity
              style={{
                display: 'flex',
                flexDirection: 'column',
                // marginTop: 5,
                alignItems: 'center',
                borderBottomColor: 'green',
                // paddingBottom: 10,
              }}
              onPress={() => setEditfarm(!editfarm)}>
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  marginTop: 5,
                  alignItems: 'center',
                  alignSelf: 'flex-end',
                }}>
                <TouchableOpacity
                  onPress={() => setEditfarm(!editfarm)}
                  style={{ marginLeft: -15, marginTop: -65 }}>
                  <FontAwesome name="edit" size={25} color="green" />
                </TouchableOpacity>
                {isLoading.data && (
                  <View style={{ marginLeft: 10, marginTop: 5 }}>
                    <ActivityIndicator
                      size="small"
                      color={Color.primaryLoader}
                    />
                  </View>
                )}
              </View>
            </TouchableOpacity>
          )}

          {isLoading.data ? (
            <Text style={styles.loadingText}>Loading farm details...</Text>
          ) : editfarm ? (
            farmData ? (
              <View>
                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.land_size !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Land Size (in acres)"
                  style={styles.input}
                  onChangeText={formik.handleChange('land_size')}
                  keyboardType="numeric"
                  value={formik.values.land_size}
                  error={formik.touched.land_size && !!formik.errors.land_size}
                />
                {formik.touched.land_size && formik.errors.land_size && (
                  <Text style={styles.errorText}>
                    {formik.errors.land_size}
                  </Text>
                )}

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.cows !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Cow"
                  style={styles.input}
                  onChangeText={formik.handleChange('cows')}
                  keyboardType="numeric"
                  value={formik.values.cows}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.cow_calf !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Cow Calf"
                  style={styles.input}
                  onChangeText={formik.handleChange('cow_calf')}
                  keyboardType="numeric"
                  value={formik.values.cow_calf}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.cow_heifer !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Cow Heifer"
                  style={styles.input}
                  onChangeText={formik.handleChange('cow_heifer')}
                  keyboardType="numeric"
                  value={formik.values.cow_heifer}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.milching_cows !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Milching Cows"
                  style={styles.input}
                  onChangeText={formik.handleChange('milching_cows')}
                  keyboardType="numeric"
                  value={formik.values.milching_cows}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.dry_cows !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Dry Cows"
                  style={styles.input}
                  onChangeText={formik.handleChange('dry_cows')}
                  keyboardType="numeric"
                  value={formik.values.dry_cows}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.baffalo_calf !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Buffalo Calf"
                  style={styles.input}
                  onChangeText={formik.handleChange('baffalo_calf')}
                  keyboardType="numeric"
                  value={formik.values.baffalo_calf}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.buffalo !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Buffalo"
                  style={styles.input}
                  onChangeText={formik.handleChange('buffalo')}
                  keyboardType="numeric"
                  value={formik.values.buffalo}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.goats !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Goats"
                  style={styles.input}
                  onChangeText={formik.handleChange('goats')}
                  keyboardType="numeric"
                  value={formik.values.goats}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.sheeps !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Sheep"
                  style={styles.input}
                  onChangeText={formik.handleChange('sheeps')}
                  keyboardType="numeric"
                  value={formik.values.sheeps}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.poultry !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Poultry"
                  style={styles.input}
                  onChangeText={formik.handleChange('poultry')}
                  keyboardType="numeric"
                  value={formik.values.poultry}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.pets !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Pets"
                  style={styles.input}
                  onChangeText={formik.handleChange('pets')}
                  keyboardType="numeric"
                  value={formik.values.pets}
                />
                <View
                  style={{
                    borderBottomColor: 'grey',
                    borderBottomWidth: 1,
                    borderStyle: 'solid',
                    // marginVertical: 20,
                    // padding: 10,
                    marginVertical: 10,
                    padding: 10,
                  }}
                />
              </View>
            ) : (
              !farmData && (
                <View>
                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.land_size !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Land Size (in acres)"
                    style={styles.input}
                    onChangeText={formik.handleChange('land_size')}
                    keyboardType="numeric"
                    value={formik.values.land_size}
                    error={
                      formik.touched.land_size && !!formik.errors.land_size
                    }
                  />
                  {formik.touched.land_size && formik.errors.land_size && (
                    <Text style={styles.errorText}>
                      {formik.errors.land_size}
                    </Text>
                  )}

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.cows !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Cow"
                    style={styles.input}
                    onChangeText={formik.handleChange('cows')}
                    keyboardType="numeric"
                    value={formik.values.cows}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.cow_calf !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Cow Calf"
                    style={styles.input}
                    onChangeText={formik.handleChange('cow_calf')}
                    keyboardType="numeric"
                    value={formik.values.cow_calf}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.cow_heifer !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Cow Heifer"
                    style={styles.input}
                    onChangeText={formik.handleChange('cow_heifer')}
                    keyboardType="numeric"
                    value={formik.values.cow_heifer}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.milching_cows !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Milching Cows"
                    style={styles.input}
                    onChangeText={formik.handleChange('milching_cows')}
                    keyboardType="numeric"
                    value={formik.values.milching_cows}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.dry_cows !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Dry Cows"
                    style={styles.input}
                    onChangeText={formik.handleChange('dry_cows')}
                    keyboardType="numeric"
                    value={formik.values.dry_cows}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.baffalo_calf !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Buffalo Calf"
                    style={styles.input}
                    onChangeText={formik.handleChange('baffalo_calf')}
                    keyboardType="numeric"
                    value={formik.values.baffalo_calf}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.buffalo !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Buffalo"
                    style={styles.input}
                    onChangeText={formik.handleChange('buffalo')}
                    keyboardType="numeric"
                    value={formik.values.buffalo}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.goats !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Goats"
                    style={styles.input}
                    onChangeText={formik.handleChange('goats')}
                    keyboardType="numeric"
                    value={formik.values.goats}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.sheeps !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Sheep"
                    style={styles.input}
                    onChangeText={formik.handleChange('sheeps')}
                    keyboardType="numeric"
                    value={formik.values.sheeps}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.poultry !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Poultry"
                    style={styles.input}
                    onChangeText={formik.handleChange('poultry')}
                    keyboardType="numeric"
                    value={formik.values.poultry}
                  />

                  <TextInput
                    mode="outlined"
                    outlineColor={
                      formik.values.pets !== '' ? 'lightgreen' : 'red'
                    }
                    activeOutlineColor="green"
                    label="Pets"
                    style={styles.input}
                    onChangeText={formik.handleChange('pets')}
                    keyboardType="numeric"
                    value={formik.values.pets}
                  />
                  <View
                    style={{
                      borderBottomColor: 'grey',
                      borderBottomWidth: 1,
                      borderStyle: 'solid',
                      // marginVertical: 20,
                      // padding: 10,
                      marginVertical: 10,
                      padding: 10,
                    }}
                  />
                </View>
              )
            )
          ) : (
            ''
          )}
        </>
      )}

      {conversation?.message_type === 'General Enquiry' ? (
        <Text style={styles.header}>Case Details</Text>
      ) : (
        <Text style={styles.header}>Clinical Data</Text>
      )}

      <TouchableOpacity
        style={{
          display: 'flex',
          flexDirection: 'column',
          // marginTop: 5,
          alignItems: 'center',
          borderBottomColor: 'green',
          // paddingBottom: 10,
        }}
        onPress={() => {
          if (conversation?.message_type === 'General Enquiry') {
            setGeneralData(!generalData);
          } else {
            setClinicalData(!clinicalData);
          }
        }}>
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            marginTop: 5,
            alignItems: 'center',
            alignSelf: 'flex-end',
          }}>
          <TouchableOpacity
            // onPress={() => setClinicalData(!clinicalData)}
            onPress={() => {
              if (conversation?.message_type === 'General Enquiry') {
                setGeneralData(!generalData);
              } else {
                setClinicalData(!clinicalData);
              }
            }}
            style={{ marginLeft: -15, marginTop: -65 }}>
            <FontAwesome name="edit" size={25} color="green" />
          </TouchableOpacity>
          {isLoading.data && (
            <View style={{ marginLeft: 10, marginTop: 5 }}>
              <ActivityIndicator size="small" color={Color.primaryLoader} />
            </View>
          )}
        </View>
      </TouchableOpacity>

      {caseType !== 'Deal' && (
        <>
          {caseType === 'Dairy Farm Visit' &&
            ((conversation?.message_type === 'General Enquiry' &&
              generalData) ||
              conversation?.message_type !== 'General Enquiry') &&
            conversation?.message_type !== 'General Enquiry' &&
            clinicalData && (
              <View style={styles.dropdownView}>
                {formik.values.cattle_type ? (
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
                    Cattle Type
                  </Text>
                ) : null}
                {isLoading.data ? (
                  <Text>Loading cattle types...</Text>
                ) : (
                  <SelectDropdown
                    data={cattleTypeItems}
                    onSelect={selectedItem => {
                      formik.setFieldValue(
                        'cattle_name',
                        selectedItem.category,
                      );
                      formik.setFieldValue(
                        'cattle_type',
                        selectedItem.category,
                      );
                      setPresObj([{ medicine_name: null, qty: '1' }]);
                    }}
                    defaultButtonText="Select cattle type"
                    buttonTextAfterSelection={selectedItem =>
                      selectedItem.category
                    }
                    rowTextForSelection={item => item.category}
                    renderCustomizedButtonChild={() => (
                      <Text style={styles.dropdownText}>
                        {formik.values.cattle_type || 'Select Cattle Type'}
                      </Text>
                    )}
                    buttonStyle={
                      formik.values.cattle_type
                        ? styles.dropdown2BtnStylee
                        : styles.dropdown2BtnStylee
                    }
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
                    disabled={formik.values.cattle_type}
                  />
                )}
              </View>
            )}

          {conversation?.message_type !== 'General Enquiry' && (
            <>
              {clinicalData && (
                <>
                  <View style={styles.dropdownView}>
                    {/* {(props.Addcase.webAdminRole === 'Cro' ||
                                  props.Addcase.webAdminRole === 'CRM' ||
                                  props.Addcase.webAdminRole === 'Admin') && ( */}
                    {formik.values.breed ? (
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
                        Breed Type
                      </Text>
                    ) : null}
                    <SelectDropdown
                      data={BREED_TYPES}
                      onSelect={selectedItem => {
                        formik.setFieldValue('breed', selectedItem.label);
                      }}
                      defaultButtonText="Select Breed type"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.breed || 'Select Breed type'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.breed
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      disabled={formik.values.breed}
                    />

                    {/* )} */}
                  </View>
                  <View style={{ marginTop: 12 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: '600',
                        color: 'gray',
                        backgroundColor: 'white',
                        alignSelf: 'flex-start',
                        paddingHorizontal: 6,
                        position: 'absolute',
                        top: -10,
                        left: 20,
                        zIndex: 1,
                      }}>
                      Age of Cattle
                    </Text>

                    <View
                      style={{
                        borderWidth: 1,
                        borderColor: 'lightgreen',
                        borderRadius: 8,
                        padding: 10,
                        paddingTop: 10,
                      }}>
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                        }}>
                        <TextInput
                          mode="outlined"
                          outlineColor={
                            formik.values.years ? 'lightgreen' : 'red'
                          }
                          activeOutlineColor="green"
                          label="Years"
                          onChangeText={formik.handleChange('years')}
                          value={formik.values.years}
                          style={[
                            styles.addNumberFields,
                            { flex: 1, marginRight: 8 },
                          ]}
                          keyboardType="number-pad"
                          disabled
                        />

                        {/* Months Input */}
                        <TextInput
                          mode="outlined"
                          outlineColor={
                            formik.values.months ? 'lightgreen' : 'red'
                          }
                          activeOutlineColor="green"
                          label="Months"
                          onChangeText={formik.handleChange('months')}
                          value={formik.values.months}
                          style={[styles.addNumberFields, { flex: 1 }]}
                          keyboardType="number-pad"
                          disabled
                        // disabled={!!Editcase.isDealEdit}
                        />
                      </View>
                    </View>
                  </View>
                  <View style={styles.dropdownView}>
                    {formik.values.num_calvings ? (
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
                        Number Of Calving
                      </Text>
                    ) : null}
                    {/* {(props.Addcase.webAdminRole === 'Cro' ||
                                  props.Addcase.webAdminRole === 'CRM' ||
                                  props.Addcase.webAdminRole === 'Admin') && ( */}
                    <SelectDropdown
                      data={NUM_CALVINGS}
                      onSelect={selectedItem => {
                        formik.setFieldValue(
                          'num_calvings',
                          selectedItem.label,
                        );
                      }}
                      defaultButtonText="Number of calving"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.num_calvings || 'Number of calving'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.num_calvings
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      disabled={formik.values.num_calvings}
                    />

                    {/* )} */}
                  </View>
                  <View style={styles.dropdownView}>
                    {formik.values.calving_history ? (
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
                        Calving History
                      </Text>
                    ) : null}
                    {/* {(props.Addcase.webAdminRole === 'Cro' ||
                                  props.Addcase.webAdminRole === 'CRM' ||
                                  props.Addcase.webAdminRole === 'Admin') && ( */}
                    <SelectDropdown
                      data={PREGNANCY_STATUS}
                      onSelect={selectedItem => {
                        formik.setFieldValue(
                          'calving_history',
                          selectedItem.label,
                        );
                      }}
                      defaultButtonText="Calving History"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.calving_history || 'Calving History'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.calving_history
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      disabled={formik.values.calving_history}
                    />

                    {/* )} */}
                  </View>
                  <View style={styles.dropdownView}>
                    {formik.values.sex ? (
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
                        Sex
                      </Text>
                    ) : null}
                    <SelectDropdown
                      data={SEX}
                      onSelect={selectedItem => {
                        formik.setFieldValue('sex', selectedItem.label);
                      }}
                      defaultButtonText="Sex"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.sex || 'Sex'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.sex
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      disabled={formik.values.sex}
                    />

                    {/* )} */}
                  </View>
                  <View
                    style={{
                      borderBottomColor: 'grey',
                      borderBottomWidth: 1,
                      borderStyle: 'solid',
                      // marginVertical: 20,
                      // padding: 10,
                      marginVertical: 10,
                      padding: 10,
                    }}
                  />
                </>
              )}

              <Text
                style={{
                  // marginTop: 20,
                  fontSize: 17,
                  fontWeight: '700',
                }}>
                History of the affected animal
              </Text>
              <TouchableOpacity
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  // marginTop: 5,
                  alignItems: 'center',
                  borderBottomColor: 'green',
                  // paddingBottom: 10,
                }}
                onPress={() => setEditHistoryOfAnimal(!editHistoryOfAnimal)}>
                <View
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    marginTop: 5,
                    alignItems: 'center',
                    alignSelf: 'flex-end',
                  }}>
                  <TouchableOpacity
                    onPress={() => setEditHistoryOfAnimal(!editHistoryOfAnimal)}
                    style={{ marginLeft: -15, marginTop: -35 }}>
                    <FontAwesome name="edit" size={25} color="green" />
                  </TouchableOpacity>
                  {isLoading.data && (
                    <View style={{ marginLeft: 10, marginTop: 5 }}>
                      <ActivityIndicator
                        size="small"
                        color={Color.primaryLoader}
                      />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
              {editHistoryOfAnimal && (
                <>
                  <View style={styles.dropdownView}>
                    {formik.values.feed_intake ? (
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
                        Feed Intake
                      </Text>
                    ) : null}
                    <SelectDropdown
                      data={FEED_INTAKE}
                      onSelect={selectedItem => {
                        formik.setFieldValue('feed_intake', selectedItem.label);
                      }}
                      defaultButtonText="Feed  Intake"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.feed_intake || 'Feed  Intake'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.feed_intake
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      disabled={formik.values.feed_intake}
                    />

                    {/* )} */}
                  </View>
                  <View style={styles.dropdownView}>
                    {formik.values.water_intake ? (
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
                        Water Intake
                      </Text>
                    ) : null}
                    <SelectDropdown
                      data={WATER_INTAKE}
                      onSelect={selectedItem => {
                        formik.setFieldValue(
                          'water_intake',
                          selectedItem.label,
                        );
                      }}
                      defaultButtonText="Water  Intake"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.water_intake || 'Water  Intake'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.water_intake
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      // disabled={!!Editcase.isDealEdit}
                      disabled={formik.values.water_intake}
                    />

                    {/* )} */}
                  </View>
                  <View style={styles.dropdownView}>
                    {formik.values.dung ? (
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
                        Dung
                      </Text>
                    ) : null}
                    <SelectDropdown
                      data={DUNG}
                      onSelect={selectedItem => {
                        formik.setFieldValue('dung', selectedItem.label);
                      }}
                      defaultButtonText="Dung"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.dung || 'Dung'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.dung
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      // disabled={!!Editcase.isDealEdit}
                      disabled={formik.values.dung}
                    />

                    {/* )} */}
                  </View>
                  <View style={styles.dropdownView}>
                    {formik.values.urine ? (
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
                        Urine
                      </Text>
                    ) : null}
                    <SelectDropdown
                      data={URINE}
                      onSelect={selectedItem => {
                        formik.setFieldValue('urine', selectedItem.label);
                      }}
                      defaultButtonText="Urine"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.urine || 'Urine'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.urine
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      disabled={formik.values.urine}

                    // disabled={!!Editcase.isDealEdit}
                    />

                    {/* )} */}
                  </View>
                  <View style={styles.dropdownView}>
                    {formik.values.posture ? (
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
                        Posture of the animal
                      </Text>
                    ) : null}
                    <SelectDropdown
                      data={POSTURE}
                      onSelect={selectedItem => {
                        formik.setFieldValue('posture', selectedItem.label);
                      }}
                      defaultButtonText="Posture of the animal"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{ color: 'black', paddingLeft: 7 }}>
                            {formik.values.posture || 'Posture of the animal'}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.posture
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      // disabled={!!Editcase.isDealEdit}
                      disabled={formik.values.posture}
                    />

                    {/* )} */}
                  </View>
                  <View style={{ marginTop: 12 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: '600',
                        color: 'gray',
                        backgroundColor: 'white',
                        alignSelf: 'flex-start',
                        paddingHorizontal: 6,
                        position: 'absolute',
                        top: -10,
                        left: 20,
                        zIndex: 1,
                      }}>
                      Duration of illness
                    </Text>

                    <View
                      style={{
                        borderWidth: 1,
                        borderColor: 'lightgreen',
                        borderRadius: 8,
                        padding: 10,
                        paddingTop: 10,
                      }}>
                      <View
                        style={{
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                        }}>
                        <TextInput
                          multiline
                          mode="outlined"
                          outlineColor={
                            formik.values.weeks ? 'lightgreen' : 'red'
                          }
                          activeOutlineColor="green"
                          keyboardType="number-pad"
                          label="weeks"
                          value={formik.values.weeks}
                          onChangeText={formik.handleChange('weeks')}
                          style={[
                            styles.addNumberFields,
                            { flex: 1, marginRight: 8 },
                          ]}
                          placeholder="weeks"
                          disabled
                        />
                        <TextInput
                          multiline
                          mode="outlined"
                          outlineColor={
                            formik.values.days ? 'lightgreen' : 'red'
                          }
                          activeOutlineColor="green"
                          label="days"
                          keyboardType="number-pad"
                          value={formik.values.days}
                          onChangeText={formik.handleChange('days')}
                          style={[styles.addNumberFields, { flex: 1 }]}
                          placeholder="days"
                          disabled
                        />
                      </View>
                    </View>
                  </View>
                </>
              )}
              {editHistoryOfAnimal && (
                <>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginVertical: 5,
                      borderWidth: 1,
                      height: 46,
                      marginTop: 15,
                      borderRadius: 5,
                      borderColor: 'lightgreen',
                    }}>
                    <Text
                      style={{
                        fontSize: 16,
                        marginRight: 10,
                        marginLeft: 10,
                      }}>
                      Done with the help of medical shop?
                    </Text>
                    <Switch
                      color="green"
                      value={formik.values.medical_shop_treatment === 'Yes'}
                      disabled
                    />
                    <Text>{formik.values.medical_shop_treatment}</Text>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginVertical: 5,
                      borderWidth: 1,
                      height: 46,
                      marginTop: 15,
                      borderRadius: 5,
                      borderColor: 'lightgreen',
                    }}>
                    <Text
                      style={{
                        fontSize: 16,
                        marginRight: 10,
                        marginLeft: 10,
                      }}>
                      Already treated by doctor?
                    </Text>

                    <Switch
                      color="green"
                      value={formik.values.doctor_treatment === 'Yes'}
                      disabled
                    />

                    <Text>{formik.values.doctor_treatment}</Text>
                  </View>
                  <View
                    style={{
                      borderBottomColor: 'grey',
                      borderBottomWidth: 1,
                      borderStyle: 'solid',
                      marginVertical: 20,
                      padding: 10,
                    }}
                  />
                </>
              )}
            </>
          )}
          {conversation?.message_type !== 'General Enquiry' && (
            <>
              <Text
                style={{
                  marginTop: 10,
                  fontSize: 17,
                  fontWeight: '700',
                  marginVertical: 20,
                }}>
                Case Details
              </Text>

              {formik?.values?.vet_id && caseType === 'Dairy Farm Visit' && (
                <>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginVertical: 10,
                      borderWidth: 1,
                      height: 46,
                      marginTop: 15,
                      borderRadius: 5,
                      borderColor: 'lightgreen',
                      marginRight: 25,
                      width: 374,
                    }}>
                    <Text
                      style={{
                        fontSize: 16,
                        marginRight: 1,
                        marginLeft: 1,
                      }}>
                      Consultation Done with yourfarm doctor?
                    </Text>
                    <Switch
                      color="green"
                      value={!!formik.values.doctor}
                      disabled
                    />
                    <Text>
                      {formik.values.doctor.length > 0 ? 'Yes' : 'No'}
                    </Text>
                  </View>
                  {formik.values.doctor && (
                    <View style={styles.dropdownView}>
                      {formik.values.doctor ? (
                        <Text
                          style={{
                            position: 'absolute',
                            left: 15,
                            top: -1,
                            fontSize: 14,
                            color: 'gray',
                            backgroundColor: 'white',
                            paddingHorizontal: 4,
                            zIndex: 1,
                          }}>
                          Doctor Name
                        </Text>
                      ) : null}
                      <SelectDropdown
                        data={doctors}
                        onSelect={selectedItem => {
                          formik.setFieldValue('doctor', selectedItem.name);
                          formik.setFieldValue('vet_id', selectedItem.id);
                        }}
                        defaultButtonText="Select doctor"
                        buttonTextAfterSelection={selectedItem =>
                          selectedItem.name
                        }
                        rowTextForSelection={item => item.name}
                        buttonStyle={
                          formik.values.doctor
                            ? styles.dropdown2BtnStylee
                            : styles.dropdown2BtnStylee
                        }
                        buttonTextStyle={styles.dropdown1BtnTxtStyle}
                        renderDropdownIcon={isOpened => (
                          <FontAwesome
                            name={isOpened ? 'chevron-up' : 'chevron-down'}
                            color="#444"
                            size={18}
                          />
                        )}
                        dropdownIconPosition="right"
                        renderCustomizedButtonChild={selectedItem => (
                          <View>
                            <Text
                              style={{
                                color: 'black',
                                paddingLeft: 7,
                              }}>
                              {formik.values.doctor || 'Select doctor'}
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
                        disabled={formik.values.doctor}
                      />
                    </View>
                  )}
                </>
              )}
            </>
          )}
          {caseType !== 'Dairy Farm Visit' &&
            ((conversation?.message_type === 'General Enquiry' &&
              generalData) ||
              conversation?.message_type !== 'General Enquiry') && (
              <>
                <View style={styles.dropdownView}>
                  {formik.values.source ? (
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
                      Source
                    </Text>
                  ) : null}

                  {isLoading.data ? (
                    <Text>Loading sources...</Text>
                  ) : (
                    <SelectDropdown
                      data={sources}
                      onSelect={selectedItem =>
                        formik.setFieldValue('source', selectedItem)
                      }
                      defaultButtonText="Select source"
                      buttonTextAfterSelection={selectedItem => selectedItem}
                      rowTextForSelection={item => item}
                      renderCustomizedButtonChild={() => (
                        <Text style={styles.dropdownText}>
                          {formik.values.source || 'Select Source'}
                        </Text>
                      )}
                      buttonStyle={
                        formik.values.source
                          ? styles.dropdown1BtnStyle
                          : styles.dropdown2BtnStyle
                      }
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
                    />
                  )}

                  {formik.touched.source && formik.errors.source && (
                    <Text style={styles.errorText}>{formik.errors.source}</Text>
                  )}
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginVertical: 5,
                    borderWidth: 1,
                    height: 46,
                    marginBottom: 12,
                    borderRadius: 5,
                    borderColor: 'lightgrey',
                  }}>
                  {formik.values.vet_id ? (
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
                      Doctor Name
                    </Text>
                  ) : null}
                  <SelectDropdown
                    data={doctors}
                    onSelect={selectedItem => {
                      formik.setFieldValue('doctor', selectedItem.name);
                      formik.setFieldValue('vet_id', selectedItem.id);
                    }}
                    defaultButtonText="Select doctor"
                    buttonTextAfterSelection={selectedItem => selectedItem.name}
                    rowTextForSelection={item => item.name}
                    buttonStyle={
                      formik.values.vet_id
                        ? styles.dropdown1BtnStyle
                        : styles.dropdown2BtnStyle
                    }
                    buttonTextStyle={styles.dropdown1BtnTxtStyle}
                    renderDropdownIcon={isOpened => (
                      <FontAwesome
                        name={isOpened ? 'chevron-up' : 'chevron-down'}
                        color="#444"
                        size={18}
                      />
                    )}
                    dropdownIconPosition="right"
                    renderCustomizedButtonChild={() => (
                      <Text style={styles.dropdownText}>
                        {formik.values.doctor || 'Select Doctor'}
                      </Text>
                    )}
                    dropdownStyle={styles.dropdown1DropdownStyle}
                    rowStyle={styles.dropdown1RowStyle}
                    rowTextStyle={styles.dropdown1RowTxtStyle}
                    disabled={webAdminRole?.toLocaleLowerCase() === 'doctor'}
                  />
                </View>
              </>
            )}
          {/* {caseType !== 'Dairy Farm Visit' &&
            conversation?.message_type !== 'Direct Treatment' &&
            ((conversation?.message_type === 'General Enquiry' &&
              generalData) ||
              conversation?.message_type !== 'General Enquiry') && (
              <>
                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.message !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Diseases/Problem"
                  onChangeText={formik.handleChange('message')}
                  value={formik.values.message}
                  style={styles.input}
                  disabled
                  error={formik.touched.message && !!formik.errors.message}
                />
                {formik.touched.message && formik.errors.message && (
                  <Text style={styles.errorText}>{formik.errors.message}</Text>
                )}
              </>
            )} */}
          {conversation?.message_type !== 'General Enquiry' && (
            <>
              <TextInput
                mode="outlined"
                outlineColor={
                  formik.values.ConsultationTime !== '' ? 'lightgreen' : 'red'
                }
                activeOutlineColor="green"
                label="Consultation Time (Minutes)"
                onChangeText={formik.handleChange('ConsultationTime')}
                value={formik.values.ConsultationTime}
                keyboardType="numeric"
                style={styles.input}
                error={
                  formik.touched.ConsultationTime &&
                  !!formik.errors.ConsultationTime
                }
                editable={webAdminRole?.toLocaleLowerCase() !== 'doctor'}
              />
              {formik.touched.ConsultationTime &&
                formik.errors.ConsultationTime && (
                  <Text style={styles.errorText}>
                    {formik.errors.ConsultationTime}
                  </Text>
                )}

              <View style={styles.dropdownView}>
                {formik.values.prescriptions ? (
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
                    Prescriptions
                  </Text>
                ) : null}
                <SelectDropdown
                  data={prescriptions}
                  onSelect={selectedItem =>
                    formik.setFieldValue('prescriptions', selectedItem.value)
                  }
                  defaultButtonText="Prescription Type"
                  buttonTextAfterSelection={selectedItem => selectedItem.name}
                  rowTextForSelection={item => item.name}
                  buttonStyle={
                    formik.values.prescriptions
                      ? styles.dropdown1BtnStyle
                      : styles.dropdown2BtnStyle
                  }
                  buttonTextStyle={styles.dropdown1BtnTxtStyle}
                  renderDropdownIcon={isOpened => (
                    <FontAwesome
                      name={isOpened ? 'chevron-up' : 'chevron-down'}
                      color="#444"
                      size={18}
                    />
                  )}
                  dropdownIconPosition="right"
                  renderCustomizedButtonChild={() => (
                    <Text style={styles.dropdownText}>
                      {formik.values.prescriptions || 'Prescription Type'}
                    </Text>
                  )}
                  disabled={webAdminRole?.toLocaleLowerCase() === 'doctor'}
                  dropdownStyle={styles.dropdown1DropdownStyle}
                  rowStyle={styles.dropdown1RowStyle}
                  rowTextStyle={styles.dropdown1RowTxtStyle}
                />
                {formik.touched.prescriptions &&
                  formik.errors.prescriptions && (
                    <Text style={styles.errorText}>
                      {formik.errors.prescriptions}
                    </Text>
                  )}
              </View>
              {formik.values?.prescriptions === 'EVM' && (
                <View style={styles.prescripGrp}>
                  {presObj.map((prescs, index) => {
                    const selectedMedicines = presObj
                      .map((p, i) => (i !== index ? p.medicine_name : null))
                      .filter(Boolean);

                    const disabledIndexes = medicines
                      .map((item, idx) =>
                        selectedMedicines.includes(item.medicine_name)
                          ? idx
                          : null,
                      )
                      .filter(idx => idx !== null);

                    return (
                      <View key={index}>
                        <View style={styles.prescrib_qty}>
                          {formik.values.madicines ? (
                            <Text
                              style={{
                                position: 'absolute',
                                left: 15,
                                top: -20,
                                fontSize: 14,
                                color: 'gray',
                                backgroundColor: 'white',
                                paddingHorizontal: 4,
                                zIndex: 1,
                              }}>
                              Medicine Name
                            </Text>
                          ) : null}
                          <SelectDropdown
                            data={medicines}
                            onSelect={selectedItem => {
                              const alreadySelected =
                                selectedMedicines.includes(
                                  selectedItem.medicine_name,
                                );
                              if (alreadySelected) {
                                Alert.alert(
                                  'Duplicate',
                                  'This medicine is already selected.',
                                );
                                return;
                              }
                              handleMedicineChanges(
                                index,
                                'medicine_name',
                                selectedItem,
                              );
                            }}
                            defaultButtonText="Select Medicine"
                            buttonTextAfterSelection={selectedItem =>
                              selectedItem.medicine_name
                            }
                            disabled={
                              webAdminRole?.toLocaleLowerCase() === 'doctor'
                            }
                            rowTextForSelection={item => item.medicine_name}
                            renderCustomizedButtonChild={selectedItem => {
                              return (
                                <View style={{ padding: 10, height: 60 }}>
                                  <Text>
                                    {selectedItem?.medicine_name ||
                                      prescs.medicine_name ||
                                      'Medicine Name'}
                                  </Text>
                                </View>
                              );
                            }}
                            renderCustomizedRowChild={(item, index) => {
                              const isDisabled = selectedMedicines.includes(
                                item.medicine_name,
                              );
                              return (
                                <View
                                  style={{
                                    paddingVertical: 10,
                                    paddingHorizontal: 15,
                                    backgroundColor: '#fff',
                                    opacity: isDisabled ? 0.4 : 1,
                                  }}>
                                  <Text
                                    style={{
                                      color: isDisabled ? 'gray' : 'black',
                                      fontSize: 16,
                                    }}>
                                    {item.medicine_name}
                                  </Text>
                                </View>
                              );
                            }}
                            buttonStyle={
                              prescs.medicine_name
                                ? styles.dropdownMedicine1BtnStyle
                                : styles.dropdownMedicine2BtnStyle
                            }
                            buttonTextStyle={styles.dropdown1BtnTxtStyle}
                            renderDropdownIcon={isOpened => (
                              <FontAwesome
                                name={isOpened ? 'chevron-up' : 'chevron-down'}
                                color="#444"
                                size={18}
                              />
                            )}
                            dropdownIconPosition="right"
                            dropdownStyle={{ width: '60%', marginTop: 10 }}
                            rowStyle={styles.dropdown1RowStyle}
                            rowTextStyle={styles.dropdown1RowTxtStyle}
                          // disabledIndexs={disabledIndexes}
                          />

                          <TextInput
                            mode="outlined"
                            outlineColor={
                              prescs.qty !== '' ? 'lightgreen' : 'red'
                            }
                            activeOutlineColor="green"
                            label="Quantity"
                            onChangeText={text =>
                              handleQtyChanges(index, 'qty', text)
                            }
                            value={prescs.qty}
                            maxLength={3}
                            style={styles.qty}
                            keyboardType="numeric"
                            editable={
                              webAdminRole?.toLocaleLowerCase() !== 'doctor'
                            }
                          />

                          <View style={styles.cancelMorePres}>
                            {index > 0 && (
                              <TouchableOpacity
                                onPress={() => removeMorePrescrib(index)}>
                                <AntDesign
                                  name="closecircle"
                                  size={30}
                                  color="red"
                                />
                              </TouchableOpacity>
                            )}
                          </View>

                          <View>
                            <TouchableOpacity
                              onPress={addMorePrescrib}
                              style={
                                index < 1
                                  ? [styles.addMorePres, { right: 40 }]
                                  : styles.addMorePres
                              }>
                              <AntDesign
                                name="pluscircle"
                                size={30}
                                color="green"
                              />
                            </TouchableOpacity>
                          </View>
                        </View>
                      </View>
                    );
                  })}
                </View>
              )}
            </>
          )}
          {/* {(userDetails?.message_type === 'Dairy Farm Visit' ||
            userDetails?.message_type === 'Consultation' ||
            userDetails?.message_type === 'Direct Treatment' ||
            userDetails?.message_type === 'DFV Followup' ||
            userDetails?.message_type === 'DT Followup')
            ||
           userDetails?.message_type?.endsWith('Followup')
            && (
              <TextInput
                mode="outlined"
                outlineColor={
                  formik.values.order_id !== '' ? 'lightgreen' : 'red'
                }
                activeOutlineColor="green"
                label="Order Id"
                onChangeText={formik.handleChange('order_id')}
                value={formik.values.order_id}
                keyboardType="numeric"
                style={styles.input}
              />
            )} */}

          {(userDetails?.message_type === 'Dairy Farm Visit' ||
            userDetails?.message_type === 'DFV Followup' ||
            userDetails?.message_type === 'Consultation' ||
            userDetails?.message_type === 'Direct Treatment' ||
            userDetails?.message_type === 'Mobile BT Treatment' ||
            userDetails?.message_type === 'DT Followup' ||
            userDetails?.message_type?.endsWith('Followup')) && (
              <>
                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.milk_litres !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Diseased Animal Milk Production"
                  onChangeText={formik.handleChange('milk_litres')}
                  onBlur={formik.handleBlur('milk_litres')}
                  value={formik.values.milk_litres.toString()}
                  keyboardType="numeric"
                  style={styles.input}
                />

                <TextInput
                  mode="outlined"
                  outlineColor={
                    formik.values.alt_treat_cost !== '' ? 'lightgreen' : 'red'
                  }
                  activeOutlineColor="green"
                  label="Regular Treatment cost"
                  onChangeText={formik.handleChange('alt_treat_cost')}
                  onBlur={formik.handleBlur('alt_treat_cost')}
                  value={formik.values.alt_treat_cost.toString()}
                  keyboardType="numeric"
                  style={styles.input}
                />
                {/* <View style={styles.dropdownView}>
                <Dropdown
                  style={
                    formik.values.case_no
                      ? styles.dropdown1BtnStyle
                      : styles.dropdown2BtnStyle
                  }
                  placeholderStyle={{
                    ...styles.dropdown1BtnTxtStyle,
                    paddingLeft: 10,
                  }}
                  selectedTextStyle={{
                    ...styles.dropdown1BtnTxtStyle,
                    paddingLeft: 10,
                  }}
                  inputSearchStyle={{color: 'black'}}
                  iconStyle={{
                    width: 32,
                    height: 34,
                    tintColor: '#000',
                  }}
                  data={solutions}
                  search
                  maxHeight={300}
                  labelField="label"
                  valueField="value"
                  placeholder="Tentative Diagnosis"
                  searchPlaceholder="Search..."
                  value={formik.values.case_name}
                  onChange={item => {
                    formik.setFieldValue('case_name', item.label);
                    formik.setFieldValue('case_no', item.value);
                  }}
                  renderItem={item => (
                    <View style={{padding: 10}}>
                      <Text style={{color: 'black', fontSize: 16}}>
                        {item.label}
                      </Text>
                    </View>
                  )}
                />
              </View> */}
                {conversation?.message_type !== 'General Enquiry' && (
                  <>
                    {/* <View style={styles.dropdownView}>
                    {formik.values.case_name ? (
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
                        Tentative Diagnosis
                      </Text>
                    ) : null}
                    <SelectDropdown
                      // data={solutions}
                      // onSelect={selectedItem => {
                      //   formik.setFieldValue('case_name', selectedItem.label);
                      //   formik.setFieldValue('case_no', selectedItem.value);
                      // }}
                      defaultButtonText="Tentative Diagnosis"
                      buttonTextAfterSelection={selectedItem =>
                        selectedItem.label
                      }
                      rowTextForSelection={item => item.label}
                      renderCustomizedButtonChild={selectedItem => (
                        <View>
                          <Text style={{color: 'black', paddingLeft: 7}}>
                            {[
                              formik.values.case_name || 'Tentative Diagnosis',
                            ].join(' ,')}
                          </Text>
                        </View>
                      )}
                      buttonStyle={
                        formik.values.case_name
                          ? styles.dropdown2BtnStylee
                          : styles.dropdown2BtnStylee
                      }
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
                      disabled={!!formik.values.case_name}
                    />

                    {/* )} */}
                    {/* </View>  */}
                    <View style={styles.dropdownView}>
                      {formik.values.case_status ? (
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
                        data={STATUS_CASE}
                        onSelect={selectedItem => {
                          formik.setFieldValue('case_status', selectedItem.label);
                        }}
                        defaultButtonText="Status of the case"
                        buttonTextAfterSelection={selectedItem =>
                          selectedItem.label
                        }
                        rowTextForSelection={item => item.label}
                        renderCustomizedButtonChild={selectedItem => (
                          <View>
                            <Text style={{ color: 'black', paddingLeft: 7 }}>
                              {formik.values.case_status || 'Status of the case'}
                            </Text>
                          </View>
                        )}
                        buttonStyle={
                          formik.values.case_status
                            ? styles.dropdown1BtnStyle
                            : styles.dropdown2BtnStyle
                        }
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

                      // disabled={!!Editcase.isDealEdit}
                      />

                      {/* )} */}
                    </View>
                    <View style={{ padding: 10 }}>
                      {formik?.values?.recovered_at && (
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
                            formik.values.case_status === RECOVERY_DATE
                              ? 'green'
                              : '#ccc',
                          borderRadius: 8,
                          flexDirection: 'row',
                          alignItems: 'center',
                          paddingHorizontal: 10,
                          backgroundColor: '#fff',
                        }}>
                        <TextInput
                          style={{
                            color: '#000',
                            backgroundColor: '#fff',
                            flex: 1,
                          }}
                          underlineColor="transparent"
                          activeUnderlineColor="transparent"
                          outlineColor="transparent"
                          activeOutlineColor="transparent"
                          placeholder="Select Recovery Date"
                          keyboardType="numeric"
                          value={
                            formik.values.recovered_at
                              ? moment(formik.values.recovered_at).format(
                                'DD-MM-YYYY',
                              )
                              : ''
                          }
                          disabled={formik.values.case_status !== RECOVERY_DATE}
                          onChangeText={txt => {
                            const formatted = txt.replace(/[^0-9-]/g, '');

                            if (formatted.length === 10) {
                              const typed = moment(formatted, 'DD-MM-YYYY', true);
                              const createdAt = moment(
                                conversation?.messages[0]?.createdAt,
                              );

                              const backendFormat = typed.format('YYYY-MM-DD');
                              formik.setFieldValue('recovered_at', backendFormat);
                            }
                          }}
                        />

                        <TouchableOpacity
                          onPress={() => {
                            if (formik.values.case_status === RECOVERY_DATE) {
                              showFromDatePicker();
                            }
                          }}
                          disabled={formik.values.case_status !== RECOVERY_DATE}>
                          <FontAwesome
                            name="calendar"
                            size={22}
                            color={
                              formik.values.case_status === RECOVERY_DATE
                                ? 'green'
                                : 'gray'
                            }
                          />
                        </TouchableOpacity>
                      </View>

                      <DateTimePickerModal
                        isVisible={fromDatePickerVisible}
                        mode="date"
                        date={date}
                        maximumDate={new Date()}
                        onConfirm={handleFromDate}
                        onCancel={hideFromDatePicker}
                        minimumDate={moment(
                          conversation?.messages[0]?.createdAt,
                        ).toDate()}
                      />
                    </View>
                  </>
                )}
              </>
            )}
        </>
      )}
      {((conversation?.message_type === 'General Enquiry' && generalData) ||
        conversation?.message_type !== 'General Enquiry') && (
          <TextInput
            multiline
            scrollEnabled={true}
            mode="outlined"
            editable={true}
            showSoftInputOnFocus={false}
            label="View Comments"
            value={formik.values.cro_comments}
            onChangeText={formik.handleChange('cro_comments')}
            style={[
              styles.input,
              {
                height: 100,
                backgroundColor: '#f5f5f5',
                // color:'gray'
              },
            ]}
            underlineColor="transparent"
            activeUnderlineColor="transparent"
            outlineColor="gray"
            activeOutlineColor="transparent"
            contentContainerStyle={{ flexGrow: 1 }}
            placeholder="Add Comments"
          />
        )}
      {(formik.values.case_type === 'Farm Visit' ||
        formik.values.source === 'cluster' ||
        formik.values.source === 'Cluster') && (
          <>
            <Text
              style={{
                fontSize: 17,
                textAlign: 'left',
                marginLeft: 10,
                fontWeight: '500',
                marginTop: 12,
              }}>
              Photos of the treated animal
            </Text>
            <View style={styles.containerImg}>
              {photos.map(photo => (
                <View key={photo.stage} style={styles.card}>
                  {/* Upload Button */}
                  <TouchableOpacity
                    style={styles.uploadButton}
                    onPress={() => handleUploadPhoto(photo.stage)}>
                    <Text style={styles.photos}>
                      {photo.stage.charAt(0).toUpperCase() + photo.stage.slice(1)}
                    </Text>
                  </TouchableOpacity>

                  {photo.imageUrl ? (
                    <View style={styles.imageWrapper}>
                      <TouchableOpacity
                        onPress={() => handleUploadPhoto(photo.stage)}>
                        <Image
                          source={{ uri: photo.imageUrl }}
                          style={styles.image}
                          resizeMode="contain"
                        />
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={styles.image}
                      onPress={() => handleUploadPhoto(photo.stage)}>
                      <Text
                        style={{
                          textAlign: 'center',

                          marginTop: 30,
                          fontSize: 13,
                          fontWeight: '600',
                          color: '#1565c0',
                          fontStyle: 'italic',
                        }}>
                        Select Image
                        {/* {photo.stage.charAt(0).toUpperCase() +
                        photo.stage.slice(1)}{' '} */}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
            {viewerImage && (
              <ImageViewing
                images={[{ uri: viewerImage }]}
                imageIndex={0}
                visible={viewerVisible}
                onRequestClose={() => setViewerVisible(false)}
              />
            )}
          </>
        )}
      {webAdminRole?.toLocaleLowerCase() !== 'doctor' && (
        <TouchableOpacity
          style={[styles.button, isLoading.submit && styles.buttonDisabled]}
          onPress={formik.handleSubmit}
          disabled={isLoading.submit}>
          <Text style={styles.buttonText}>
            {userDetails?.id ? 'SAVE' : 'SAVE'}
          </Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  dropdownMedicine1BtnStyle: {
    width: '60%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'lightgreen',
  },
  dropdownMedicine2BtnStyle: {
    width: '60%',
    height: 50,
    backgroundColor: '#FFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'red',
  },
  header: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  input: {
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: Color?.primary || 'green',
    padding: 12,
    borderRadius: 5,
    alignItems: 'center',
    marginTop: 40,
    // marginBottom: 20,
    width: 180,
    alignSelf: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
  photos: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1565c0',
    marginBottom: -16,
    textAlign: 'center',
  },
  errorText: {
    fontSize: 14,
    color: 'red',
    marginBottom: 10,
  },
  loadingText: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
  },
  dropdownView: {
    marginVertical: 10,
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99,
    transform: [{ scale: 1 }],
    marginBottom: 230,
  },
  dropdown1BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'lightgreen',
  },
  dropdown2BtnStyle: {
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 5,
    borderWidth: 1,
    borderColor: 'red',
  },
  dropdown2BtnStylee: {
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 5,
    borderWidth: 1,
    opacity: 0.5,

    borderColor: 'gray',
  },
  dropdown1BtnTxtStyle: {
    textAlign: 'left',
    fontSize: 16,
    padding: 5,
  },
  dropdown1DropdownStyle: {
    backgroundColor: '#fff',
  },
  dropdown1RowStyle: {
    backgroundColor: '#fff',
    borderBottomColor: '#ccc',
    height: 57,
  },
  dropdown1RowTxtStyle: {
    textAlign: 'left',
    fontSize: 16,
  },
  dropdownText: {
    color: 'black',
    paddingLeft: 7,
  },
  prescrib_qty: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    height: 40,
    marginTop: 10,
  },
  qty: {
    backgroundColor: '#fff',
    width: '33%',
    marginLeft: 20,
  },
  cancelMorePres: {
    position: 'relative',
    right: 19,
    bottom: 10,
  },
  addMorePres: {
    marginLeft: 20,
    marginBottom: 10,
    marginTop: -10,
  },
  prescripGrp: {
    marginVertical: 10,
  },
  card: {
    alignItems: 'center',
    // width: 122,
    // display: 'flex',
    justifyContent: 'space-between',
    alignContent: 'space-between',
    marginLeft: -3,
    paddingHorizontl: 1,

    marginRight: -5,
  },
  uploadButton: {
    // backgroundColor: 'lightgreen',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 10,
    marginBottom: 10,
    // marginTop: 10,
    width: 100,
    color: 'blue',
    // marginLeft: -7,
    // paddingRight: 7
  },
  image: {
    width: 90,
    height: 90,
    borderRadius: 10,
    borderColor: 'green',
    borderWidth: 1,
  },
  imageWrapper: {
    position: 'relative',
    top: 10,
    // left: 2,
    marginBottom: 10,

    justifyContent: 'space-evenly',
    // alignContent: 'space-between',
    marginLeft: -3,
    paddingHorizontal: 1,
    // marginRight: -5,
  },
  containerImg: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    marginTop: 20,
    paddingHorizontal: 5,
    color: '#fff',
  },
});

export default EditPage;
