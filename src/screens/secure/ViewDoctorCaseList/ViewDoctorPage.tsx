// ViewDoctorPage.tsx
import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ToastAndroid,
  ScrollView,
} from 'react-native';
import {TextInput} from 'react-native-paper';
import {useFormik} from 'formik';
import * as Yup from 'yup';
import {http, http1} from '../../../lib/http';
import {Navigation} from 'react-native-navigation';
import {ComponentIds} from '../../../constants';
import Color from '../../../styles';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {
  BREED_TYPES,
  DUNG,
  FEED_INTAKE,
  NUM_CALVINGS,
  POSTURE,
  PREGNANCY_STATUS,
  STATUS_CASE,
  URINE,
  WATER_INTAKE,
} from '../../../constants/constant';
import {values} from 'lodash';
import moment from 'moment';
import {store} from '../../../redux/store';

interface UserDetails {
  id?: number;
  mobile_no?: string;
  message_type?: string;
  name?: string;
  location?: string;
  pincode?: string;
  user_id?: number;
  cattle_type?: string;
}

interface Conversation {
  id?: number;
  cro_comments?: string;
  case_status?: string;
  cattle_type?: string;
  cattle_detail?: {
    clinical_data?: {
      breed?: string;
      age?: {years?: number; months?: number};
      num_calvings?: number;
      sex?: string;
    };
    animal_signs?: {
      feed_intake?: string;
      water_intake?: string;
      urine?: string;
      posture?: string;
      dung?: string;
    };
    other_info?: {
      illness_duration?: {weeks?: number; days?: number};
      doctor_treatment?: boolean;
      medical_shop_treatment?: boolean;
    };
  };
  prescription_obj?: {
    medicines?: Array<{id?: number; medicine_name?: string; qty?: number}>;
    prescription_type?: string;
    consultation_min?: number;
  };
  messages?: Array<{user: {name: string}; text: string}>;
  vet_id?: number;
  solution_detail?: Array<{name?: string; case_no?: string}>;
}

interface ViewDoctorPageProps {
  componentId: string;
  doctorData: UserDetails;
  selectedCase?: {case_no: string; case_name: string};
}

interface Prescription {
  name: string;
  value: string;
}

const validationSchema = Yup.object().shape({
  cro_comments: Yup.string().optional(),
  case_status: Yup.string().optional(),
  case_name: Yup.string().optional(),
  case_no: Yup.string().optional(),
});

const ViewDoctorPage: React.FC<ViewDoctorPageProps> = ({
  componentId,
  doctorData,
  selectedCase,
}) => {
  const [isLoading, setIsLoading] = useState({submit: false});
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [solutions, setSolutions] = useState([]);
  const [cattleTypeItems, setCattleTypeItems] = useState<
    Array<{category: string}>
  >([]);
  const [doctors, setDoctors] = useState([]);
  const [prescriptions] = useState<Prescription[]>([
    {name: 'Yourfarm medicines (EVM)', value: 'EVM'},
    {name: 'Home Remedy', value: 'Home Remedy'},
    // {name: 'Allopathy', value: 'Allopathy'},
  ]);
  const webAdminRole = store.getState().auth.data.web_admin_role;

  const setLoading = (key: keyof typeof isLoading, value: boolean) => {
    setIsLoading(prev => ({...prev, [key]: value}));
  };

  const formik = useFormik({
    initialValues: {
      cro_comments: '',
      case_status: '',
      cattle_type: '',
      breed: '',
      years: '',
      months: '',
      num_calvings: '',
      sex: '',
      feed_intake: '',
      water_intake: '',
      urine: '',
      posture: '',
      dung: '',
      weeks: '',
      days: '',
      doctor_treatment: false,
      medical_shop_treatment: false,
      alt_treat_cost: '',
      milk_litres: '',
      order_id: 0,
      message: '',
      medicines: '',
      doctor: '',
      prescriptions: '',
      qty: 1,
      case_name: '',
      case_no: '',
    },
    validationSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      setLoading('submit', true);
      try {
        if (!doctorData?.id) {
          throw new Error('User ID is missing');
        }

        const isConversationDirty =
          formik.touched.cro_comments ||
          formik.touched.case_name ||
          formik.touched.case_no;

        if (isConversationDirty && values.case_no && values.case_name) {
          await updateDiagnosis(values.case_no, values.case_name);
          ToastAndroid.show(
            'Conversation updated successfully',
            ToastAndroid.SHORT,
          );
          Navigation.pop(componentId);
        } else {
          throw new Error('Case number or name is missing or no changes made');
        }
      } catch (error: any) {
        console.error('Error updating case:', error, error.response);
        ToastAndroid.show(
          error.response?.data?.message || 'Failed to update case',
          ToastAndroid.LONG,
        );
      } finally {
        setLoading('submit', false);
      }
    },
  });

  useEffect(() => {
    if (selectedCase) {
      const newCaseName = formik.values.case_name
        ? `${formik.values.case_name}, ${selectedCase.case_name}`
        : selectedCase.case_name;
      const newCaseNo = formik.values.case_no
        ? `${formik.values.case_no}, ${selectedCase.case_no}`
        : selectedCase.case_no;

      formik.setFieldValue('case_name', newCaseName);
      formik.setFieldValue('case_no', newCaseNo);
    }
  }, [selectedCase]);

  useEffect(() => {
    const fetchConversationAndCattleTypes = async () => {
      if (!doctorData?.id) {
        ToastAndroid.show('No case ID provided', ToastAndroid.SHORT);
        return;
      }

      try {
        const convResponse = await http.get(
          `/v1/conversations/${doctorData.id}`,
        );
        setConversation(convResponse);
        const cattleResponse = await http1.get('/v1/user/productcategory/0');
        setCattleTypeItems(cattleResponse?.data || []);

        formik.setValues({
          cro_comments: convResponse?.cro_comments || '',
          case_status: convResponse?.case_status || '',
          cattle_type: convResponse?.cattle_type || '',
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
            convResponse?.cattle_detail?.other_info?.doctor_treatment || false,
          medical_shop_treatment:
            convResponse?.cattle_detail?.other_info?.medical_shop_treatment ||
            false,
          milk_litres:
            convResponse?.cattle_detail?.milk_litres?.toString() || '',
          alt_treat_cost:
            convResponse?.cattle_detail?.alt_treat_cost?.toString() || '',
          order_id:
            convResponse.prescription_obj?.medicines?.[0]?.id?.toString() ||
            '0',
          prescriptions: convResponse.prescription_obj?.prescription_type || '',
          consultation_min:
            convResponse.prescription_obj?.consultation_min?.toString() || '',
          message:
            convResponse?.messages?.[
              convResponse.messages.length - 1
            ]?.text?.trim() || '',
          medicines:
            convResponse.prescription_obj?.medicines?.[0]?.medicine_name || '',
          qty:
            convResponse.prescription_obj?.medicines?.[0]?.qty?.toString() ||
            '1',
          // case_name:
          //   convResponse?.solution_detail?.map(item => item.name).join(', ') ||
          //   '',
          case_name: Array.from(
            new Set(
              convResponse?.solution_detail?.flatMap(item =>
                item?.name?.split(',').map(n => n.trim()),
              ) || [],
            ),
          ).join(', '),

          case_no: convResponse?.solution_detail?.[0]?.case_no || '',
        });
      } catch (error) {
        console.error('Error fetching data:', error);
        ToastAndroid.show('Failed to load data', ToastAndroid.SHORT);
      }
    };

    fetchConversationAndCattleTypes();
  }, [doctorData?.id]);

  const getSolution = async () => {
    const params = {cattle_type: formik.values.cattle_type};
    try {
      const response = await http.get('/v1/solutions', {params});
      const formatted =
        response?.solutions?.map(item => ({
          label: item.case_name,
          value: item.case_no,
          case_name: item.case_name,
          case_no: item.case_no,
        })) || [];
      setSolutions(formatted);
    } catch (err) {
      console.error('Error fetching solutions:', err);
    }
  };

  const updateDiagnosis = async (caseNo: string, caseName: string) => {
    const params = {case_no: caseNo, case_name: caseName};
    try {
      const res = await http.put(
        `/v1/conversations/${doctorData.id}/update_to_followup`,
        params,
      );
      return res;
    } catch (error) {
      console.error('Error updating diagnosis:', error);
      throw error;
    }
  };

  useEffect(() => {
    const validTypes = ['Direct Treatment', 'Dairy Farm Visit', 'Consultation'];
    if (
      formik.values.cattle_type &&
      validTypes.includes(doctorData?.message_type)
    ) {
      getSolution();
    }
  }, [formik.values.cattle_type, doctorData?.message_type]);

  const goToChatUserPage = () => {
    Navigation.push(componentId, {
      component: {
        name: 'SolutionsList',
        passProps: {
          onSelectCase: selectedCase => {
            const newCaseName = formik.values.case_name
              ? `${formik.values.case_name}, ${selectedCase.case_name}`
              : selectedCase.case_name;
            const newCaseNo = formik.values.case_no
              ? `${formik.values.case_no}, ${selectedCase.case_no}`
              : selectedCase.case_no;
            formik.setFieldValue('case_name', newCaseName);
            formik.setFieldValue('case_no', newCaseNo);
          },
          cattle_type: conversation?.cattle_type,
        },
      },
    });
  };

  if (!doctorData) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No case details available</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/* USER DETAILS */}
      <View style={styles.sectionBox}>
        <Text style={styles.header}>User Details</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Name :</Text>
          <Text style={styles.value}>{doctorData?.name}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Location :</Text>
          <Text style={styles.value}>{doctorData?.location}</Text>
        </View>
      </View>

      {/* CLINICAL DATA */}
      <View style={styles.sectionBox}>
        <Text style={styles.header}>Clinical Data</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Cattle Type :</Text>
          <Text style={styles.value}>{formik.values.cattle_type}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Breed Type :</Text>
          <Text style={styles.value}>{formik.values.breed}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Age :</Text>
          <Text style={styles.value}>
            {formik.values.years} years / {formik.values.months} months
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Num Calvings :</Text>
          <Text style={styles.value}>{formik.values.num_calvings}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Sex :</Text>
          <Text style={styles.value}>{formik.values.sex}</Text>
        </View>
      </View>

      {/* HISTORY BOX */}
      <View style={styles.sectionBox}>
        <Text style={styles.header}>History of the Affected Animal</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Feed Intake :</Text>
          <Text style={styles.value}>{formik.values.feed_intake}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Water Intake :</Text>
          <Text style={styles.value}>{formik.values.water_intake}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Dung :</Text>
          <Text style={styles.value}>{formik.values.dung}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Urine :</Text>
          <Text style={styles.value}>{formik.values.urine}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Posture :</Text>
          <Text style={styles.value}>{formik.values.posture}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Illness Duration :</Text>
          <Text style={styles.value}>
            {formik.values.weeks} Week / {formik.values.days} Days
          </Text>
        </View>
      </View>

      {/* CASE DETAILS */}
      <View style={styles.sectionBox}>
        <Text style={styles.header}>Case Details</Text>
        <View style={styles.row}>
          <Text style={styles.label}>Case Date :</Text>
          <Text style={styles.value}>
            {moment(doctorData.created_at).format('DD-MM-YYYY HH:mm')}
          </Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Consultation(min) :</Text>
          <Text style={styles.value}>{formik.values.consultation_min}</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.label}>Prescriptions :</Text>
          <Text style={styles.value}>{formik.values.prescriptions}</Text>
        </View>

        <View style={styles.medicineCard}>
          <View style={styles.medicineRow}>
            <Text style={[styles.valueText, {flex: 1}]}>
              {formik.values.medicines}
            </Text>
            {formik.values.medicines.length > 0 && (
              <Text style={[styles.valueText, {width: 60, textAlign: 'right'}]}>
                {formik.values.qty}
              </Text>
            )}
          </View>
        </View>

        <View
          style={{
            padding: 10,
            borderColor: '#000',
            borderWidth: 1,
            borderRadius: 10,
            flexDirection: 'row',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            height: 100,
            marginTop: 10,
          }}>
          <View style={{flex: 1, marginRight: 10}}>
            <Text
              style={{
                position: 'absolute',
                left: 5,
                top: -22,
                fontSize: 15,
                color: 'green',
                backgroundColor: 'white',
                paddingHorizontal: 4,
                zIndex: 1,
              }}>
              Mark a Diagnosis
            </Text>
            <ScrollView nestedScrollEnabled={true} style={{maxHeight: 100}}>
              <Text
                disabled={webAdminRole !== 'Doctor'}
                style={{
                  fontSize: 16,
                  lineHeight: 22,
                  color: formik.values.case_name ? 'black' : '#000',
                }}>
                {formik.values.case_name}
              </Text>
            </ScrollView>
          </View>
          {['Direct Treatment', 'Dairy Farm Visit', 'Consultation'].includes(
            doctorData?.message_type,
          ) &&
            webAdminRole === 'Doctor' && (
              <TouchableOpacity
                onPress={goToChatUserPage}
                style={{
                  backgroundColor: 'green',
                  paddingVertical: 6,
                  paddingHorizontal: 12,
                  borderRadius: 6,
                  alignSelf: 'flex-start',
                  marginTop: 40,
                }}>
                <Text style={{color: '#fff', fontWeight: 'bold'}}>Select</Text>
              </TouchableOpacity>
            )}
        </View>

        <View style={{...styles.row, marginTop: 10}}>
          <Text style={styles.label}>Case Status :</Text>
          <Text style={styles.value}>{formik.values.case_status}</Text>
        </View>

        {![
          'DT Completed',
          'DT Followup',
          'Consultation Completed',
          'BT Completed',
          'Dairy Farm Visit Followup',
          'Dairy Farm Visit Completed',
        ].includes(doctorData?.message_type) && (
          <TouchableOpacity
            style={[
              styles.button,
              (isLoading.submit ||
                !formik.values.case_name ||
                webAdminRole !== 'Doctor') &&
                styles.buttonDisabled,
            ]}
            onPress={formik.handleSubmit}
            disabled={
              isLoading.submit ||
              !formik.values.case_name ||
              webAdminRole !== 'Doctor'
            }>
            <Text style={styles.buttonText}>SAVE</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
    backgroundColor: '#F5F6FA',
  },
  sectionBox: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'lightgreen',
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 3,
    shadowOffset: {width: 0, height: 1},
  },
  header: {
    fontSize: 17,
    fontWeight: '700',
    color: 'green',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderColor: '#E0E0E0',
    paddingVertical: 6,
  },
  label: {
    fontSize: 15,
    color: '#333',
    width: '50%',
    fontWeight: '500',
  },
  value: {
    fontSize: 15,
    color: '#111',
    width: '50%',
    textAlign: 'right',
  },
  button: {
    backgroundColor: 'green',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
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
  },
  medicineCard: {
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#cce5cc',
    padding: 12,
    marginVertical: 8,
    width: '102%',
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 2},
    shadowRadius: 3,
  },
  medicineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  valueText: {
    fontSize: 15,
    color: '#444',
  },
  errorText: {
    fontSize: 16,
    color: 'red',
    textAlign: 'center',
    marginTop: 20,
  },
});

export default ViewDoctorPage;
