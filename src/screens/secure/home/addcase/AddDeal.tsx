// New file: AddDealOnly.tsx

import { Text, View } from 'native-base';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  PermissionsAndroid,
  Platform,
  ScrollView,
  ToastAndroid,
  TouchableOpacity,
  Image,
} from 'react-native';
import { FormikProvider, useFormik } from 'formik';

import styles from './StyleSheet'; // Assume this is shared or copy if needed
import { http, http1 } from '../../../../lib/http';
import { TrackEvent } from '../../../../lib/analytics';
import AntDesign from 'react-native-vector-icons/AntDesign';
import * as layout from '../../../../navigation/layouts';
import { Navigation } from 'react-native-navigation';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { RadioButton, Switch, TextInput } from 'react-native-paper';

import { ComponentIds } from '../../../../../src/constants';
import { Alert } from 'react-native';
import { Dimensions } from 'react-native';
import * as Yup from 'yup';
import { createDeal } from '../../../../services/dealCreate';

const AddDeal = (props: any) => {
  const { Addcase, Editcase, admin_id, mobile_no } = props;

  const [dairyIndustries, setDairyIndustries] = useState([]);
  const [isMobileValid, setIsMobileValid] = useState(false);

  const [CouponDiscount, setCouponDiscount] = useState(0);
  const [radioValue, setRadioValue] = useState('0');
  const [subTotal, setSubTotal] = useState(0);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [cattleItems, setCattleItems] = useState([]);
  const [states, setStates] = useState([{}]);
  const [dealStatus, setDealStatus] = useState(
    Editcase.isDeal ? Editcase.status : 'Open',
  );
  const [selectedState, setSelectedState] = useState({
    id: 0,
    state_code: 'Al',
    state_name: 'All',
  });
  const [presObj, setPresObj] = useState([
    { medicine_name: '', rate: 0, id: 0, qty: 1 },
  ]);

  const [radioButtonsLocal, setRadioButtonsLocal] = useState([
    { id: 1, label: 'Open', value: 'Open', selected: true },
    { id: 2, label: 'Closed', value: 'Closed', selected: false },
  ]);

  const caseType = 'Deal';

  useEffect(() => {
    const initialize = async () => {
      if (Editcase?.isDealEdit) {
        setIsLoading(true);
        if (Editcase?.user?.mobile_no?.length === 13) {
          const mobileNumber = Editcase.user.mobile_no.replace('+91', '');
          setAndCheckMobileNo(mobileNumber);
        }

        setFieldValue('pincode', Editcase?.user?.pincode || '');
        setFieldValue('location', Editcase?.user?.location || '');
        setFieldValue('state', Editcase?.user?.state || '');

        setFieldValue('cattle_type', Editcase?.cattle_type || '');
        setFieldValue('Solution', Editcase?.solution_details || '');
        setFieldValue('value', Editcase.value || '');
        setFieldValue('discount', Editcase.discount || '');

        setRadioValue(Editcase.discount?.toString() || '0');

        setDealStatus(Editcase.status || 'Open');
        if (Editcase?.prescription_obj?.medicines) {
          setPresObj(Editcase.prescription_obj.medicines);
          setFieldValue('madicines', Editcase.prescription_obj.medicines);
        }
        if (Editcase.status === 'Open') {
          onPressRadioButton(1, 'Open');
        } else {
          onPressRadioButton(2, 'Closed');
        }
        setFieldValue('addcomment', Editcase?.comments || '');
        await getOrderData();
        setIsLoading(false);
      }
    };
    initialize();
  }, []);

  const getCategoryProduct = async () => {
    try {
      const response = await http1.get(
        '/v1/user/products/category/partner/herbal',
        // '/v1/user/products/category/herbal',
      );

      setProducts(response?.data);
    } catch (err) {
      console.error('Error fetching Products:', err);
    }
  };

  const getDairyIndustries = async () => {
    try {
      const res = await http1.get('/v1/admin/dairyindustries');
      setDairyIndustries(res?.data || []);
    } catch (error) {
      // console.error('Error fetching dairy industries:', error);
    }
  };

  const getCattleTypes = async () => {
    try {
      const response = await http1.get('/v1/user/productcategory/0');
      // console.log(response,'response');

      const res = response?.data;
      setCattleItems(res);
    } catch (err) {
      console.error('Error fetching cattle types:', err);
    }
  };

  const getStates = async () => {
    await http1.get('v1/states').then((res: any) => {
      setStates([...res?.data]);
    });
  };
  // console.log(Editcase.isDealEdit);

  useEffect(() => {
    if (Editcase.isDealEdit === false) {
      getCategoryProduct();
    }
    getStates();
    getCattleTypes();
    getDairyIndustries();
  }, []);

  const userValues = {
    mobile_no: '',
    name: '',
    pincode: '',
    location: '',
    state: '',
    user_id: 0,
    age: '',
    gender: '',
  };

  const dealValues = {
    Solution: '',
    value: '',
    discount: '',
    di_id: 0,
    company_name: '',
  };

  const caseValues = {
    addcomment: '',
    madicines: [],
  };

  const dealSchema = Yup.object().shape({
    mobile_no: Yup.string()
      .matches(/^[6-9][0-9]{9}$/, 'Invalid mobile number')
      .required('Mobile number is required'),
    name: Yup.string().required('Name is required'),
    location: Yup.string().required('location is required'),
    state: Yup.string().required('state is required'),
    pincode: Yup.string()
      .matches(/^[1-9][0-9]{5}$/, 'Invalid pincode')
      .required('Pincode is required'),
    cattle_type: Yup.string().required('Cattle type is required'),
    addcomment: Yup.string().required('Comment is required'),
  });

  const formik = useFormik({
    enableReinitialize: false,
    initialValues: {
      ...userValues,
      ...dealValues,
      ...caseValues,
      cattle_type: '',
      message_type: caseType,
    },
    validationSchema: dealSchema,
    onSubmit: async (values, { setSubmitting, resetForm }) => {
      setSubmitting(true);
      await handleDeals();
      setSubmitting(false);
    },
  });

  const { values, handleChange, setFieldValue, handleSubmit, resetForm } = formik;

  const onPressRadioButton = (id, value) => {
    setDealStatus(value);
    setRadioButtonsLocal(prev =>
      prev.map(item => ({
        ...item,
        selected: item.id === id,
      })),
    );
  };

  const setAndCheckMobileNo = async numb => {
    setFieldValue('mobile_no', numb);
    resetUserFields();

    if (numb.length === 10 && /^[6-9][0-9]{9}$/.test(numb)) {
      try {
        const response = await http
          .get(`/v1/users/mobile/+91${numb}`)
          .then(res => {
            return res;
          })
          .catch(err => { });

        setFieldValue('name', response?.name || '');
        setFieldValue('pincode', response?.pincode || '');
        setFieldValue('location', response?.location || '');
        setFieldValue('state', response?.state || '');

        setFieldValue('user_id', response?.id || 0);
        setFieldValue('di_id', response?.di_id);
        setFieldValue('age', response?.age ? String(response?.age) : null);
        setFieldValue('gender', response?.gender ?? '');

        if (values?.user_id) {
          await updateUser({
            age: values.age,
            gender: values.gender,
            di_id: response?.di_id,
          });
        }

        setIsMobileValid(true);
        // await getDairyIndustries();
        // await getCategoryProduct();
        // await getCattleTypes();
      } catch (err) { }
    } else {
      setIsMobileValid(false);
    }
  };
  const updateUser = async (params, userId) => {
    const User_Id = userId || values.user_id;

    try {
      const res = await http.put(`/v1/users/${User_Id}`, params);

      ToastAndroid.show(
        'Successfully updated user details',
        ToastAndroid.BOTTOM,
      );

      // setFieldValue('age', data?.age ? String(data.age) : null);
      // setFieldValue('gender', data?.gender ?? '');
      return res?.data;
    } catch (error) {
      // ToastAndroid.show('Failed to update user details', ToastAndroid.BOTTOM);
      return null;
    }
  };

  const resetUserFields = () => {
    setFieldValue('name', '');
    setFieldValue('pincode', '');
    setFieldValue('location', '');
    setFieldValue('user_id', 0);
    setFieldValue('di_id', '');
    setFieldValue('age', '');
    setFieldValue('gender', '');
  };

  const updateaddress = async (user_id: any) => {
    const params = {
      address_line1: '',
      address_line2: '',
      address_line3: '',
      city: '',
      state: values.state,
      country: '',
      pincode: values.pincode,
      location: values.location,
      alternate_no: '',
      default_address: 1,
      user_id: user_id,
    };

    try {
      const res = await http1.post('/v1/user/useraddress', params);
      return res;
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.errors?.[0] ||
        err?.response?.data?.message ||
        'Something went wrong';

      ToastAndroid.show(errorMessage, ToastAndroid.SHORT);
      return null;
    }
  };

  const getOrderData = async () => {
    if (!Editcase.prescription_obj?.order_id) {
      return;
    }
    try {
      setIsLoading(true);
      const res = await http1.get(
        `/v1/user/myorder/${Editcase.prescription_obj.order_id}`,
      );
      const order = res?.data[0];
      if (order) {
        setTotal(order.total_amount || 0);
        const discountPercentage = order.subtotal
          ? (order.coupon_discount / order.subtotal) * 100
          : 0;
        setRadioValue(Math.round(discountPercentage).toString());
        setCouponDiscount(order.coupon_discount || 0);
        setSubTotal(order.subtotal || 0);
      }
    } catch (error) {
      console.error('Error fetching order data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeals = async (conversationId = null) => {
    if (isLoading) return;
    const dealCaseValidation =
      values.mobile_no.length === 10 &&
      /^[6-9][0-9]{9}$/.test(values.mobile_no) &&
      values.name &&
      values.pincode &&
      values.location &&
      values.cattle_type &&
      values.state &&
      values.addcomment;

    if (!dealCaseValidation) {
      ToastAndroid.show('Please fill all mandatory fields', ToastAndroid.SHORT);
      return;
    }

    try {
      setIsLoading(true);

      const params: any = {
        mobile_no: values.mobile_no,
        name: values.name,
        pincode: values.pincode,
        location: values.location,
        state: values.state,
        message_type: caseType,
        cattle_type: values.cattle_type,
        // solution_details: values.Solution,
        comments: values.addcomment,
        value: values.value,
        status: dealStatus,
        discount: radioValue,
        prescription_obj: {
          medicines: values.madicines.map(item => ({
            medicine_name: item.medicine_name,
            qty: Number(item.qty),
            rate: item.rate,
            id: item.id,
          })),
        },
      };

      if (conversationId) {
        params.conversation_id = conversationId;
      }

      const response = await createDeal(params);

      const userId = response?.user_id || values.user_id;

      await updateaddress(userId);

      if (userId) {
        const params = {
          age: values.age,
          gender: values.gender,
          di_id: values.di_id,
          state: values.state,
        };
        await updateUser(params, userId);
      }

      ToastAndroid.show(`Created Deal: ${response.id}`, ToastAndroid.BOTTOM);
      resetForm();
      // Navigation.popTo(ComponentIds.Dea
      // l);
      setTimeout(() => {
        Navigation.popTo(ComponentIds.Deal);
      }, 300);
    } catch (error: any) {
      ToastAndroid.show(
        error?.response?.data?.message || 'Failed to create deal',
        ToastAndroid.SHORT,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const EditDeal = async () => {
    if (!values.addcomment?.trim()) {
      ToastAndroid.show('Comments are required', ToastAndroid.SHORT);
      return;
    }

    try {
      setIsLoading(true);
      const params = {
        status: dealStatus,
        comments: values.addcomment,
      };

      const response = await http.put(`/v1/deals/${Editcase.id}`, params);

      ToastAndroid.show('Deal successfully updated', ToastAndroid.BOTTOM);
      Navigation.popTo(ComponentIds.Deal);
    } catch (error) {
      ToastAndroid.show(
        error.response?.data?.message || 'Failed to update deal',
        ToastAndroid.SHORT,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleMedicineChanges = (index, key, value) => {
    const updatedPresObj = [...presObj];
    if (key === 'medicine_name') {
      updatedPresObj[index] = {
        ...updatedPresObj[index],
        medicine_name: value.medicine_name,
        rate: value.rate,
        id: value.id,
      };
    } else {
      updatedPresObj[index] = {
        ...updatedPresObj[index],
        [key]: value,
      };
    }
    setPresObj(updatedPresObj);
    setFieldValue('madicines', updatedPresObj);

    handleCalculate(radioValue, updatedPresObj);
  };

  const handleQtyChanges = (index, key, qty) => {
    const updatedPresObj = [...presObj];
    updatedPresObj[index] = { ...updatedPresObj[index], [key]: qty };
    setPresObj(updatedPresObj);
    setFieldValue('madicines', updatedPresObj);

    handleCalculate(radioValue, updatedPresObj);
  };

  const handleCalculate = (selectedValue, customPresObj) => {
    const usedValue =
      typeof selectedValue !== 'undefined' ? selectedValue : radioValue;

    const sourcePresObj = customPresObj || presObj;

    let total = 0;
    sourcePresObj.forEach(e => {
      const rate = Number(e.rate) || 0;
      const qty = Number(e.qty) || 0;
      total += rate * qty;
    });
    setSubTotal(total);

    const coupon = Math.round((total * Number(usedValue)) / 100);
    setCouponDiscount(coupon);

    const totalAmount = Math.round(total - coupon);
    setTotal(totalAmount);

    setFieldValue('value', totalAmount.toString());
  };

  const handleRadioChange = value => {
    setRadioValue(value);
    handleCalculate(value);
  };

  const addMorePrescrib = () => {
    const selectedMedicines = presObj.map(p => p.medicine_name).filter(Boolean);

    setPresObj(prev => [
      ...prev,
      {
        medicine_name: '',
        qty: '1',
      },
    ]);
  };

  const removeMorePrescrib = index => {
    const updatedPresObj = [...presObj];
    updatedPresObj.splice(index, 1);
    setPresObj(updatedPresObj);
    setFieldValue('madicines', updatedPresObj);
  };

  const matchedItem = cattleItems.find(
    item => item.category === values.cattle_type,
  );

  const productdata = matchedItem
    ? products.filter(
      e =>
        e.cattle_type.toLowerCase() === matchedItem?.category.toLowerCase(),
    )
    : [];

  const medicines = products.map(obj => {
    const english = obj.language?.find(e => e.language_code === 'en');

    const name = english?.medicine_name || '';

    return {
      id: obj.id,
      medicine_name: `${name} (${obj.package_weight_in_gram || 0}g)`,
      rate: obj.price?.[0]?.amount || 0,
    };
  });

  const gender = ['Male', 'Female', 'Transgender'];

  return (
    <ScrollView contentContainerStyle={{ paddingBottom: 50 }}>
      <View style={{ paddingLeft: '3%', paddingRight: '3%' }}>
        <View style={{ marginBottom: '20%' }}>
          <FormikProvider value={formik}>
            <View>
              <Text
                style={{
                  marginTop: 10,
                  fontSize: 17,
                  fontWeight: '700',
                }}>
                User Details and Deal Details
              </Text>

              <TextInput
                mode="outlined"
                outlineColor={
                  /^[6-9][0-9]{9}$/.test(values.mobile_no)
                    ? 'lightgreen'
                    : 'red'
                }
                activeOutlineColor="green"
                label="Whatsapp Number"
                keyboardType="numeric"
                disabled={Editcase.isDealEdit}
                onChangeText={text => {
                  handleChange('mobile_no')(text);
                  if (text.length === 10) {
                    setAndCheckMobileNo(text);
                  }
                }}
                value={values.mobile_no}
                maxLength={10}
                style={styles.addCasefields}
              />
              <TextInput
                mode="outlined"
                outlineColor={values.name ? 'lightgreen' : 'red'}
                activeOutlineColor="green"
                label="Name"
                onChangeText={handleChange('name')}
                value={values.name}
                disabled={Editcase.isDealEdit}
                style={styles.addCasefields}
              />
              <TextInput
                mode="outlined"
                outlineColor={
                  /^[1-9][0-9]{5}$/.test(values.pincode) ? 'lightgreen' : 'red'
                }
                activeOutlineColor="green"
                label="Pincode"
                onChangeText={handleChange('pincode')}
                disabled={Editcase.isDealEdit}
                value={values.pincode}
                keyboardType="number-pad"
                style={styles.addCasefields}
              />

              <TextInput
                mode="outlined"
                outlineColor={values.location ? 'lightgreen' : 'red'}
                activeOutlineColor="green"
                label="Location"
                onChangeText={handleChange('location')}
                value={values.location}
                disabled={Editcase.isDealEdit}
                style={styles.addCasefields}
              />
              <View
                style={{
                  marginTop: 10,
                  backgroundColor: 'white',
                }}>
                {values.state ? (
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
                    state
                  </Text>
                ) : null}
                <SelectDropdown
                  data={states}
                  onSelect={selectedItem => {
                    setSelectedState(selectedItem);
                    setFieldValue('state', selectedItem?.state_name);
                  }}
                  defaultButtonText={'Select State'}
                  buttonTextAfterSelection={selectedItem =>
                    selectedItem.state_name
                  }
                  rowTextForSelection={item => item.state_name}
                  buttonStyle={
                    Editcase.isDealEdit
                      ? styles.disabledDropdownBtnStyle
                      : values.state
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
                          color: 'black',
                          paddingLeft: 7,
                          fontSize: 16,
                        }}>
                        {formik.values.state || 'Select state'}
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
                  disabled={Editcase.isDealEdit}
                />
                <TextInput
                  mode="outlined"
                  outlineColor={values.age ? 'lightgreen' : 'red'}
                  activeOutlineColor="green"
                  label="Age"
                  keyboardType="numeric"
                  disabled={Editcase.isDealEdit}
                  onChangeText={text => {
                    handleChange('age')(text);
                    setFieldValue('age', text); // <-- Only this will work
                  }}
                  value={values.age}
                  style={styles.addCasefields}
                />

                <View style={styles.dropdownView}>
                  {values.gender ? (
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
                      Gender
                    </Text>
                  ) : null}
                  <SelectDropdown
                    data={gender}
                    onSelect={(selectedItem, index) => {
                      formik.setFieldValue('gender', selectedItem);
                    }}
                    buttonTextAfterSelection={selectedItem => selectedItem}
                    rowTextForSelection={item => item}
                    defaultButtonText={'Select Gender'}
                    // buttonTextAfterSelection={(selectedItem, index) => {
                    //   return selectedItem;
                    // }}
                    // rowTextForSelection={(item, index) => {
                    //   return item;
                    // }}
                    buttonStyle={
                      Editcase.isDealEdit
                        ? styles.disabledDropdownBtnStyle
                        : values.gender
                          ? styles.dropdown1BtnStyle
                          : styles.dropdown2BtnStyle
                    }
                    buttonTextStyle={styles.dropdown1BtnTxtStyle}
                    renderDropdownIcon={isOpened => {
                      return (
                        <FontAwesome
                          name={isOpened ? 'chevron-up' : 'chevron-down'}
                          color={'#444'}
                          size={18}
                        />
                      );
                    }}
                    dropdownIconPosition={'right'}
                    renderCustomizedButtonChild={() => (
                      <View>
                        <Text
                          style={{
                            color: formik.values.gender ? 'black' : 'grey',
                            fontSize: 16,
                          }}>
                          {formik.values.gender || 'Select Gender'}
                        </Text>
                      </View>
                    )}
                    dropdownStyle={styles.dropdown1DropdownStyle}
                    rowStyle={styles.dropdown1RowStyle}
                    rowTextStyle={styles.dropdown1RowTxtStyle}
                    disabled={Editcase.isDealEdit}
                  />
                </View>

                <View style={styles.dropdownView}>
                  {values.di_id ? (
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
                      Dairy Industries
                    </Text>
                  ) : null}
                  <SelectDropdown
                    data={dairyIndustries}
                    onSelect={selectedItem => {
                      setFieldValue('di_id', selectedItem.id);
                      setFieldValue('company_name', selectedItem.company_name);
                    }}
                    defaultButtonText="Select Dairy Industries"
                    buttonTextAfterSelection={selectedItem =>
                      selectedItem.company_name
                    }
                    rowTextForSelection={item => item.company_name}
                    buttonStyle={
                      Editcase.isDealEdit
                        ? styles.disabledDropdownBtnStyle
                        : values.di_id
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
                          style={{
                            color: values.di_id ? 'black' : 'grey',
                          }}>
                          {dairyIndustries.find(e => e.id === values?.di_id)
                            ?.company_name || 'Select Dairy Industries'}
                        </Text>
                      </View>
                    )}
                    dropdownStyle={styles.dropdown1DropdownStyle}
                    rowStyle={styles.dropdown1RowStyle}
                    rowTextStyle={styles.dropdown1RowTxtStyle}
                    disabled={Editcase.isDealEdit}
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
              </View>

              <View style={styles.dropdownView}>
                {values.cattle_type ? (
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
                    Cattle Type
                  </Text>
                ) : null}
                <SelectDropdown
                  data={cattleItems}
                  onSelect={selectedItem =>
                    setFieldValue('cattle_type', selectedItem.category)
                  }
                  defaultButtonText="Select Cattle Type"
                  buttonTextAfterSelection={selectedItem =>
                    selectedItem.category
                  }
                  renderCustomizedButtonChild={selectedItem => (
                    <View>
                      <Text style={{ color: 'black', paddingLeft: 7 }}>
                        {values.cattle_type || 'Select Cattle type'}
                      </Text>
                    </View>
                  )}
                  rowTextForSelection={item => item.category}
                  buttonStyle={
                    Editcase.isDealEdit
                      ? styles.disabledDropdownBtnStyle
                      : values.cattle_type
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
                      <Text>{item.category}</Text>
                    </View>
                  )}
                  disabled={Editcase.isDealEdit}
                />
              </View>

              <View style={styles.prescripGrp}>
                {presObj.map((prescs, index) => {
                  const selectedMedicines = [
                    ...new Set(
                      presObj.map(p => p.medicine_name).filter(Boolean),
                    ),
                  ];

                  const isAddMoreDisabled =
                    medicines.length <= selectedMedicines.length ||
                    Editcase.isDealEdit;

                  return (
                    <View
                      key={index}
                      style={{
                        flexDirection: 'row',
                        justifyContent: 'flex-start',
                        height: 62,
                        marginTop: 5,
                        marginBottom: 22,
                        marginLeft: '3%',
                      }}>
                      {values.madicines ? (
                        <Text
                          style={{
                            position: 'absolute',
                            left: 15,
                            top: -11,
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
                        defaultValue={medicines.find(
                          item => item.id === presObj[index].id,
                        )}
                        onSelect={selectedItem => {
                          const alreadySelected = selectedMedicines.includes(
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
                        buttonTextAfterSelection={selectedItem =>
                          selectedItem.medicine_name
                        }
                        rowTextForSelection={item => item.medicine_name}
                        renderCustomizedButtonChild={selectedItem => (
                          <View>
                            <Text
                              style={{
                                color: 'black',
                                paddingLeft: 7,
                              }}>
                              {selectedItem?.medicine_name ||
                                prescs?.medicine_name ||
                                'Select Medicine'}
                            </Text>
                          </View>
                        )}
                        buttonStyle={
                          prescs.medicine_name
                            ? styles.disabledMedicineDropdownBtnStyle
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
                        dropdownStyle={{
                          width: '60%',
                          padding: 10,
                        }}
                        rowStyle={styles.dropdown1RowStyle}
                        rowTextStyle={styles.dropdown1RowTxtStyle}
                        renderCustomizedRowChild={item => {
                          const isDisabled = selectedMedicines.includes(
                            item.medicine_name,
                          );
                          return (
                            <View
                              style={{
                                opacity: isDisabled ? 0.4 : 1,
                                padding: 10,
                              }}>
                              <Text
                                style={{
                                  color: isDisabled ? 'gray' : 'black',
                                }}>
                                {item.medicine_name}
                              </Text>
                            </View>
                          );
                        }}
                        disabled={Editcase.isDealEdit}
                      />

                      <TextInput
                        mode="outlined"
                        outlineColor="lightgreen"
                        activeOutlineColor="green"
                        label="Quantity"
                        onChangeText={text =>
                          handleQtyChanges(index, 'qty', text)
                        }
                        value={
                          prescs.qty !== undefined ? prescs.qty.toString() : '1'
                        }
                        style={styles.handleQtyChanges}
                        keyboardType="number-pad"
                        disabled={Editcase.isDealEdit}
                      />

                      {index > 0 && !Editcase.isDealEdit && (
                        <View style={styles.cancelMorePres}>
                          <TouchableOpacity
                            onPress={() => removeMorePrescrib(index)}>
                            <AntDesign
                              name="closecircle"
                              size={30}
                              color="red"
                            />
                          </TouchableOpacity>
                        </View>
                      )}
                      {!Editcase.isDealEdit && (
                        <View>
                          <TouchableOpacity
                            onPress={
                              !isAddMoreDisabled ? addMorePrescrib : null
                            }
                            style={
                              index < 1
                                ? [styles.addMorePres, { right: 50 }]
                                : styles.addMorePres
                            }
                            disabled={isAddMoreDisabled}>
                            <AntDesign
                              name="pluscircle"
                              size={30}
                              color={isAddMoreDisabled ? 'gray' : 'green'}
                            />
                          </TouchableOpacity>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 10,
                }}>
                <Text style={{ fontSize: 16 }}>Discount</Text>
                <RadioButton
                  value="0"
                  status={radioValue === '0' ? 'checked' : 'unchecked'}
                  onPress={() => handleRadioChange('0')}
                  color="green"
                  disabled={Editcase.isDealEdit}
                />
                <Text>0%</Text>
                <RadioButton
                  value="10"
                  status={radioValue === '10' ? 'checked' : 'unchecked'}
                  onPress={() => handleRadioChange('10')}
                  color="green"
                  disabled={Editcase.isDealEdit}
                />
                <Text>10%</Text>
                <RadioButton
                  value="20"
                  status={radioValue === '20' ? 'checked' : 'unchecked'}
                  onPress={() => handleRadioChange('20')}
                  color="green"
                  disabled={Editcase.isDealEdit}
                />
                <Text>20%</Text>
              </View>

              <TextInput
                mode="outlined"
                label="Deal Value (₹)"
                value={
                  total ? total.toString() : values.value?.toString() || ''
                }
                editable={false}
                keyboardType="number-pad"
                outlineColor={values.value ? 'lightgreen' : 'red'}
                disabled={Editcase.isDealEdit}
                style={{ marginTop: 9, width: '63%' }}
              />
              <View
                style={{
                  marginTop: -42,
                  width: '27%',
                  marginLeft: '70%',
                  borderColor: 'lightgreen',
                }}>
                <Button
                  color="green"
                  title="Calculate"
                  onPress={() => handleCalculate(radioValue)}
                  disabled={Editcase.isDealEdit}
                />
              </View>

              {Editcase.isDealEdit && (
                <View style={{ marginTop: 20 }}>
                  {Editcase?.prescription_obj?.order_id > 0 ? (
                    <Text style={{ color: 'gray', width: '100%' }}>
                      Order Id: {Editcase?.prescription_obj?.order_id}
                    </Text>
                  ) : null}
                </View>
              )}

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 10,
                }}>
                <Text style={{ fontWeight: '300', margin: 5 }}>Deal Status:</Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                  {radioButtonsLocal.map(button => (
                    <View
                      key={button.id}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}>
                      <RadioButton
                        value={button.value}
                        status={
                          dealStatus === button.value ? 'checked' : 'unchecked'
                        }
                        onPress={() =>
                          onPressRadioButton(button.id, button.value)
                        }
                        color="green"
                        disabled={Editcase.status === 'Closed'}
                      />
                      <Text
                        style={{
                          fontWeight:
                            button.value === dealStatus ? 'bold' : 'normal',
                          color: dealStatus === 'Closed' ? 'gray' : 'black',
                        }}>
                        {button.label}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <TextInput
                multiline
                mode="outlined"
                outlineColor={values.addcomment ? 'lightgreen' : 'red'}
                activeOutlineColor="green"
                label="Add comments"
                value={values.addcomment}
                onChangeText={handleChange('addcomment')}
                style={[styles.addCasefields, { height: 100 }]}
                placeholder="Add Comments"
                disabled={Editcase.status === 'Closed'}
              />
              {Editcase.isDealEdit && (
                <View style={{ fontWeight: '900', margin: 5 }}>
                  <Text style={{ color: 'gray' }}>FSO comments</Text>
                  <ScrollView
                    nestedScrollEnabled
                    style={{
                      height: 250,
                      marginTop: 7,
                      borderColor: '#bfbfbf',
                      borderWidth: 1.5,
                    }}>
                    <Text style={{ color: 'gray', paddingLeft: 10 }}>
                      {values.addcomment}
                    </Text>
                  </ScrollView>
                </View>
              )}

              <View
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  marginTop: 30,
                }}>
                <View style={{ width: 180, marginTop: 10 }}>
                  {isLoading ? (
                    <ActivityIndicator size="large" color="green" />
                  ) : (
                    <Button
                      color="green"
                      disabled={isLoading || Editcase?.status === 'Closed'}
                      onPress={() => {
                        if (isLoading) return;
                        if (Editcase?.isDealEdit === true) {
                          EditDeal();
                        } else {
                          handleSubmit();
                        }
                      }}
                      title={Editcase?.isDealEdit ? 'Save' : 'Submit'}
                    />
                  )}
                </View>
              </View>
            </View>
          </FormikProvider>
        </View>
      </View>
    </ScrollView>
  );
};

export default AddDeal;
