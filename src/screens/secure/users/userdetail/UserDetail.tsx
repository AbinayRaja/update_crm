/* eslint-disable react/jsx-no-duplicate-props */
import {
  Body,
  Container,
  Left,
  List,
  ListItem,
  Root,
  Text,
  View,
} from 'native-base';
import React, { useEffect, useRef, useState } from 'react';
import {
  BackHandler,
  FlatList,
  Button,
  Image,
  Modal,
  ScrollView,
  ToastAndroid,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import styles from './StyleSheet';
import { Form, FormikProvider, useFormik } from 'formik';
import { TrackEvent } from '../../../../lib/analytics';
import * as layout from '../../../../navigation/layouts';
import { Navigation } from 'react-native-navigation';
import TextAvatar from 'react-native-text-avatar';
import { AVATAR_TYPE, CASE_TYPE } from '../../../../../src/constants/constant';
import { Color } from '../../../../styles';
import { http, http1 } from '../../../../lib/http';
import EvilIcon from 'react-native-vector-icons/EvilIcons';
import PageLoader from '../../../../components/PageLoader';
import ComponentIds from '../../../../constants/componentIds';
import AlertMessage from '../../../../components/AlertMessage';
import { postfollowup } from '../../home/chat/Chat.action';
import moment from 'moment';
import DatePicker from 'react-native-date-picker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { create, toString } from 'lodash';
import { TextInput } from 'react-native-paper';
import { connect } from 'react-redux';
import * as Yup from 'yup';
import { store } from '../../../../redux/store';

// import { TextInput } from "react-native-paper";

const UserDetail = (props: any) => {
  const [modalVisible2, setModalVisible2] = useState(false);
  const [orderData, setOrderdata] = useState<any>([]);
  const [address, setAddress] = useState<any>('');
  const [farm, setFarm] = useState<any>('');
  const [iscart, setIscart] = useState<any>('');
  const data = [
    [
      {
        title: 'Title Text',
        id: 99125,
        key: 'item1',
        mobile_no: +919566632652,
        message: 'Delivered',
      },
      { title: 'Title Text', key: 'item1', message: 'Rejected', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1', id: 99067 },
      { title: 'Title Text', key: 'item1' },
      { title: 'Title Text', key: 'item1' },
      { title: 'Title Text', key: 'item1' },
    ],
  ];
  const userDetail: any = props.UserDetail;

  const [date, setDate] = useState<any>('');
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<any>();
  const [editAdd, setEditadd] = useState(false);
  const [editfarm, setEditfarm] = useState(false);
  const [edituser, setEdituser] = useState(false);
  const [isusercomment, setIsUsercomment] = useState(false);
  const [isuserfollowup, setIsUserfollowup] = useState(false);
  const [userComment, setUserComment] = useState<any>('');
  const [userallComment, setUserAllComment] = useState<any>('');
  const [user, setUser] = useState<any>({ di_id: null });

  const [company, setCompany] = useState([]);

  const [selectedType, setSelectedtype] = useState('Orders');
  const submit = (data: any) => {
    updateaddress(data).then((res: any) => { });
  };
  // const states = ['Tamil Nadu','Kerala','Karnataka','Andhra Pradesh','Telangana']
  const states: any = useRef([]);
  const gender = ['Male', 'Female', 'Transgender'];
  const shortCodes = [
    'RNR',
    'Busy',
    'Call Disconnected',
    'Not Connected',
    'Direct Treatment',
    'Direct consultation',
    'No Livestock',
    'General Enquiry',
  ];
  const [caseData, setCaseData] = useState<any>([]);
  const [pagination, setPagination] = useState<any>([]);
  const itemId = (data: any) => {
    return data.id.toString();
  };

  // useEffect(() => {
  //   Navigation.mergeOptions(props.componentId, {
  //     topBar: {
  //       title: {
  //         text: userDetail?.name,
  //         alignment: 'left',
  //       },
  //       subtitle: {
  //         text: userDetail?.mobile_no,
  //         alignment: 'center',
  //       },
  //     },
  //   });
  // }, []);

  Promise.all([MaterialIcons.getImageSource('call', 22, 'white')]).then(
    values => {
      const generalOptions = [
        {
          id: ComponentIds.CommentType,
          text: 'Add Comments',
          color: Color.darkColor,
          showAsAction: 'never',
        },
        {
          id: 'PhoneDialler',
          icon: values[0],
          color: Color.secondaryText,
          showAsAction: 'always',
        },
      ];
      const adminOptions = [
        {
          id: 'PhoneDialler',
          icon: values[0],
          color: Color.secondaryText,
          showAsAction: 'always',
        },
      ];
      Navigation.mergeOptions(props.componentId, {
        topBar: {
          // rightButtons:props.authData.data.role === 'Admin' ? adminOptions : generalOptions,
          rightButtons: generalOptions,
        },
      });
    },
  );

  const backAction = () => {
    Navigation.popTo(ComponentIds.Users);

    return true;
  };
  const listener = {
    componentDidAppear: () => {
      BackHandler.addEventListener('hardwareBackPress', backAction);
    },
    componentDidDisappear: () => {
      BackHandler.removeEventListener('hardwareBackPress', backAction);
    },
  };

  const unsubscribe = Navigation.events().registerComponentListener(
    listener,
    props.componentId,
  );

  const closeComment = () => {
    setDate('');
    setSelected('');
    setOpen(false);
  };
  const closeComment1 = () => {
    setDate('');
    setSelected('');
    setOpen(false);
    setModalVisible2(false);
    setIsUsercomment(false);
    setIsUserfollowup(false);
  };

  const frt_update = async () => {
    const param = {
      call_started_at: moment(new Date()).add().toDate().toString(),
    };
    await http
      .put(`v1/cro_comments/${userDetail.id}`, param)
      .then(res => { })
      .catch(err => {
        ToastAndroid.show(`Something went wrong,${err} `, ToastAndroid.BOTTOM);
      });
  };

  useEffect(() => {
    const navigationButtonEventListener =
      Navigation.events().registerNavigationButtonPressedListener(
        ({ buttonId }) => {
          switch (buttonId) {
            case ComponentIds.CommentType:
              setModalVisible2(true);
              break;
            case 'PhoneDialler':
              frt_update();
              Linking.openURL(`tel:${userDetail.mobile_no}`);
              break;
          }
        },
      );
    return () => {
      navigationButtonEventListener.remove();
      unsubscribe.remove();
    };
  }, []);
  const addressSchema = Yup.object({
    addline1: Yup.string().required('Door No./Street  is required'),
    addline2: Yup.string().required('Area / Village is required'),
    addline3: Yup.string().required(' Taluk / Town is required'),
    city: Yup.string().required('City / District is required'),
    state: Yup.string().required('State is required'),
    country: Yup.string().required('Country is required'),
    pincode: Yup.string()
      .matches(/^\d{6}$/, 'Pincode must be 6 digits')
      .required('Pincode is required'),
  });
  const getValidationSchema = () => {
    if (editAdd) {
      return addressSchema;
    }

    return Yup.object();
  };
  const formik = useFormik({
    enableReinitialize: true,
    initialValues: {
      id: '',
      addid: address?.id ? address?.id : '',
      addline1: address.address_line1 ? address.address_line1 : '',
      addline2: address?.address_line2 ? address?.address_line2 : '',
      addline3: address?.address_line3 ? address?.address_line3 : '',
      city: address?.city ? address?.city : '',
      state: address?.state ? address?.state : '',
      country: address?.country ? address?.country : 'India',
      pincode: address?.pincode ? address?.pincode : '',
      farmid: farm?.id ? farm?.id : '',
      landname: farm?.name ? farm?.name : '',
      landadd1: farm?.address_line1 ? farm?.address_line1 : '',
      landadd2: farm?.address_line2 ? farm?.address_line2 : '',
      landadd3: farm?.address_line3 ? farm?.address_line3 : '',
      landcity: farm?.city ? farm?.city : '',
      landstate: farm?.state ? farm?.state : '',
      landcountry: farm?.country ? farm?.country : '',
      landpincode: farm?.pincode ? farm?.pincode : '',
      landsize: farm?.total_land_size ? String(farm?.total_land_size) : '0',
      cows: farm?.cows ? String(farm?.cows) : '0',
      cow_calf: farm?.cow_calf ? String(farm?.cow_calf) : '0',
      cow_heifer: farm?.cow_heifer ? String(farm?.cow_heifer) : '0',
      milching_cows: farm?.milching_cows ? String(farm?.milching_cows) : '0',
      dry_cows: farm?.dry_cows ? String(farm?.dry_cows) : '0',
      baffalo_calf: farm?.baffalo_calf ? String(farm?.baffalo_calf) : '0',
      buffalo: farm?.buffalo ? String(farm?.buffalo) : '0',
      goats: farm?.goats ? String(farm?.goats) : '0',
      sheeps: farm?.sheeps ? String(farm?.sheeps) : '0',
      poultry: farm?.poultry ? String(farm?.poultry) : '0',
      pets: farm?.pets ? String(farm?.pets) : '0',
      name: user?.name ? user?.name : '',
      email: user?.email ? user?.email : '',
      alternate_no: user?.alternate_no ? user?.alternate_no : '',
      location: user?.location ? user?.location : '',
      profession: user?.profession ? user?.profession : '',
      gender: user?.gender ? user?.gender : '',
      age: user?.age ? user?.age : '',
      di_id: user.di_id ? user.di_id : '',
      shortcode: '',
      // di_id: '',
      company_name: '',
    },
    validationSchema: getValidationSchema(),

    onSubmit: async (values, { setErrors, setSubmitting }) => {
      try {
        if (editAdd) {
          const data = {
            id: values.addid,
            address_line1: values.addline1,
            address_line2: values.addline2,
            address_line3: values.addline3,
            city: values.city,
            state: values.state,
            country: values.country,
            pincode: values.pincode,
            default_address: 1,
            user_id: userDetail.id,
            // dairy: values.dairy,
          };
          if (address === '') {
            // if(values.addline1 !== '' && values.addline2 !== '' && values.addline3 !== '' && values.city !== '' && values.state !== '' && values.country !== '' && values.pincode !== ''){
            createaddress(data)
              .then((res: any) => {
                setEditadd(!editAdd);
                ToastAndroid.show(res.message, ToastAndroid.BOTTOM);
                getAddress();
              })
              .catch(err => {
                ToastAndroid.show(
                  'Something went wrong in creating address',
                  ToastAndroid.BOTTOM,
                );
              });
            // }
            // else{
            //   ToastAndroid.show("Please fill all the fields", ToastAndroid.BOTTOM)
            // }
          } else {
            // if(values.addline1 !== '' && values.addline2 !== '' && values.addline3 !== '' && values.city !== '' && values.state !== '' && values.country !== '' && values.pincode !== ''){
            updateaddress(data)
              .then((res: any) => {
                setEditadd(!editAdd);
                getAddress();
                ToastAndroid.show(
                  'Address updated successfully',
                  ToastAndroid.BOTTOM,
                );
              })
              .catch(err => {
                ToastAndroid.show(
                  'Somthing went wrong in updating address',
                  ToastAndroid.BOTTOM,
                );
              });
            // }else{
            //   ToastAndroid.show("Please fill all the fields", ToastAndroid.BOTTOM)
            // }
          }
        }
        if (editfarm) {
          const data = {
            address_line1: values.landadd1,
            address_line2: values.landadd2,
            address_line3: values.landadd3,
            city: values.landcity,
            state: values.landstate,
            country: values.landcountry,
            pincode: values.landpincode,
            land_size: values.landsize,
            cow_calf: Number(values.cow_calf),
            cow_heifer: Number(values.cow_heifer),
            milching_cows: Number(values.milching_cows),
            dry_cows: Number(values.dry_cows),
            baffalo_calf: Number(values.baffalo_calf),
            cows: Number(values.cows),
            buffalo: Number(values.buffalo),
            goats: Number(values.goats),
            sheeps: Number(values.sheeps),
            poultry: Number(values.poultry),
            pets: Number(values.pets),
          };
          if (farm === '') {
            // if(values.landadd1 !== '' && values.landadd2 !== '' && values.landadd3 !== '' && values.landcity !== '' && values.landcountry !== '' && values.landname !== '' && values.landstate !== '' && values.landpincode !== '' && values.landsize !== '' && values.cows !== '' && values.buffalo !== '' && values.goats !== '' && values.sheeps !== '' && values.poultry !== '' && values.pets !== ''){
            createform();

            // }else{
            //   ToastAndroid.show("Please fill all fields", ToastAndroid.BOTTOM)
            // }
          } else {
            // if(values.landadd1 !== '' && values.landadd2 !== '' && values.landadd3 !== '' && values.landcity !== '' && values.landcountry !== '' && values.landname !== '' && values.landstate !== '' && values.landpincode !== '' && values.landsize !== ''&& values.cows !== '' && values.buffalo !== '' && values.goats !== '' && values.sheeps !== '' && values.poultry !== '' && values.pets !== ''){
            updateFarm();
            // }else{
            //   ToastAndroid.show("Please fill all fields", ToastAndroid.BOTTOM)
            // }
          }
        }
        if (edituser) {
          // if(values.name === '' || values.email === '' || values.location === '' || values.profession === '' || values.alternate_no === ''){
          //   ToastAndroid.show("Please fill all fields", ToastAndroid.BOTTOM)
          // }
          // else if (values.alternate_no.length !== 10){
          //   ToastAndroid.show("Alternate number length should be 10", ToastAndroid.BOTTOM)
          // }else{
          updateUser();
          // }
        }
      } catch (error) { }
    },
  });

  const {
    values,
    errors,
    touched,
    isSubmitting,
    handleSubmit,
    handleChange,
    getFieldProps,
    setFieldValue,
  } = formik;

  useEffect(() => {
    if (props?.UserDetail?.mobile_no) {
      const params = {
        page:
          caseData?.pagination?.currentPage === undefined
            ? 1
            : caseData?.pagination?.currentPage + 1,
        perPage: 10,
        mobileNo: props?.UserDetail?.mobile_no,
      };
      http
        .get('/v1/conversations', { params })
        .then((response: any) => {
          setCaseData(response.conversations);
          setPagination(response.pagination);
        })
        .catch(err => { });
    }
  }, [props]);

  useEffect(() => {
    const listener = {
      componentDidAppear: () => {
        if (props?.UserDetail?.mobile_no) {
          const params = {
            page: 1,
            perPage: 10,
            mobileNo: props?.UserDetail?.mobile_no,
          };
          http
            .get('/v1/conversations', { params })
            .then((response: any) => {
              setCaseData(response.conversations);
              setPagination(response.pagination);
            })
            .catch(err => {
              ToastAndroid.show(
                `Something went wrong: ${err}`,
                ToastAndroid.SHORT,
              );
            });
        }
        // Add back button listener
        BackHandler.addEventListener('hardwareBackPress', backAction);
      },
      componentDidDisappear: () => {
        BackHandler.removeEventListener('hardwareBackPress', backAction);
      },
    };

    const unsubscribe = Navigation.events().registerComponentListener(
      listener,
      props.componentId,
    );

    return () => {
      unsubscribe.remove();
    };
  }, [props, backAction]);

  const getIscart = () => {
    http1
      .get(`/v1/user/mycart/${userDetail.id}`)
      .then((response: any) => {
        setIscart(response.data[0]);
      })
      .catch(err => { });
  };
  // const getDairyIndustries = async () => {
  //   try {
  //     const response = await http.get('/v1/admin/dairyindustries');

  //     const data = response.data.map(
  //       (item: {company_name: string}) => item.company_name,
  //     );
  //     setCompany(data);
  //   } catch (error) {
  //     console.error('Error fetching dairy industries:', error);
  //   }
  // };
  const getDairyIndustries = () => {
    http1
      .get('/v1/admin/dairyindustries')
      .then((response: any) => {
        setCompany(response.data);
      })
      .catch(err => {
        // console.error('Error fetching dairy industries:', err);
      });
  };
  const updateOrderStatus = (id: any, data1: any, status: any) => {
    http1
      .put(`/v1/admin/updateorder/${id}`, data1)
      .then((response: any) => {
        ToastAndroid.show(
          'Successfully updated order status',
          ToastAndroid.BOTTOM,
        );
        getData();
        const data = {
          internal_comments: `Updated Orderstatus to ${status} \n ${props.authData.data.name
            } \n ${moment(new Date()).format('yy-MM-d h:mm:ss a')}`,
          id: id,
        };
        http1
          .put(`/v1/admin/updateorder/${id}`, data)
          .then((response: any) => { })
          .catch((err: any) => { });
      })
      .catch((err: any) => {
        ToastAndroid.show('Something went wrong', ToastAndroid.BOTTOM);
      });
  };

  const getfarmDetails = () => {
    http1
      .get(`/v1/user/farm/${userDetail.id}`)
      .then((response: any) => {
        setFarm(response.data[0]);
      })
      .catch(err => { });
  };

  const getuserDetails = () => {
    http
      .get(`/v1/users/${userDetail?.id}`)
      .then((response: any) => {
        setUser(response);
      })
      .catch(err => { });
  };
  const getStates = async () => {
    const res: any = await http1.get('/v1/states');
    const data: any = [];
    res.data.map((state: any) => data.push(state.state_name));
    states.current = data;
  };

  const getAddress = async () => {
    const res: any = await http1.get(`/v1/user/useraddress/${userDetail.id}`);

    res.data.map((item: any) => {
      if (item.default_address === 1) {
        setAddress(item);
      }
    });
  };

  const getData = async () => {
    const res: any = await http1.get(`/v1/user/myorders/${userDetail.id}`);

    if (res?.code === 200) {
      res.data.forEach((ele: any) => {
        ele.order_date = `${moment(ele.order_date).format('L')} ${moment(
          ele.order_date,
        ).format('h:mm:ss a')}`;
        ele.payment_type = ele.payment_type === 0 ? 'COD' : 'ONLINE';
        switch (ele.order_status) {
          case 1:
            ele.order_status = 'Pending';
            ele.color = 'blue';
            break;
          case 2:
            ele.order_status = 'On The Way';
            ele.color = 'blue';
            break;
          case 3:
            ele.order_status = 'Delivered';
            ele.color = 'green';
            break;
          case 4:
            ele.order_status = 'Dispatched';
            ele.color = 'green';
            break;
          case 5:
            ele.order_status = 'Rejected';
            ele.color = 'red';
            break;
          case 6:
            ele.order_status = 'Verified';
            ele.color = 'orange';
            break;
          case 7:
            ele.order_status = 'Cancelled';
            ele.color = 'red';
            break;
          case 8:
            ele.order_status = 'Returned';
            ele.color = 'grey';
            break;
          default:
            ele.order_status = 'error code';
        }
      });
      setOrderdata(res.data);
    }
  };

  useEffect(() => {
    getData();
    getAddress();
    getStates();
    getuserDetails();
    getfarmDetails();
    getIscart();
    getDairyIndustries();
  }, []);

  const loadMore = () => {
    if (!pagination?.isLastPage) {
      const params = {
        page: pagination?.currentPage + 1,
        perPage: 10,
        mobileNo: userDetail.mobile_no,
      };
      // const params = {page:1,perPage:10,mobileNo:9566686672}
      // {"page":1,"perPage":10,"mobileNo":"9566686672"}
      http
        .get('/v1/conversations', { params })
        .then((response: any) => {
          setCaseData([...caseData, ...response.conversations]);
          setPagination({ ...pagination, ...response.pagination });
        })
        .catch(err => { });
    }
  };

  const updateUser = () => {
    var params: any;
    params = {};

    if (values.name !== '') {
      params.name = values.name;
    }
    if (values.location !== '') {
      params.location = values.location;
    }
    if (values.profession !== '') {
      params.profession = values.profession;
    }
    if (values.profession !== '') {
      params.profession = values.profession;
    }
    if (values.alternate_no !== '') {
      params.alternate_no = values.alternate_no;
    }
    if (values.gender !== '') {
      params.gender = values.gender;
    }
    if (values.age !== '') {
      params.age = values.age.toString();
    }
    if (values.di_id !== '') {
      params.di_id = values.di_id;
    }

    http
      .put(`/v1/users/${userDetail.id}`, params)
      .then((response: any) => {
        ToastAndroid.show(
          'Successfully updated user details',
          ToastAndroid.BOTTOM,
        );
        setEdituser(!edituser);
        getuserDetails();
      })
      .catch((error: any) => {
        ToastAndroid.show(
          'Something went wrong,cannot update user',
          ToastAndroid.BOTTOM,
        );
      });
  };

  const createform = () => {
    const params = {
      address_line1: values.landadd1,
      address_line2: values.landadd2,
      address_line3: values.landadd3,
      city: values.landcity,
      state: values.landstate,
      country: values.landcountry,
      pincode: values.landpincode,
      other_address_details: '',
      name: values.landname,
      total_land_size: Number(values.landsize),
      cows: Number(values.cows),
      buffalo: Number(values.buffalo),
      cow_calf: Number(values.cow_calf),
      cow_heifer: Number(values.cow_heifer),
      milching_cows: Number(values.milching_cows),
      dry_cows: Number(values.dry_cows),
      baffalo_calf: Number(values.baffalo_calf),
      goats: Number(values.goats),
      sheeps: Number(values.sheeps),
      poultry: Number(values.poultry),
      pets: Number(values.pets),
      user_id: userDetail?.id,
    };
    //     const params = {
    //       name: "",
    // total_land_size: 1,
    // user_id: 85286,
    // cows: 0,
    // buffalo: 0,
    // goats: 0,
    // sheeps: 0,
    // poultry: 0,
    // pets: 0,
    // address_line1: "",
    // address_line2: "",
    // address_line3: "",
    // city: "",
    // state: "",
    // country: "",
    // other_address_details: "",
    // pincode: ""
    //     }
    http1
      .post('/v1/user/farm', params)
      .then((response: any) => {
        ToastAndroid.show(
          'Successfully created farm details',
          ToastAndroid.BOTTOM,
        );
        setEditfarm(!editfarm);
        getfarmDetails();
      })
      .catch((error: any) => {
        ToastAndroid.show(
          'Something went wrong in creating farm details',
          ToastAndroid.BOTTOM,
        );
      });
  };

  const updateFarm = () => {
    const params = {
      address_type: 'farm',
      address_line1: values.landadd1,
      address_line2: values.landadd2,
      address_line3: values.landadd3,
      city: values.landcity,
      state: values.landstate,
      country: values.landcountry,
      pincode: values.landpincode,
      other_address_details: '',
      name: values.landname,
      total_land_size: values.landsize,
      cows: Number(values.cows),
      cow_calf: Number(values.cow_calf),
      cow_heifer: Number(values.cow_heifer),
      milching_cows: Number(values.milching_cows),
      dry_cows: Number(values.dry_cows),
      baffalo_calf: Number(values.baffalo_calf),
      buffalo: Number(values.buffalo),
      goats: Number(values.goats),
      sheeps: Number(values.sheeps),
      poultry: Number(values.poultry),
      pets: Number(values.pets),
      user_id: userDetail?.id,
    };
    http1
      .put(`/v1/user/farm/${values.farmid}`, params)
      .then((response: any) => {
        ToastAndroid.show(
          'Successfully updated farm details',
          ToastAndroid.BOTTOM,
        );
        setEditfarm(!editfarm);
        getfarmDetails();
      })
      .catch((error: any) => {
        ToastAndroid.show(
          'Something went wrong in updating farm details',
          ToastAndroid.BOTTOM,
        );
      });
  };

  const updateaddress = async (data: any) => {
    const params = {
      address_line1: data.address_line1,
      address_line2: data.address_line2,
      address_line3: data.address_line3,
      city: data.city,
      state: data.state,
      country: data.country,
      pincode: data.pincode,
      // user_id:userDetail.id
    };

    const res = await http1
      .put(`/v1/admin/useraddress/${data.id}`, params)
      .then((res: any) => {
        return res;
      })
      .catch((err: any) => {
        ToastAndroid.show(`somthing went wrong ${err}`, ToastAndroid.SHORT);
      });
    return res;
  };
  const createaddress = async (data: any) => {
    const params = {
      address_type: 'Home',
      address_line1: data.address_line1,
      address_line2: data.address_line2,
      address_line3: data.address_line3,
      city: data.city,
      state: data.state,
      country: data.country,
      pincode: data.pincode,
      default_address: 1,
      ref_id: userDetail.id,
      other_address_details: '',
    };

    const res = await http1
      .post('/v1/user/useraddress', params)
      .then((res: any) => {
        return res;
      })
      .catch(err => {
        ToastAndroid.show(`somthing went wrong ${err}`, ToastAndroid.SHORT);
      });
    return res;
  };

  const getCaseDetails = (id: any) => {
    http
      .get(`/v1/conversations/${id}`)
      .then(response => {
        onPresscase(response);
      })
      .catch(err => {
        ToastAndroid.show(`somthing went wrong ${err}`, ToastAndroid.SHORT);
      });
  };

  // const onPresscase = (item: any) => {
  //   TrackEvent('chat_detail_clicked', {
  //     conversation_id: item.id,
  //   });

  //   // Clone ViewPage layout (do not mutate original)
  //   const chatLayout = JSON.parse(JSON.stringify(layout.ViewPage));

  //   chatLayout.component.options.topBar.title.text = item.mobile_no;
  //   chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;

  //   chatLayout.component.passProps.ChatDetail = item;

  //   Navigation.push(props.componentId, chatLayout);
  // };
  const webAdminRole = store.getState().auth.data.web_admin_role;

  const onPresscase = (item: any) => {
    const addCaseLayout: any = layout.ViewPage;

    addCaseLayout.component.passProps.ViewPage = {
      isDeal: false,
      webAdminRole: props.authData.data.web_admin_role,
      userDetails: item,
    };

    // addCaseLayout.component.options.topBar.title.text = `View Case: ${props.id}`;
    // addCaseLayout.component.options.topBar.subtitle.text = `Last synced on ${props.created_at}`;
    addCaseLayout.component.options = {
      topBar: {
        title: {
          text: `View Case: ${item.id}`,
          fontSize: 17,
          color: 'white',
          alignment: 'center',
        },
        subtitle: {
          text: `Created At ${moment(item.created_at).format(
            'DD-MM-YYYY,h:mm',
          )}`,
          fontSize: 11,
          color: 'white',
          alignment: 'center',
        },
        background: {
          color: 'green',
        },
      },
    };

    Navigation.push(props.componentId, addCaseLayout);
  };

  const sendComment = () => {
    if (date !== '') {
      postfollowup(userDetail?.id, date, props.authData.data.id)
        .then((res: any) => {
          ToastAndroid.show(
            'Followup time added Successfully',
            ToastAndroid.BOTTOM,
          );

          closeComment();
          setDate('');
          setOpen(false);
        })
        .catch(err => {
          ToastAndroid.show('Something went wrong', ToastAndroid.BOTTOM);
        });
    }
  };

  const getUserComments = async () => {
    http
      .get(`/v1/users/${userDetail?.id}`)
      .then((response: any) => {
        setUserAllComment(response.cro_comments);
      })
      .catch(err => {
        ToastAndroid.show(`somthing went wrong ${err}`, ToastAndroid.SHORT);
      });
  };
                                  
  useEffect(() => {
    getUserComments();
  }, []);

  const sendComment1 = () => {
    if (userComment !== '' || values.shortcode !== '') {
      http
        .put(`/v1/users/${userDetail?.id}/add_comments`, {
          short_code: values.shortcode,
          cro_comments: userComment,
        })
        .then((response: any) => {
          ToastAndroid.show('Comment added Successfully', ToastAndroid.BOTTOM);
          // setCaseData(response.conversations)
          // setPagination(response.pagination)
          closeComment1();
          setUserComment('');
          getUserComments();
        })
        .catch(err => {
          ToastAndroid.show(`somthing went wrong ${err}`, ToastAndroid.SHORT);
        });
    }
  };

  const backToviewcomments = () => {
    setIsUsercomment(false);
    setIsUserfollowup(false);
    setUserComment('');
    setDate('');
    setOpen(false);
  };

  const copyUseraddtoFarmadd = () => {
    if (address !== '') {
      setFieldValue('landadd1', values.addline1);
      setFieldValue('landadd2', values.addline2);
      setFieldValue('landadd3', values.addline3);
      setFieldValue('landcity', values.pincode);
      setFieldValue('landstate', values.state);
      setFieldValue('landcountry', values.country);
      setFieldValue('landpincode', values.pincode);
    }
  };
  const onPresscart = (item: any) => {
    TrackEvent('chat_detail_clicked', {
      conversation_id: item.id,
    });
    const chatLayout: any = layout.Orderview;
    // chatLayout.component.options.topBar.title.text = item.mobile_no;
    // chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;
    chatLayout.component.passProps.Orderview = { item: item };
    chatLayout.component.passProps.Orderview.auth = props.authData.data;
    chatLayout.component.passProps.Orderview.isorder = false;
    chatLayout.component.passProps.Orderview.userId = userDetail?.id;
    chatLayout.component.passProps.Orderview.updateorder = updateOrderStatus;
    Navigation.push(props.componentId, chatLayout);
  };
  const onPressorder = (item: any) => {
    TrackEvent('chat_detail_clicked', {
      conversation_id: item.id,
    });
    const chatLayout: any = layout.Orderview;
    // chatLayout.component.options.topBar.title.text = item.mobile_no;
    // chatLayout.component.options.topBar.subtitle.text = `Case.No: ${item.id}`;
    chatLayout.component.passProps.Orderview = item;
    chatLayout.component.passProps.Orderview.auth = props.authData.data;
    chatLayout.component.passProps.Orderview.isorder = true;
    chatLayout.component.passProps.Orderview.updateorder = updateOrderStatus;
    Navigation.push(props.componentId, chatLayout);
  };

  const resnderDataorder = (item: any) => {
    return (
      <TouchableOpacity
        style={{
          padding: 10,
          paddingTop: 15,
          paddingBottom: 15,
          backgroundColor: '#f2f2f2',
          marginBottom: 5,
          borderRadius: 10,
        }}
        onPress={() => onPressorder(item)}>
        <View>
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
            }}>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              <Text
                style={{
                  fontWeight: '700',
                  color: 'blue',
                }}>{`#${item?.item?.id}`}</Text>
              {Number(item?.item?.order_type) === 1 && (
                <Text style={{ color: 'grey', marginLeft: 4 }}>(feed)</Text>
              )}
            </View>
            <Text
              style={{ color: 'green' }}>{`₹ ${item?.item?.total_amount}`}</Text>
          </View>
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 5,
            }}>
            <Text
              style={
                item?.item?.color
                  ? { color: item?.item?.color }
                  : { color: 'black' }
              }>
              {item?.item?.order_status}
            </Text>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'flex-start',
                alignItems: 'center',
              }}>
              <Icon name="clockcircleo" size={14} color="black" />
              <Text style={{ color: 'black', marginLeft: 5 }}>
                {item?.item?.order_date}
              </Text>
            </View>
          </View>
          <View
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginTop: 5,
            }}>
            <TouchableOpacity>
              <Text style={{ fontWeight: '700' }}>
                {item?.item?.payment_type}
              </Text>
            </TouchableOpacity>
            {/* <Text style={{color:'#737373'}}>Items: 2-keedo,3-revivol</Text> */}
            <Icon name="arrowright" size={14} color="blue" />
          </View>
        </View>
      </TouchableOpacity>
    );
  };
  const resnderDatacase = (data: any) => {
    const avatar = AVATAR_TYPE[data.item.message_type];
    return (
      <TouchableOpacity
        style={{ backgroundColor: '#f2f2f2', marginBottom: 5, borderRadius: 10 }}>
        <List>
          <ListItem
            avatar={true}
            onPress={() => getCaseDetails(data?.item?.id)}>
            <Left style={{ alignSelf: 'center' }}>
              <TextAvatar
                backgroundColor={
                  avatar?.color === undefined
                    ? Color.type_requested
                    : avatar.color
                }
                size={60}
                type={'circle'}>
                {avatar?.text === undefined ? 'UD' : avatar.text}
              </TextAvatar>
            </Left>
            <Body>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                <Text style={{ color: 'black', fontSize: 16 }}>
                  Case: {data.item.id}
                </Text>
                <Text style={styles.timeStyle}>
                  {moment(data.item.updated_at).fromNow()}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 5,
                }}>
                <Text style={{ fontSize: 15, color: 'grey' }}>
                  {data.item.cattle_type}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    fontSize: 14,
                    color: 'grey',
                    maxWidth: '70%',
                    textAlign: 'right',
                    marginRight: 15,
                  }}>
                  {data.item.message_type}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 5,
                }}>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <MaterialIcons name="assignment-ind" color="grey" size={13} />
                  <Text numberOfLines={1} style={styles.asssignText}>
                    {data?.item?.assigned_to === null
                      ? 'No assigne'
                      : data?.item?.assigned_to}
                  </Text>
                </View>

                <Icon
                  name="arrowright"
                  size={18}
                  color="blue"
                  style={{ marginRight: 15 }}
                />
              </View>
            </Body>
          </ListItem>
        </List>
      </TouchableOpacity>
    );
  };
  function onChangeText(
    handleChange: {
      (e: React.ChangeEvent<any>): void;
      <T_1 = string | React.ChangeEvent<any>>(
        field: T_1,
      ): T_1 extends React.ChangeEvent<any>
        ? void
        : (e: string | React.ChangeEvent<any>) => void;
    },
    arg1: string,
  ) {
    throw new Error('Function not implemented.');
  }

  return (
    <Root>
      <Container>
        <ScrollView>
          <View
            style={{
              padding: 10,
              paddingLeft: 20,
              paddingRight: 20,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              backgroundColor: '#f2f2f2',
            }}>
            <TouchableOpacity
              style={{
                display: 'flex',
                flexDirection: 'column',
                marginTop: 5,
                alignItems: 'center',
                justifyContent: 'center',
                borderBottomWidth: 1,
                borderBottomColor: 'green',
                paddingBottom: 10,
              }}
              onPress={() => {
                setEdituser(!edituser);
                setEditfarm(false);
                setEditadd(false);
              }}>
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  marginTop: 5,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                <View>
                  {/* <Text style={{fontSize:18,fontWeight:'700'}}>User Details</Text> */}
                  <Icon name="user" size={25} color="black" />
                </View>
                {/* <Text numberOfLines={1} style={{marginLeft:8,width:210}}>Name:8,email:10,location:91,profession:farmer</Text> */}
                <TouchableOpacity
                  onPress={() => {
                    setEdituser(!edituser);
                    setEditfarm(false);
                    setEditadd(false);
                  }}
                  style={{ marginLeft: 10 }}>
                  <Icon name="edit" size={14} color="blue" />
                </TouchableOpacity>
              </View>
              <View>
                {values.name === '' &&
                  values.email === '' &&
                  values.location === '' &&
                  values.age === '' &&
                  values.profession === '' ? (
                  <Text>Please fill the profile </Text>
                ) : (
                  <Text numberOfLines={1} style={{ marginLeft: 8 }}>
                    {/* {(values.name && values.email && values.location && values.profession === '')  ? 'Please fill the profile':null} */}
                    {values.name !== '' && values.name}
                    {values.email !== '' && `, ${values.email}`}
                    {values.alternate_no !== '' && `, ${values.alternate_no}`}
                    {values.location !== '' && `, ${values.location}`}
                    {values.profession !== '' && `, ${values.profession}`}
                    {values.gender !== '' && `, ${values.gender}`}
                    {values.age !== '' && `, ${values.age}`}

                    {values.di_id !== '' && `, ${values.di_id}`}

                    {/* {`${values?.name},${values?.email},${values?.location},${values?.profession}`} */}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
            {edituser && (
              <View style={{ marginTop: 10, marginBottom: 10 }}>
                <FormikProvider value={formik}>
                  <View>
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Name"
                      style={styles.inputText}
                      onChangeText={handleChange('name')}
                      // onChange={handleChange('addline1')}
                      // onBlur={handleBlur('addline1')}
                      value={values?.name}
                    />

                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Email"
                      style={styles.inputText}
                      // {...getFieldProps("addline2")}
                      onChangeText={handleChange('email')}
                      // onBlur={handleBlur('addline2')}
                      value={values?.email}
                    />
                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Alternate Mobile Number"
                      style={styles.inputText}
                      keyboardType="numeric"
                      // {...getFieldProps("addline2")}
                      onChangeText={handleChange('alternate_no')}
                      // onBlur={handleBlur('addline2')}
                      value={values?.alternate_no}
                    />
                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Location"
                      style={styles.inputText}
                      // {...getFieldProps("addline3")}
                      onChangeText={handleChange('location')}
                      // onBlur={handleBlur('addline3')}
                      value={values?.location}
                    />
                    {/* <View style={{marginBottom: 10, width: '100%'}}>
                      <SelectDropdown
                        data={states.current}
                        onSelect={(selectedItem, index) => {
                          setFieldValue('location', selectedItem);
                        }}
                        defaultButtonText={'Select state'}
                        buttonTextAfterSelection={(selectedItem, index) => {
                          return selectedItem;
                        }}
                        rowTextForSelection={(item, index) => {
                          return item;
                        }}
                        buttonStyle={styles.dropdown1BtnStyle}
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
                        renderCustomizedButtonChild={(selectedItem, index) => {
                          return (
                            <View>
                              <Text
                                style={
                                  values?.state !== ''
                                    ? {color: 'black'}
                                    : {color: 'grey'}
                                }>
                                {values?.location !== ''
                                  ? values?.location
                                  : 'Select State'}
                              </Text>
                            </View>
                          );
                        }}
                        dropdownStyle={styles.dropdown1DropdownStyle}
                        rowStyle={styles.dropdown1RowStyle}
                        rowTextStyle={styles.dropdown1RowTxtStyle}
                      />
                    </View> */}
                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Profession"
                      // {...getFieldProps("city")}
                      onChangeText={handleChange('profession')}
                      style={styles.inputText}
                      // onBlur={handleBlur('city')}
                      value={values?.profession}
                    />
                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Age"
                      // {...getFieldProps("city")}
                      onChangeText={handleChange('age')}
                      style={styles.inputText}
                      // onBlur={handleBlur('city')}
                      value={values?.age.toString()}
                    />
                    <SelectDropdown
                      data={gender}
                      onSelect={(selectedItem, index) => {
                        setFieldValue('gender', selectedItem);
                      }}
                      defaultButtonText={'Select Gender'}
                      buttonTextAfterSelection={(selectedItem, index) => {
                        return selectedItem;
                      }}
                      rowTextForSelection={(item, index) => {
                        return item;
                      }}
                      buttonStyle={styles.dropdown1BtnStyle}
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
                      renderCustomizedButtonChild={(selectedItem, index) => {
                        return (
                          <View>
                            <Text
                              style={
                                values?.gender !== ''
                                  ? { color: 'black' }
                                  : { color: 'grey' }
                              }>
                              {values?.gender !== ''
                                ? values?.gender
                                : 'Select Gender'}
                            </Text>
                          </View>
                        );
                      }}
                      dropdownStyle={styles.dropdown1DropdownStyle}
                      rowStyle={styles.dropdown1RowStyle}
                      rowTextStyle={styles.dropdown1RowTxtStyle}
                    />
                    <View
                      style={{
                        position: 'relative',
                        top: 14,
                        width: '100%',
                        marginBottom: 10,
                      }}>
                      <SelectDropdown
                        data={company}
                        onSelect={(selectedItem, index) => {
                          setFieldValue('di_id', selectedItem.id);
                          setFieldValue(
                            'company_name',
                            selectedItem.company_name,
                          );
                        }}
                        defaultButtonText="Select dairy industries"
                        buttonTextAfterSelection={selectedItem =>
                          selectedItem.company_name
                        }
                        rowTextForSelection={item => item.company_name}
                        buttonStyle={styles.dropdown1BtnStyle}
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
                              style={{ color: values?.di_id ? 'black' : 'grey' }}>
                              {/* {company.some(e => e.id === values?.di_id)
                                ? company.find(e => e.id === values?.di_id)
                                    ?.company_name || 'Select dairy industries'
                                : 'Select dairy industries'} */}
                              {company.find(e => e.id === values?.di_id)
                                ?.company_name || 'Select dairy industries'}
                            </Text>
                          </View>
                        )}
                        dropdownStyle={styles.dropdown1DropdownStyle}
                        rowStyle={styles.dropdown1RowStyle}
                        rowTextStyle={styles.dropdown1RowTxtStyle}
                      />
                    </View>
                    <View
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginTop: 20,
                      }}>
                      <View style={{ width: 180 }}>
                        <Button
                          color="green"
                          onPress={handleSubmit}
                          title="Submit"
                        />
                      </View>
                    </View>
                    {/* <Button onPress={handleSubmit} title="Submit" /> */}
                  </View>

                  {/* </Formik> */}
                </FormikProvider>
              </View>
            )}
            <TouchableOpacity
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                marginTop: 5,
                borderBottomWidth: 1,
                borderBottomColor: 'green',
                paddingBottom: 10,
              }}
              onPress={() => {
                setEditadd(!editAdd);
                setEditfarm(false);
                setEdituser(false);
              }}>
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginTop: 5,
                }}>
                <Icon name="enviromento" size={25} color="black" />
                <TouchableOpacity
                  onPress={() => {
                    setEditadd(!editAdd);
                    setEditfarm(false);
                    setEdituser(false);
                  }}
                  style={{ marginLeft: 10 }}>
                  <Icon name="edit" size={14} color="blue" />
                </TouchableOpacity>
              </View>
              <View>
                {values.addline3 === '' &&
                  values.city === '' &&
                  values.pincode === '' ? (
                  <Text>Please fill the address</Text>
                ) : (
                  <Text numberOfLines={1} style={{ marginLeft: 8 }}>
                    {/* {(values.addline3 && values.city && values.pincode) === '' ? 'Please fill address':null} */}
                    {values.addline3 !== '' && values.addline3}
                    {values.city !== '' && `, ${values.city}`}
                    {values.pincode !== '' && `- ${values.pincode}`}
                    {/* {values.profession !== '' && `, ${values.profession}`} */}
                    {/* {`${values?.name},${values?.email},${values?.location},${values?.profession}`} */}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
            {editAdd && (
              <View style={{ marginTop: 10, marginBottom: 10 }}>
                <FormikProvider value={formik} enableReinitialize={true}>
                  <View>
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="House/Flat Number/Street Name, Locality"
                      style={styles.inputText}
                      onChangeText={handleChange('addline1')}
                      // onChange={handleChange('addline1')}
                      // onBlur={handleBlur('addline1')}
                      value={values.addline1}
                      outlineColor={
                        values?.addline1 !== '' ? 'lightgreen' : 'red'
                      }
                    />

                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Village/Town/City Name"
                      style={styles.inputText}
                      // {...getFieldProps("addline2")}
                      onChangeText={handleChange('addline2')}
                      // onBlur={handleBlur('addline2')}
                      value={values.addline2}
                      outlineColor={
                        values?.addline2 !== '' ? 'lightgreen' : 'red'
                      }
                    />
                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Post Office Name
"
                      style={styles.inputText}
                      {...getFieldProps('addline3')}
                      onChangeText={handleChange('addline3')}
                      // onBlur={handleBlur('addline3')}
                      value={values.addline3}
                      outlineColor={
                        values?.addline3 !== '' ? 'lightgreen' : 'red'
                      }
                    />
                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="City / District"
                      // {...getFieldProps("city")}
                      onChangeText={handleChange('city')}
                      style={styles.inputText}
                      // onBlur={handleBlur('city')}
                      value={values.city}
                      outlineColor={values?.city !== '' ? 'lightgreen' : 'red'}
                    />
                    <View style={{ marginBottom: 10 }}>
                      <Text
                        style={{
                          marginBottom: 5,
                          color: 'black',
                          fontWeight: 'bold',
                        }}>
                        Select State
                      </Text>

                      <SelectDropdown
                        data={states.current}
                        onSelect={(selectedItem, index) => {
                          setFieldValue('state', selectedItem);
                        }}
                        defaultButtonText={'Select state'}
                        buttonTextAfterSelection={(selectedItem, index) => {
                          return selectedItem;
                        }}
                        rowTextForSelection={(item, index) => {
                          return item;
                        }}
                        buttonStyle={
                          values.state
                            ? styles.dropdownMedicine1BtnStyle
                            : styles.dropdownMedicine2BtnStyle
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
                        renderCustomizedButtonChild={(selectedItem, index) => {
                          return (
                            <View>
                              <Text
                                style={
                                  values?.state !== ''
                                    ? { color: 'black' }
                                    : { color: 'grey' }
                                }>
                                {values?.state !== ''
                                  ? values?.state
                                  : 'Select State'}
                              </Text>
                            </View>
                          );
                        }}
                        dropdownStyle={styles.dropdown1DropdownStyle}
                        rowStyle={styles.dropdown1RowStyle}
                        rowTextStyle={styles.dropdown1RowTxtStyle}
                      />
                    </View>

                    {/* <TextInput
                  label="State"
                  style={styles.inputText}
                onChangeText={handleChange('state')}
                  value={values.state}
                /> */}
                    <TextInput
                      //   name="email"
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Country"
                      style={styles.inputText}
                      onChangeText={handleChange('country')}
                      // {...getFieldProps("country")}
                      // onBlur={handleBlur('country')}
                      value={values.country}
                      outlineColor={
                        values?.country !== '' ? 'lightgreen' : 'red'
                      }
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Pincode"
                      style={styles.inputText}
                      outlineColor={
                        values?.pincode !== '' ? 'lightgreen' : 'red'
                      }
                      onChangeText={handleChange('pincode')}
                      // {...getFieldProps("pincode")}
                      // onBlur={handleBlur('pincode')}
                      value={values.pincode}
                    />
                    <View
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginTop: 20,
                      }}>
                      <View style={{ width: 180 }}>
                        <Button
                          color="green"
                          onPress={handleSubmit}
                          title="Submit"
                        />
                      </View>
                    </View>
                    {/* <Button onPress={handleSubmit} title="Submit" /> */}
                  </View>

                  {/* </Formik> */}
                </FormikProvider>
              </View>
            )}
            <TouchableOpacity
              style={{
                display: 'flex',
                flexDirection: 'column',
                marginTop: 5,
                alignItems: 'center',
                borderBottomWidth: 1,
                borderBottomColor: 'green',
                paddingBottom: 10,
              }}
              onPress={() => {
                setEditfarm(!editfarm);
                setEditadd(false);
                setEdituser(false);
              }}>
              <View
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  marginTop: 5,
                  alignItems: 'center',
                }}>
                <Icon name="picture" size={25} color="black" />
                <TouchableOpacity
                  onPress={() => {
                    setEditfarm(!editfarm);
                    setEditadd(false);
                    setEdituser(false);
                  }}
                  style={{ marginLeft: 10 }}>
                  <Icon name="edit" size={14} color="blue" />
                </TouchableOpacity>
              </View>
              {/* <View>
                    <Text numberOfLines={1} style={{marginLeft:8}}>land size:8,cow:10,goat:91,buffalo:9,sheep:20,other:3....</Text>
                    </View> */}
              <View>
                {values.landsize === '' &&
                  values.cows === '' &&
                  values.buffalo === '' &&
                  values.goats === '' &&
                  values.sheeps === '' &&
                  values.poultry === '' &&
                  values.pets === '' ? (
                  <Text>Please fill farm details</Text>
                ) : (
                  <Text numberOfLines={1} style={{ marginLeft: 8 }}>
                    {/* {(values.landsize && values.cows && values.buffalo && values.goats && values.sheeps && values.poultry && values.pets) === '' ? 'Please fill farm details':null} */}
                    {values.landsize !== '' && `landsize:${values.landsize}`}
                    {values.cows !== '' && `, cow:${values.cows}`}
                    {values.buffalo !== '' && `, buffalo:${values.buffalo}`}
                    {values.goats !== '' && `, goats:${values.goats}`}
                    {values.sheeps !== '' && `, sheep:${values.sheeps}`}
                    {values.poultry !== '' && `, poultry:${values.poultry}`}
                    {values.pets !== '' && `, sheep:${values.pets}`}
                    {/* {`${values?.name},${values?.email},${values?.location},${values?.profession}`} */}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
            {editfarm && (
              <View>
                <FormikProvider value={formik}>
                  <View style={{ marginTop: 10, marginBottom: 10 }}>
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Farm Name"
                      style={styles.inputText}
                      onChangeText={handleChange('landname')}
                      // onChange={handleChange('addline1')}
                      // onBlur={handleBlur('addline1')}
                      value={values.landname}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Land size (in acres) "
                      style={styles.inputText}
                      onChangeText={handleChange('landsize')}
                      // onChange={handleChange('addline1')}
                      // onBlur={handleBlur('addline1')}
                      value={values.landsize}
                    />

                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Cow"
                      style={styles.inputText}
                      onChangeText={handleChange('cows')}
                      value={values.cows}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Cow Calf"
                      style={styles.inputText}
                      onChangeText={handleChange('cow_calf')}
                      value={values.cow_calf}
                    />

                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Cow Heifer"
                      style={styles.inputText}
                      onChangeText={handleChange('cow_heifer')}
                      value={values.cow_heifer}
                    />

                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Milching Cows"
                      style={styles.inputText}
                      onChangeText={handleChange('milching_cows')}
                      value={values.milching_cows}
                    />

                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Dry Cows"
                      style={styles.inputText}
                      onChangeText={handleChange('dry_cows')}
                      value={values.dry_cows}
                    />

                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Baffalo Calf"
                      style={styles.inputText}
                      onChangeText={handleChange('baffalo_calf')}
                      value={values.baffalo_calf}
                    />

                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Buffalo"
                      style={styles.inputText}
                      onChangeText={handleChange('buffalo')}
                      value={values.buffalo}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Goats"
                      style={styles.inputText}
                      onChangeText={handleChange('goats')}
                      value={values.goats}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Sheeps"
                      style={styles.inputText}
                      onChangeText={handleChange('sheeps')}
                      value={values.sheeps}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Poultry"
                      style={styles.inputText}
                      onChangeText={handleChange('poultry')}
                      value={values.poultry}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="pets"
                      style={styles.inputText}
                      onChangeText={handleChange('pets')}
                      value={values.pets}
                    />
                    <TouchableOpacity
                      style={{
                        borderTopColor: 'green',
                        borderTopWidth: 1,
                        alignItems: 'flex-end',
                      }}
                      onPress={() => {
                        copyUseraddtoFarmadd();
                      }}>
                      <Text style={{ color: 'blue', fontSize: 14, padding: 10 }}>
                        {' '}
                        copy from user address{' '}
                      </Text>
                    </TouchableOpacity>
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="House/Flat Number/Street Name, Locality"
                      style={styles.inputText}
                      onChangeText={handleChange('landadd1')}
                      // onChange={handleChange('addline1')}
                      // onBlur={handleBlur('addline1')}
                      value={values.landadd1}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      //   name="email"
                      label="Village/Town/City Name"
                      style={styles.inputText}
                      // {...getFieldProps("addline2")}
                      onChangeText={handleChange('landadd2')}
                      // onBlur={handleBlur('addline2')}
                      value={values.landadd2}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      //   name="email"
                      label="Post Office Name
"
                      style={styles.inputText}
                      // {...getFieldProps("addline3")}
                      onChangeText={handleChange('landadd3')}
                      // onBlur={handleBlur('addline3')}
                      value={values.landadd3}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      //   name="email"
                      label="City / District"
                      // {...getFieldProps("city")}
                      onChangeText={handleChange('landcity')}
                      style={styles.inputText}
                      // onBlur={handleBlur('city')}
                      value={values.landcity}
                    />
                    {/* <TextInput
                mode="outlined"
                outlineColor='lightgreen'
                activeOutlineColor='green'
                  label="State"
                  style={styles.inputText}
                onChangeText={handleChange('landstate')}
                  value={values.landstate}
                /> */}

                    <View style={{ marginBottom: 10, width: '100%' }}>
                      <SelectDropdown
                        data={states}
                        // defaultValueByIndex={1}
                        // defaultValue={dropValue}
                        onSelect={(selectedItem, index) => {
                          //   onChangeText(selectedItem, 'gender')
                          // setDropValue(selectedItem)
                          setFieldValue('landstate', selectedItem);
                        }}
                        defaultButtonText={'Select  state'}
                        buttonTextAfterSelection={(selectedItem, index) => {
                          return selectedItem;
                        }}
                        rowTextForSelection={(item, index) => {
                          return item;
                        }}
                        buttonStyle={styles.dropdown1BtnStyle}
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
                        renderCustomizedButtonChild={(selectedItem, index) => {
                          return (
                            <View>
                              <Text
                                style={
                                  values?.state !== ''
                                    ? { color: 'black' }
                                    : { color: 'grey' }
                                }>
                                {values?.landstate !== ''
                                  ? values?.landstate
                                  : 'Select State'}
                              </Text>
                            </View>
                          );
                        }}
                        dropdownStyle={styles.dropdown1DropdownStyle}
                        rowStyle={styles.dropdown1RowStyle}
                        rowTextStyle={styles.dropdown1RowTxtStyle}
                      />
                    </View>
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      //   name="email"
                      label="Country"
                      style={styles.inputText}
                      onChangeText={handleChange('landcountry')}
                      // {...getFieldProps("country")}
                      // onBlur={handleBlur('country')}
                      value={values.landcountry}
                    />
                    <TextInput
                      mode="outlined"
                      outlineColor="lightgreen"
                      activeOutlineColor="green"
                      label="Pincode"
                      style={styles.inputText}
                      onChangeText={handleChange('landpincode')}
                      // {...getFieldProps("pincode")}
                      // onBlur={handleBlur('pincode')}
                      value={values.landpincode}
                    />

                    <View
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginTop: 20,
                      }}>
                      <View style={{ width: 180 }}>
                        <Button
                          color="green"
                          onPress={handleSubmit}
                          title="Submit"
                        />
                      </View>
                    </View>
                    {/* <Button onPress={handleSubmit} title="Submit" /> */}
                  </View>

                  {/* </Formik> */}
                </FormikProvider>
              </View>
            )}
          </View>
          <View style={{ padding: 10, paddingLeft: 20, paddingRight: 20 }}>
            <View>
              {iscart ? <Text style={{ fontSize: 18 }}>Cart details</Text> : null}
            </View>
            {/* {iscart?.order_items?.map((item:any)=>{
                     return  <View style={{padding:10,backgroundColor:'#f2f2f2',borderRadius:10,marginBottom:5,marginTop:10,display:'flex',flexDirection:'row'}}>
                      <View style={{height:50,width:50,borderRadius:35,borderWidth:1,borderColor:'black',overflow:'hidden'}}>
                           <Image resizeMode="cover" style={{width:'100%',height:'100%',borderRadius:30}} source={{uri:item?.image_url}}/>
                           </View>
                           <View style={{marginLeft:10,width:'80%'}}>
                           <Text numberOfLines={1} style={{color:'green',fontSize:17}}>{item?.name}</Text>
                           <View style={{display:'flex',flexDirection:'row',justifyContent:'space-between',marginTop:5}}>
                           <Text style={{color:'black'}}>{`₹ ${item?.rate}`}</Text>
                             <Text>{`Qty : ${item?.quantity}`}</Text>
                             {item?.package_weight_in_gram < 1000 ?
            <Text style={styles.subTitle}>{item?.package_weight_in_gram + ' gm'}</Text>  :
            <Text style={styles.subTitle}>{(item?.package_weight_in_gram / 1000).toFixed(2) + ' kg'}</Text>
            }

                           </View>
                           </View>
                   </View>
                    })} */}
            {iscart?.order_items && (
              <TouchableOpacity
                style={{
                  padding: 10,
                  paddingTop: 15,
                  paddingBottom: 15,
                  backgroundColor: '#f2f2f2',
                  marginBottom: 5,
                  borderRadius: 10,
                  marginTop: 5,
                }}
                onPress={() => onPresscart(iscart)}>
                <View>
                  <View
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                    }}>
                    <View
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}>
                      <Text
                        style={{
                          fontWeight: '700',
                          color: 'blue',
                        }}>{`#${iscart.id}`}</Text>
                    </View>
                    <View
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        justifyContent: 'flex-start',
                        alignItems: 'center',
                      }}>
                      <Icon name="clockcircleo" size={14} color="black" />
                      <Text style={{ color: 'black', marginLeft: 5 }}>{`${moment(
                        iscart?.updated_at,
                      ).format('L')} ${moment(iscart?.updated_at).format(
                        'h:mm:ss a',
                      )}`}</Text>
                    </View>
                    {/* <Text style={{color:'green'}}>{`₹ ${item?.item?.total_amount}`}</Text> */}
                  </View>
                  <View
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 5,
                    }}>
                    {/* <Text style={item?.item?.color ?{color:item?.item?.color} : {color:'black'}}>{item?.item?.order_status}</Text> */}
                    {/* <View style={{display:'flex',flexDirection:'row',justifyContent:'flex-start',alignItems:'center'}}>
       <Icon name="clockcircleo" size={14} color='black'/>
       <Text style={{color:'black',marginLeft:5}}>{iscart?.updated_at}</Text>
       </View> */}
                  </View>
                  <View
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 5,
                    }}>
                    <TouchableOpacity>
                      {/* <Text style={{fontWeight:'700'}}>{item?.item?.payment_type}</Text> */}
                    </TouchableOpacity>
                    {/* <Text style={{color:'#737373'}}>Items: 2-keedo,3-revivol</Text> */}
                    {/* <Icon name="arrowright" size={14} color='blue'/> */}
                  </View>
                </View>
              </TouchableOpacity>
            )}

            {/* {iscart?.order_items?.length ===0 ? <Text>No Products in cart</Text> : null } */}
          </View>
          {/* <View style={{padding:10,paddingLeft:20,paddingRight:20,marginBottom:10,display:'flex',justifyContent:'center',alignItems:'center'}}>
              {iscart?.order_items?.length ===0 ? <Text style={{color:'grey'}}>No Products in cart</Text> : null }
                </View> */}
          <View
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: 10,
            }}>
            <View
              style={{
                display: 'flex',
                justifyContent: 'space-evenly',
                alignItems: 'center',
                flexDirection: 'row',
                width: '70%',
              }}>
              <TouchableOpacity
                style={
                  selectedType === 'Orders'
                    ? styles.selectedOrder
                    : styles.orders
                }
                onPress={() => {
                  setSelectedtype('Orders');
                }}>
                <Text
                  style={
                    selectedType === 'Orders'
                      ? styles.selectedOrderText
                      : styles.ordersText
                  }>{`Orders [${orderData.length}]`}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={
                  selectedType === 'Cases'
                    ? styles.selectedOrder
                    : styles.orders
                }
                onPress={() => {
                  setSelectedtype('Cases');
                }}>
                <Text
                  style={
                    selectedType === 'Cases'
                      ? styles.selectedOrderText
                      : styles.ordersText
                  }>
                  {' '}
                  {pagination.totalCount === undefined
                    ? 'Cases'
                    : `Cases [${pagination?.totalCount}]`}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={{ marginTop: 15 }}>
            <View
              style={{
                padding: 10,
                paddingLeft: 20,
                paddingRight: 20,
                height: 500,
              }}>
              {selectedType === 'Orders' && (
                <FlatList
                  nestedScrollEnabled
                  data={orderData}
                  renderItem={resnderDataorder}
                />
              )}
              {selectedType !== 'Orders' && (
                <FlatList
                  nestedScrollEnabled
                  data={caseData}
                  keyExtractor={itemId.bind(caseData)}
                  renderItem={resnderDatacase}
                  onEndReached={loadMore}
                  onEndReachedThreshold={0.1}
                  ListFooterComponent={
                    pagination?.isLastPage ? null : PageLoader
                  }
                />
              )}
            </View>
          </View>
        </ScrollView>
        <Modal animationType="fade" transparent={true} visible={modalVisible2}>
          <View style={styles.centeredView1}>
            <View style={styles.modalView1}>
              {/* <View  style={{display:'flex',marginTop:10,justifyContent:'flex-start',alignItems:'flex-start',width:'100%'}}>
            <Text style={{fontSize:18,fontWeight:'700'}} >Comments</Text>
            </View> */}
              {/* <View style={{display:'flex',backgroundColor:'#f2f2f2',width:'100%',flexDirection:'column',justifyContent:'center',alignItems:'center',borderRadius:20,marginTop:10,height:180}}>
          <ScrollView style={{width:'100%'}}>
            <View style={{padding:15}}>
                 <Text style={styles.textwhite}>{UserDetail.cro_comments}</Text>
                 </View>
              </ScrollView>
          </View> */}
              {/* <View  style={{display:'flex',width:'100%',flexDirection:'column',justifyContent:'flex-start',alignItems:'flex-start',marginTop:10}}>
          <Text style={{fontSize:18,fontWeight:'700'}}>Add Comment</Text>
          </View>
          <View  style={{display:'flex',backgroundColor:'#f2f2f2',width:'100%',flexDirection:'column',borderRadius:10,justifyContent:'center',alignItems:'center',marginTop:10}}>
          <TextInput label="Enter something..."
                                   value={inputValue} style={{backgroundColor:'#f2f2f2',width:'100%',borderRadius:10}}
                                   onChangeText={(value) => setInputValue(value)} />
          </View> */}

              {/* {(iscomment || open) && <>
          <TouchableOpacity style={{display:'flex',flexDirection:'row',justifyContent:'center',alignItems:'center'}} onPress={()=>backToviewcomments()}>
            <EvilIcon name="chevron-left" color="black" size={25}/>
            <Text style={{color:'blue'}}>back</Text></TouchableOpacity>
          </>} */}
              {!isusercomment && !isuserfollowup && (
                <>
                  <View
                    style={{
                      display: 'flex',
                      marginTop: 10,
                      justifyContent: 'flex-start',
                      alignItems: 'flex-start',
                      width: '100%',
                    }}>
                    <Text style={{ fontSize: 18, fontWeight: '700' }}>
                      Comments
                    </Text>
                  </View>
                  <View
                    style={{
                      display: 'flex',
                      backgroundColor: '#f2f2f2',
                      width: '100%',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: 20,
                      marginTop: 10,
                      height: 180,
                    }}>
                    <ScrollView style={{ width: '100%' }}>
                      <View style={{ padding: 15 }}>
                        <Text style={styles.textwhite}>{userallComment}</Text>
                      </View>
                    </ScrollView>
                  </View>
                </>
              )}
              {!isusercomment && !isuserfollowup && (
                <>
                  <View
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      width: '100%',
                    }}>
                    <TouchableOpacity
                      onPress={() => {
                        setIsUsercomment(!isusercomment);
                      }}
                      style={{
                        padding: 10,
                        flexDirection: 'row',
                        marginTop: 15,
                      }}>
                      <Text style={{ color: 'blue' }}>Add Comment</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={{ padding: 10, flexDirection: 'row', marginTop: 15 }}
                      onPress={() => {
                        setIsUserfollowup(!isuserfollowup);
                      }}>
                      <Text style={{ color: 'blue' }}>Add Followup</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}

              {(isusercomment || isuserfollowup) && (
                <>
                  <TouchableOpacity
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}
                    onPress={() => backToviewcomments()}>
                    <EvilIcon name="chevron-left" color="black" size={25} />
                    <Text style={{ color: 'blue' }}>back</Text>
                  </TouchableOpacity>
                </>
              )}

              {isuserfollowup && (
                <>
                  <View
                    style={{
                      display: 'flex',
                      width: '100%',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginTop: 10,
                    }}>
                    <View
                      style={{
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: '700',
                          marginRight: 12,
                        }}>
                        Remind me
                      </Text>
                      <View
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'flex-start',
                          alignItems: 'center',
                        }}>
                        <Icon name="clockcircle" color="black" size={15} />
                        <Text style={{ fontSize: 18, marginLeft: 6 }}>When?</Text>
                      </View>
                    </View>
                    <View>
                      <TouchableOpacity
                        onPress={() => {
                          setDate('');
                          setSelected('');
                          setOpen(false);
                        }}
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'flex-start',
                        }}>
                        <Text
                          style={{
                            padding: 5,
                            paddingLeft: 10,
                            paddingRight: 10,
                            borderRadius: 10,
                            color: 'red',
                          }}>
                          Reset
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </>
              )}

              {isusercomment && (
                <>
                  <View
                    style={{
                      display: 'flex',
                      width: '100%',
                      flexDirection: 'column',
                      justifyContent: 'flex-start',
                      alignItems: 'flex-start',
                      marginTop: 10,
                    }}>
                    <Text style={{ fontSize: 18, fontWeight: '700' }}>
                      Add Comment
                    </Text>
                  </View>
                  <View style={{ marginBottom: 5 }}>
                    <SelectDropdown
                      data={shortCodes}
                      onSelect={selectedItem => {
                        setFieldValue('shortcode', selectedItem);
                      }}
                      defaultButtonText={'Select short code'}
                      buttonTextAfterSelection={(selectedItem, index) => {
                        return selectedItem;
                      }}
                      rowTextForSelection={(item, index) => {
                        return item;
                      }}
                      buttonStyle={styles.dropdown2BtnStyle}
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
                      renderCustomizedButtonChild={(selectedItem, index) => {
                        return (
                          <View>
                            <Text
                              style={
                                values.shortcode !== ''
                                  ? { color: 'black' }
                                  : { color: 'gray' }
                              }>
                              {values.shortcode !== ''
                                ? values.shortcode
                                : 'Select short code'}
                            </Text>
                          </View>
                        );
                      }}
                      dropdownStyle={[
                        styles.dropdown1DropdownStyle,
                        { borderColor: '#000', borderWidth: 5 },
                      ]}
                      rowStyle={styles.dropdown1RowStyle}
                      rowTextStyle={styles.dropdown1RowTxtStyle}
                    />
                  </View>
                  <View
                    style={{
                      display: 'flex',
                      backgroundColor: '#f2f2f2',
                      width: '100%',
                      flexDirection: 'column',
                      borderRadius: 10,
                      justifyContent: 'center',
                      alignItems: 'center',
                      marginTop: 10,
                    }}>
                    <TextInput
                      placeholder="Enter something..."
                      value={userComment}
                      style={{
                        backgroundColor: '#f2f2f2',
                        width: '100%',
                        borderRadius: 10,
                      }}
                      onChangeText={value => setUserComment(value)}
                    />
                  </View>
                </>
              )}
              {/* <View  style={{display:'flex',backgroundColor:'#f2f2f2',width:'100%',borderRadius:10,flexDirection:'column',justifyContent:'center',alignItems:'center',marginTop:10}}>
          <TextInput label="Enter Followup message"
                                   value={inputValue1} style={{backgroundColor:'#f2f2f2',borderRadius:10,width:'100%'}}
                                   onChangeText={(value) => setInputValue1(value)} />
          </View> */}
              {isuserfollowup && (
                <View>
                  {!open && (
                    <>
                      <View
                        style={{
                          display: 'flex',
                          width: '100%',
                          flexDirection: 'row',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: 25,
                        }}>
                        <TouchableOpacity
                          onPress={() => {
                            setDate(moment(new Date()).add(15, 'm').toDate());
                            setSelected('15m');
                          }}>
                          <Text
                            style={
                              selected === '15m'
                                ? {
                                  backgroundColor: '#f2f2f2',
                                  padding: 5,
                                  paddingLeft: 10,
                                  paddingRight: 10,
                                  borderRadius: 10,
                                }
                                : {
                                  backgroundColor: 'lightgrey',
                                  padding: 5,
                                  paddingLeft: 10,
                                  paddingRight: 10,
                                  borderRadius: 10,
                                }
                            }>
                            15 mins
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => {
                            setDate(moment(new Date()).add(30, 'm').toDate());
                            setSelected('30m');
                          }}>
                          <Text
                            style={
                              selected === '30m'
                                ? {
                                  backgroundColor: '#f2f2f2',
                                  padding: 5,
                                  paddingLeft: 10,
                                  paddingRight: 10,
                                  borderRadius: 10,
                                }
                                : {
                                  backgroundColor: 'lightgrey',
                                  padding: 5,
                                  paddingLeft: 10,
                                  paddingRight: 10,
                                  borderRadius: 10,
                                }
                            }>
                            30 mins
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => {
                            setDate(moment(new Date()).add(1, 'h').toDate());
                            setSelected('1h');
                          }}>
                          <Text
                            style={
                              selected === '1h'
                                ? {
                                  backgroundColor: '#f2f2f2',
                                  padding: 5,
                                  paddingLeft: 10,
                                  paddingRight: 10,
                                  borderRadius: 10,
                                }
                                : {
                                  backgroundColor: 'lightgrey',
                                  padding: 5,
                                  paddingLeft: 10,
                                  paddingRight: 10,
                                  borderRadius: 10,
                                }
                            }>
                            1 hour
                          </Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          onPress={() => {
                            setDate(moment(new Date()).add(2, 'h').toDate());
                            setSelected('2h');
                          }}>
                          <Text
                            style={
                              selected === '2h'
                                ? {
                                  backgroundColor: '#f2f2f2',
                                  padding: 5,
                                  paddingLeft: 10,
                                  paddingRight: 10,
                                  borderRadius: 10,
                                }
                                : {
                                  backgroundColor: 'lightgrey',
                                  padding: 5,
                                  paddingLeft: 10,
                                  paddingRight: 10,
                                  borderRadius: 10,
                                }
                            }>
                            2 hour
                          </Text>
                        </TouchableOpacity>
                      </View>
                      <TouchableOpacity
                        onPress={() => setOpen(true)}
                        style={{
                          display: 'flex',
                          flexDirection: 'row',
                          justifyContent: 'flex-start',
                          alignItems: 'flex-start',
                          marginTop: 10,
                        }}>
                        <Text
                          style={{
                            backgroundColor: 'lightgrey',
                            padding: 5,
                            paddingLeft: 10,
                            paddingRight: 10,
                            borderRadius: 10,
                          }}>
                          custom
                        </Text>
                      </TouchableOpacity>
                    </>
                  )}
                  {open && (
                    <>
                      <DatePicker
                        date={date === '' ? new Date() : date}
                        onDateChange={setDate}
                      />
                    </>
                  )}
                </View>
              )}
              {isuserfollowup && (
                <View style={styles.buttonOrder}>
                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={() => {
                      sendComment();
                    }}>
                    <Text style={{ color: 'white' }}>Add</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      borderRadius: 20,
                      backgroundColor: 'orange',
                      padding: 10,
                    }}
                    onPress={() => {
                      closeComment1();
                    }}>
                    <Text style={{ color: 'white' }}>Close</Text>
                  </TouchableOpacity>
                </View>
              )}
              {isusercomment && (
                <View style={styles.buttonOrder}>
                  <TouchableOpacity
                    style={styles.saveButton}
                    onPress={() => {
                      sendComment1();
                    }}>
                    <Text style={{ color: 'white' }}>Add</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={{
                      borderRadius: 20,
                      backgroundColor: 'orange',
                      padding: 10,
                    }}
                    onPress={() => {
                      closeComment1();
                    }}>
                    <Text style={{ color: 'white' }}>Close</Text>
                  </TouchableOpacity>
                </View>
              )}

              {!isusercomment && !isuserfollowup && (
                <View style={styles.buttonOrder}>
                  <TouchableOpacity
                    style={{
                      borderRadius: 20,
                      backgroundColor: 'orange',
                      padding: 10,
                    }}
                    onPress={() => {
                      closeComment1();
                    }}>
                    <Text style={{ color: 'white' }}>Close</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </Modal>
      </Container>
    </Root>
  );
};

function mapStatetoProps(state: any) {
  return {
    authData: state.auth,
  };
}

export default connect(mapStatetoProps)(UserDetail);
