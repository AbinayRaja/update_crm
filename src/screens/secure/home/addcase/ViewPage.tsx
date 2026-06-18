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
  Linking,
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
import { Closecomplete, ClosecompleteAdmin, Admin, Cro } from '../chat/Chatusers';
import Ionicons from 'react-native-vector-icons/MaterialIcons';
import {
  BREED_TYPES,
  DUNG,
  FEED_INTAKE,
  MESSAGES,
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
import ImageViewing from 'react-native-image-viewing'; // Add this import
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { layouts } from '../../../../navigation';
import { values } from 'lodash';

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

interface ViewPageProps {
  componentId: string;
  ViewPage: {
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

const ViewPage: React.FC<ViewPageProps> = ({ componentId, ViewPage }) => {
  const { userDetails, webAdminRole } = ViewPage;

  const [isLoading, setIsLoading] = useState({
    data: false,
    submit: false,
  });
  const [userId, setUserId] = useState(userDetails?.user_id || 0);
  const [caseType, setCaseType] = useState('');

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
  const [isDoctorConsulted, setIsDoctorConsulted] = useState(false);
  const [isDoctorTreatment, setIsDoctorTreatment] = useState(false);

  const [viewerVisible, setViewerVisible] = useState(false);
  const [viewerImage, setViewerImage] = useState<string | null>(null);

  const [prescriptions] = useState<Prescription[]>([
    { name: 'Yourfarm medicines (EVM)', value: 'EVM' },
    { name: 'Home Remedy', value: 'Home Remedy' },
    // {name: 'Allopathy', value: 'Allopathy'},
  ]);
  const [solutions, setSolutions] = useState([]);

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

  const EditCaseOption = [
    'WhatsApp Bot',
    'Mobile App Bot',

    // 'Dairy Farm Visit',
    // 'DT Followup',
    // 'Direct Treatment',
    // 'Consultation',
    // 'Mobile BT Treatment',
    // 'HMR Followup',
    // 'Prospect Followup',
  ];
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
      case_type: '',
      cattle_name: 'Cattle',
      cattle_type: 'Cattle',
      message: '',
      cro_comments: '',
      mobile_no: userDetails?.mobile_no?.replace('+91', '') || '',
      name: '',
      pincode: '',
      location: '',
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
      img_during_url: '',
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
      medicine_name: '',
      qty: '',
      conversation_id: 0,
    },

    context: { caseType },
    enableReinitialize: true,
  });

  const fetchUserIdAndData = async () => {
    if (!userDetails?.mobile_no) {
      ToastAndroid.show('No mobile number provided', ToastAndroid.SHORT);
      return;
    }

    setLoading('data', true);
    try {
      let mobileNo = userDetails?.mobile_no || '';
      if (mobileNo.startsWith('+91')) {
        mobileNo = mobileNo.replace('+91', '');
      }
      if (mobileNo && /^[6-9][0-9]{9}$/.test(mobileNo)) {
        const userResponse = await http.get(`/v1/users/mobile/+91${mobileNo}`);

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
  // useEffect(() => {
  //   fetchUserIdAndData();
  // }, []);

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

        setConversation(convResponse);

        if (convResponse) {
          const doctor = doctors.find(doc => doc.id === convResponse?.vet_id);
          const medicines = convResponse?.prescription_obj?.medicines || [];
          const medicineNames = medicines.map(med => ({
            medicine_name: med?.medicine_name || '',
            qty: (med.qty ?? 1).toString(),
            rate: med.rate ?? 0,
            id: med.id ?? 0,
          }));

          const firstMedicine = medicineNames.map(e => e);

          const medicinesArray = firstMedicine.map(item => ({
            medicine_name: item.medicine_name,
            qty: item.qty.toString(),
            rate: item.rate,
            id: item.id,
          }));

          formik.setValues(prev => ({
            ...prev,
            conversation_id: convResponse?.id || 0,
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
            case_type: convResponse?.case_type || '',
            medicines: medicinesArray,
            // medicine_name: medicineNames?.medicine_name || '',
            // qty: medicineNames?.qty?.toString() || '',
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
            // setPresObj(
            //   convResponse.prescription_obj.medicines.map(med => ({
            //     medicine_name: med.medicine_name || '',
            //     qty: med.qty?.toString() || '1',
            //     rate: med.rate || 0,
            //     id: med.id || 0,
            //   })),
            // );
          }
        }
        setLoading('data', false);
      } catch (error) {
        console.error('Error fetching conversation:', error);
      }
    };

    fetchConversation();
    fetchUserIdAndData();
  }, [doctors, cattleTypes]);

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

  const formatCroComments = formik.values.cro_comments.replace(
    /(\d{2})\/(\d{2})\/(\d{4}),.*/,
    '$2/$1/$3',
  );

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
    const response = await launchImageLibrary(options);
    if (response.didCancel || response.errorCode) {
      ToastAndroid.show('Gallery operation cancelled', ToastAndroid.SHORT);
      return;
    }
    setPhoto(stage, response);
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

  useEffect(() => {
    getCattleTypes();
    getSolution();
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

  if (!userDetails) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No case details available</Text>
      </View>
    );
  }

  useEffect(() => {
    const setupTopBarButtons = async () => {
      const MaterialIcons =
        require('react-native-vector-icons/MaterialIcons').default;

      const callIcon = await MaterialIcons.getImageSource('call', 22, 'white');

      // let buttons = [
      //   {
      //     id: 'dialler',
      //     icon: callIcon,
      //     color: 'white',
      //     showAsAction: 'always',
      //   },
      // ];
      let buttons = [
        {
          id: 'dialler',
          icon: callIcon,
          color: 'white',
          showAsAction: 'always',
        },
      ];

      if (
        webAdminRole === 'Cro' ||
        // webAdminRole === 'FSO' ||
        webAdminRole === 'CRM'
        // webAdminRole === 'SM'
      ) {
        buttons.push(
          ...(webAdminRole === 'CRM'
            ? [
              // {
              //   id: ComponentIds.caseClosed,
              //   text: 'Close Case',
              //   color: Color.darkColor,
              //   showAsAction: 'never',
              // },
            ]
            : []),
          // {
          //   id: ComponentIds.reminderClose,
          //   text: 'Close Reminder',
          //   color: Color.darkColor,
          //   showAsAction: 'never',
          // },
          {
            id: ComponentIds.caseClosed,
            text: 'Close Case',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: ComponentIds.Amount,
            text: 'Add Revenue',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: 'VIEW_CHAT_BUTTON',
            text: 'View Chat',
            color: 'white',
            showAsAction: 'never',
          },
          {
            id: ComponentIds.sendSolution,
            text: 'Send Solution',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: ComponentIds.gotoUser,
            text: 'View User',
            color: 'white',
            showAsAction: 'never',
          },
        );
      }

      buttons.push({
        id: ComponentIds.CommentType,
        text: 'Add Comments',
        color: Color.darkColor,
        showAsAction: 'never',
      });

      if (
        webAdminRole === 'Cro' ||
        webAdminRole === 'CRM'
        // webAdminRole === 'SM'
        // webAdminRole === 'FSO'
      ) {
        buttons.push(
          // CRM-only
          ...(webAdminRole === 'CRM'
            ? [
              // {
              //   id: ComponentIds.solutionId,
              //   text: 'Mark as Solution',
              //   color: Color.darkColor,
              //   showAsAction: 'never',
              // },
              // {
              //   id: ComponentIds.BackMessageType,
              //   text: 'Previous State',
              //   color: Color.darkColor,
              //   showAsAction: 'never',
              // },
              // {
              //   id: ComponentIds.caseCompleted,
              //   text: 'Case Completed',
              //   color: Color.darkColor,
              //   showAsAction: 'never',
              // },
              // {
              //   id: ComponentIds.caseClosed,
              //   text: 'Close Case',
              //   color: Color.darkColor,
              //   showAsAction: 'never',
              // },
            ]
            : []),
          // {
          //   id: ComponentIds.reminderClose,
          //   text: 'Close Reminder',
          //   color: Color.darkColor,
          //   showAsAction: 'never',
          // },

          {
            id: ComponentIds.CommentType,
            text: 'Add Comments',
            color: Color.darkColor,
            showAsAction: 'never',
          },

          {
            id: ComponentIds.Amount,
            text: 'Add Revenue',
            color: Color.darkColor,
            showAsAction: 'never',
          },

          {
            id: ComponentIds.sendSolution,
            text: 'Send Solution',
            color: Color.darkColor,
            showAsAction: 'never',
          },
          {
            id: ComponentIds.gotoUser,
            text: 'View User',
            color: 'white',
            showAsAction: 'never',
          },
        );
      }

      buttons.push(
        {
          id: 'VIEW_CHAT_BUTTON',
          text: 'View Chat',
          color: 'white',
          showAsAction: 'never',
        },
        {
          id: ComponentIds.gotoUser,
          text: 'View User',
          color: 'white',
          showAsAction: 'never',
        },
        ...(!EditCaseOption.includes(
          // userDetails?.message_type ||
          userDetails?.case_type ||
          // userDetails?.message_type?.endsWith('Followup') ||

          '',
        )
          ? [
            {
              id: 'EDIT_CASE_BUTTON',
              text: 'Edit Case',
              color: 'white',
              showAsAction: 'never',
            },
          ]
          : []),
      );

      Navigation.mergeOptions(componentId, {
        topBar: {
          rightButtons: buttons,
          rightButtonColor: 'white',
        },
      });
    };

    setupTopBarButtons();
    const openChatWithModal = modalType => {
      const chatLayout = require('../../../../navigation/layouts').ChatDetail;
      chatLayout.component.passProps = {
        ChatDetail: userDetails,
        gotoUser,
        autoOpenModal: modalType,
      };
      Navigation.push(componentId, chatLayout);
    };

    const listener =
      Navigation.events().registerNavigationButtonPressedListener(
        ({ buttonId }) => {
          switch (buttonId) {
            case 'dialler':
              const phone = userDetails?.mobile_no?.replace('+91', '') || '';
              if (phone) {
                const phoneNumber =
                  Platform.OS === 'android'
                    ? `tel:${phone}`
                    : `telprompt:${phone}`;
                Linking.openURL(phoneNumber).catch(() =>
                  ToastAndroid.show(
                    'Unable to make a call',
                    ToastAndroid.SHORT,
                  ),
                );
              } else {
                ToastAndroid.show('No phone number', ToastAndroid.SHORT);
              }
              break;

            case ComponentIds.gotoUser:
            case 'gotoUser':
              gotoUser(userDetails?.mobile_no);
              break;

            case ComponentIds.CommentType:
              openChatWithModal('comment');
              break;

            case ComponentIds.Amount:
              openChatWithModal('amount');
              break;

            case ComponentIds.caseCompleted:
              openChatWithModal('caseCompleted');
              break;

            case ComponentIds.sendSolution:
              openChatWithModal('sendSolution');
              break;

            case ComponentIds.solutionId:
              openChatWithModal('solution');
              break;

            case ComponentIds.BackMessageType:
              openChatWithModal('backMessage');
              break;

            case ComponentIds.caseClosed:
              openChatWithModal('caseClosed');
              break;

            case ComponentIds.reminderClose:
              openChatWithModal('reminderClose');
              break;

            case 'VIEW_CHAT_BUTTON':
              const normalChat = layouts.ChatDetail;
              normalChat.component.options.topBar.title.text =
                userDetails?.mobile_no || 'Chat';
              normalChat.component.options.topBar.subtitle.text = `Case.No: ${userDetails?.id}`;
              normalChat.component.passProps = {
                ChatDetail: userDetails,
                gotoUser,
              };
              Navigation.push(componentId, normalChat);
              break;

            case 'EDIT_CASE_BUTTON':
              const editLayout = layouts.EditPage;
              editLayout.component.passProps = {
                EditPage: { isDeal: false, webAdminRole, userDetails },
              };
              editLayout.component.options.topBar.title.text = `Edit Case: ${userDetails?.id}`;
              Navigation.push(componentId, editLayout);
              break;
          }
        },
      );

    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!conversation?.message_type || !componentId) {
      return;
    }

    const message_type = conversation.message_type;

    Promise.all([Ionicons.getImageSource('call', 22, 'white')]).then(
      ([callIcon]) => {
        let optionsFn;

        if (
          message_type.includes('Completed') ||
          message_type === MESSAGES?.caseClosed
        ) {
          if (webAdminRole?.toLowerCase() === 'admin') {
            ClosecompleteAdmin(componentId);
          } else {
            Closecomplete(componentId);
          }
        }
        // else if (webAdminRole?.toLowerCase() === 'admin') {
        //   Admin(componentId, message_type);
        // } else if (webAdminRole?.toLowerCase() === 'cro' || webAdminRole?.toLowerCase() === 'fso' ) {
        //   Cro(componentId, message_type);
        // } else {
        //   Closecomplete(componentId);
        // }
      },
    );

    return () => {
      Navigation.mergeOptions(componentId, {
        topBar: { rightButtons: [] },
      });
    };
  }, [conversation?.message_type, webAdminRole, componentId]);

  const gotoUser = (mobile_no: string) => {
    const userLayout: any = layouts.UserDetail;
    userLayout.component.options.topBar.subtitle.text = mobile_no;

    http
      .get(`/v1/users/mobile/${mobile_no}`)
      .then((response: any) => {
        userLayout.component.options.topBar.title.text = response.name;
        userLayout.component.passProps = { UserDetail: response };
        Navigation.push(componentId, userLayout);
      })
      .catch(() => {
        ToastAndroid.show('Failed to fetch user details', ToastAndroid.SHORT);
      });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {isLoading.data ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={Color.primaryLoader || 'green'}
          />
          <Text style={styles.loadingText}>Loading data...</Text>
        </View>
      ) : (
        <>
          {/* USER DETAILS CARD */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>USER DETAILS</Text>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Phone:</Text>
              <Text style={styles.cardValue}>{userDetails?.mobile_no}</Text>
            </View>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Name:</Text>
              <Text style={styles.cardValue}>{formik.values.name}</Text>
            </View>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Pincode:</Text>
              <Text style={styles.cardValue}>{formik.values.pincode}</Text>
            </View>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Location:</Text>
              <Text style={styles.cardValue}>{formik.values.location}</Text>
            </View>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Age:</Text>
              <Text style={styles.cardValue}>{formik.values.age}</Text>
            </View>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Gender:</Text>
              <Text style={styles.cardValue}>{formik.values.gender}</Text>
            </View>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Dairy Industry:</Text>
              <Text style={styles.cardValue}>
                {companies.find(c => c.id === dairyName)?.company_name || ''}
              </Text>
            </View>
          </View>

          {/* FARM DETAILS CARD */}
          {conversation?.message_type !== 'Deal' && farmData && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>FARM DETAILS</Text>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Land Size:</Text>
                <Text style={styles.cardValue}>
                  {farmData.total_land_size || '0'} acres
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Cows:</Text>
                <Text style={styles.cardValue}>{farmData.cows || '0'}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Cow Calf:</Text>
                <Text style={styles.cardValue}>{farmData.cow_calf || '0'}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Cow Heifer:</Text>
                <Text style={styles.cardValue}>
                  {farmData.cow_heifer || '0'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Milching Cows:</Text>
                <Text style={styles.cardValue}>
                  {farmData.milching_cows || '0'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Dry Cows:</Text>
                <Text style={styles.cardValue}>{farmData.dry_cows || '0'}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Buffalo Calf:</Text>
                <Text style={styles.cardValue}>
                  {farmData.baffalo_calf || '0'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Buffalo:</Text>
                <Text style={styles.cardValue}>{farmData.buffalo || '0'}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Goats:</Text>
                <Text style={styles.cardValue}>{farmData.goats || '0'}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Sheep:</Text>
                <Text style={styles.cardValue}>{farmData.sheeps || '0'}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Poultry:</Text>
                <Text style={styles.cardValue}>{farmData.poultry || '0'}</Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Pets:</Text>
                <Text style={styles.cardValue}>{farmData.pets || '0'}</Text>
              </View>
            </View>
          )}

          {/* CLINICAL DATA CARD */}
          {conversation?.message_type !== 'General Enquiry' && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>CLINICAL DATA</Text>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Cattle Type:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.cattle_type || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Breed:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.breed || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Age:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.years ? `${formik.values.years} years` : ''}
                  {formik.values.months
                    ? ` ${formik.values.months} months`
                    : ''}
                  {!formik.values.years && !formik.values.months && '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Num Calvings:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.num_calvings || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Calving History:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.calving_history || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Sex:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.sex || '--'}
                </Text>
              </View>

              <Text style={[styles.cardTitle, { marginTop: 15, fontSize: 15 }]}>
                ANIMAL SIGNS
              </Text>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Feed Intake:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.feed_intake || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Water Intake:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.water_intake || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Dung:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.dung || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Urine:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.urine || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Posture:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.posture || '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Illness Duration:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.weeks ? `${formik.values.weeks} weeks` : ''}
                  {formik.values.days ? ` ${formik.values.days} days` : ''}
                  {!formik.values.weeks && !formik.values.days && '--'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Medical Shop:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.medical_shop_treatment || 'No'}
                </Text>
              </View>
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Doctor Treated:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.doctor_treatment || 'No'}
                </Text>
              </View>
            </View>
          )}

          {/* CASE DETAILS + TREATMENT & OUTCOME + MEDICINES */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>CASE DETAILS </Text>
            {formik.values.case_type ? (
              <View style={styles.tagBox}>
                <Text style={styles.tagText}>{formik.values.case_type}</Text>

                {/* <Text style={styles.tagText}>Farm Visit</Text> */}
              </View>
            ) : null}

            {/* Source & Doctor */}
            {caseType !== 'Dairy Farm Visit' && (
              <>
                <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>Source:</Text>
                  <Text style={styles.cardValue}>
                    {formik.values.source || '--'}
                  </Text>
                </View>
                <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>Doctor:</Text>
                  <Text style={styles.cardValue}>
                    {formik.values.doctor || '--'}
                  </Text>
                </View>
              </>
            )}
            {caseType === 'Dairy Farm Visit' && formik.values.doctor && (
              <View style={styles.cardRow}>
                <Text style={styles.cardLabel}>Consulted Doctor:</Text>
                <Text style={styles.cardValue}>{formik.values.doctor}</Text>
              </View>
            )}

            {/* Consultation & Prescription */}
            {conversation?.message_type !== 'General Enquiry' && (
              <>
                <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>Consultation Time:</Text>
                  <Text style={styles.cardValue}>
                    {formik.values.ConsultationTime || '0'} min
                  </Text>
                </View>
                <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>Prescription Type:</Text>
                  <Text style={styles.cardValue}>
                    {prescriptions.find(
                      p => p.value === formik.values.prescriptions,
                    )?.name || '--'}
                  </Text>
                </View>
              </>
            )}

            {/* TREATMENT & OUTCOME */}
            {/* {[
              'Dairy Farm Visit',
              'Consultation',
              'Direct Treatment',
              'DT Followup',
            ].includes(userDetails?.message_type || '') && ( */}
            <>
              {formik.values.prescriptions === 'EVM' && (
                <View style={[{ marginTop: 10 }]}>
                  {/* Header */}
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      paddingVertical: 8,
                      // backgroundColor: '#f2f2f2',
                      borderBottomWidth: 1,
                      borderBottomColor: '#eeee',
                    }}>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: 16,
                        fontWeight: '500',
                        color: '#2c3e50',
                      }}>
                      Medicine Name
                    </Text>
                    <Text
                      style={{
                        width: 40,
                        textAlign: 'right',
                        fontSize: 16,
                        fontWeight: '500',
                        color: '#2c3e50',
                      }}>
                      Qty
                    </Text>
                  </View>

                  {/* List */}
                  {formik.values.medicines?.map((item, index) => (
                    <View
                      key={index}
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        paddingVertical: 6,
                        borderColor: '#ddd',
                        Padding: 10,
                      }}>
                      <Text
                        style={{
                          flex: 1,
                          fontSize: 15,
                          fontWeight: '500',
                          marginRight: 10,
                          // padding: 2,
                          color: '#34495e',
                        }}>
                        {item.medicine_name}
                      </Text>

                      <Text
                        style={{
                          width: 40,
                          textAlign: 'right',
                          fontSize: 15,
                          color: '#34495e',
                        }}>
                        {item.qty}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </>

            <>
              <View
                style={[
                  styles.cardRow,
                  {
                    marginTop: 10,
                    padding: 1,
                  },
                ]}>
                <Text style={styles.cardLabel}>Milk Production:</Text>
                <Text style={styles.cardValue}>
                  {formik.values.milk_litres || '0'} litres
                </Text>
              </View>
              <View style={[styles.cardRow, { padding: 1 }]}>
                <Text style={styles.cardLabel}>Regular Cost:</Text>
                <Text style={styles.cardValue}>
                  ₹{formik.values.alt_treat_cost || '0'}
                </Text>
              </View>

              {/* <View style={styles.cardRow}>
                  <Text style={styles.cardLabel}>Recovery Date:</Text>
                  <Text style={styles.cardValue}>
                    {formik.values.recovered_at
                      ? moment(formik.values.recovered_at).format('DD-MM-YYYY')
                      : '--'}
                  </Text>
                </View> */}
            </>
            {/*  )} */}
            <Text style={[styles.cardTitle, { marginTop: 15, fontSize: 15 }]}>
              CASE STATUS
            </Text>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Case Status:</Text>
              <Text style={styles.cardValue}>
                {formik.values.case_status || '--'}
              </Text>
            </View>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Recovery Date:</Text>
              <Text style={styles.cardValue}>
                {/* {formik.values.recovered_at
                  ? moment(formik.values.recovered_at).format('DD-MM-YYYY')
                  : '--'} */}
                {formik.values.recovered_at
                  ? moment(formik.values.recovered_at).format('DD-MM-YYYY')
                  : '--'}
              </Text>
            </View>
            <View style={styles.cardRow}>
              <Text style={styles.cardLabel}>Cro comments:</Text>
              <Text style={styles.cardValue}>
                {formatCroComments || '--'}

                {/* {viewComents} */}
              </Text>
            </View>
          </View>

          {/* PHOTOS CARD */}
          {(formik.values.case_type === 'Farm Visit' ||
            formik.values.source === 'cluster' ||
            formik.values.source === 'Cluster') && (
              <View style={styles.card}>
                <Text style={styles.cardTitle}>PHOTOS</Text>
                <View style={styles.photoGrid}>
                  {photos.map(photo => (
                    <View key={photo.stage} style={styles.photoItem}>
                      <Text style={styles.photoLabel}>
                        {photo.stage.charAt(0).toUpperCase() +
                          photo.stage.slice(1)}
                      </Text>
                      {photo.imageUrl ? (
                        <TouchableOpacity
                          onPress={() => {
                            setViewerImage(photo.imageUrl);
                            setViewerVisible(true);
                          }}>
                          <Image
                            source={{ uri: photo.imageUrl }}
                            style={styles.photo}
                          />
                        </TouchableOpacity>
                      ) : (
                        <Text style={styles.noImage}>No image</Text>
                      )}
                    </View>
                  ))}
                </View>
              </View>
            )}

          {/* Image Viewer Modal */}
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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 50,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderColor: '#81c784',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'green',
    marginBottom: 12,
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    paddingBottom: 8,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  cardLabel: {
    fontWeight: '600',
    color: '#34495e',
    fontSize: 15,
    flex: 1,
  },
  cardValue: {
    color: '#2c3e50',
    fontSize: 15,
    textAlign: 'right',
    flex: 2,
  },
  medicineCard: {
    backgroundColor: '#f8fff8',
    borderRadius: 12,
    padding: 14,
    marginVertical: 8,
    elevation: 2,
    borderWidth: 1.5,
    borderColor: '#81c784',
    shadowColor: '#4caf50',
    shadowOpacity: 0.15,
  },
  medicineTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#2e7d32',
    marginBottom: 10,
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#a5d6a7',
    paddingBottom: 6,
  },
  photoGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    flexWrap: 'wrap',
  },
  photoItem: {
    alignItems: 'center',
    marginVertical: 10,
  },
  photoLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1565c0',
    marginBottom: 6,
  },
  photo: {
    width: 90,
    height: 90,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  noImage: {
    color: '#999',
    fontStyle: 'italic',
    marginTop: 10,
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
  tagBox: {
    backgroundColor: '#e0f2ff',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    alignSelf: 'center',
    position: 'relative',
    bottom: 40,
    left: 125,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#0077b6',
  },
});

export default ViewPage;
