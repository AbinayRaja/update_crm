import {FormikProvider, useFormik} from 'formik';
import {ScrollableTab, Text, Textarea, View} from 'native-base';
import React, {useEffect, useState} from 'react';
import {
  Button,
  FlatList,
  Image,
  Linking,
  ScrollView,
  TextInput,
  ToastAndroid,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/AntDesign';
import Feather from 'react-native-vector-icons/Feather';
import styles from './StyleSheet';
import SelectDropdown from 'react-native-select-dropdown';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {http1} from '../../../../lib/http';
import moment from 'moment';
import {Navigation} from 'react-native-navigation';
import {jsonSchema} from 'uuidv4';

const OrderView = (props: any) => {
  const orderview = props.Orderview.item;
  const auth = props.Orderview.auth;
  const isorder = props.Orderview.isorder;
  const userId = props.Orderview.userId;
  const [editUser, setEdituser] = useState<Boolean>(false);
  const [orderbyid, setOrderbyid] = useState<any>();
  const [Orderstatus, setOrderstatus] = useState<Boolean>(true);
  const [orderDetails, setOrderdetails] = useState<any>();
  const [comments, setComments] = useState<Boolean>(false);
  const [open, setOpen] = useState<any>();
  const [dropValue, setDropValue] = useState<any>('Pending');
  const [items, setItems] = useState<any>([
    'Pending',
    'On The Way',
    'Delivered',
    'Dispatched',
    'Rejected',
    'Verified',
    'Cancelled',
    'Returned',
  ]);

  const formik = useFormik({
    initialValues: {
      id: '',
      addline1: '',
      addline2: '',
      addline3: '',
      city: '',
      state: '',
      country: '',
      pincode: '',
      order_status: orderview?.order_status ? orderview?.order_status : '',
      comments: '',
    },

    onSubmit: async (values, {setErrors, setSubmitting}) => {
      try {
        const data = {
          address_line1: values.addline1,
          address_line2: values.addline2,
          address_line3: values.addline3,
          city: values.city,
          state: values.state,
          country: values.country,
          pincode: values.pincode,
        };
        // if(Orderstatus && orderview?.order_status === 'Pending'){
        //   var orderStatus;
        //   switch (values.order_status) {
        //     case "Pending":
        //       orderStatus = 1;
        //       break;
        //     case "On The Way":
        //       orderStatus = 2;
        //       break;
        //       case "Delivered":
        //       orderStatus = 3;
        //       break;
        //       case "Dispatched":
        //         orderStatus = 4;
        //         break;
        //       case "Rejected":
        //         orderStatus = 5;
        //         break;
        //       case "Verified":
        //         orderStatus = 6;
        //         break;
        //       case "Cancelled":
        //         orderStatus = 7;
        //         break;
        //         case "Returned":
        //           orderStatus = 8;
        //           break;
        //       default:
        //       orderStatus = "error code";
        //   };
        //   const data:any = {
        //     order_status:orderStatus,
        //     id:orderview.id
        //   }
        //   props.Orderview.updateorder(orderview.id,data,values.order_status).then(()=>{
        //     setOrderstatus(!Orderstatus)
        //     getorderbyId()
        //   }).catch((err:any)=>{
        //   })
        // //   http1
        // //   .put(`/v1/admin/updateorder/${orderview.id}`,data)
        // //  .then( (response:any) => {
        // //   setOrderstatus(!Orderstatus)
        // //   ToastAndroid.show("Successfully updated order status", ToastAndroid.BOTTOM)
        // //      const data ={
        // //       internal_comments:`Updated Orderstatus to ${values.order_status} \n ${auth.name} \n ${moment(new Date()).format('yy-MM-d h:mm:ss a')}`,
        // //       id:orderview.id
        // //     }
        // //     http1
        // //     .put(`/v1/admin/updateorder/${orderview.id}`,data)
        // //    .then( (response:any) => {
        // //        }).catch((err:any)=>{
        // //    })
        // //      }).catch((err:any)=>{
        // //       ToastAndroid.show("Something went wrong", ToastAndroid.BOTTOM)
        // //  })
        // }
        if (comments) {
          internalcomments();
        }
      } catch (error) {}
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
    Navigation.mergeOptions(props.componentId, {
      topBar: {
        // title: {
        //   text: `Total Users: ${this.props.users.pagination.totalCount}`,
        // },
        title: {
          text: `Order Id : ${props.Orderview.item.id}`,
          // fontSize: 13,
        },

        subtitle: {
          text: props?.Orderview?.item?.order_date,
          fontSize: 12,
        },
      },
    });
    if (isorder) {
      http1
        .get(`v1/user/myorder/${orderview.id}`)
        .then((response: any) => {
          setOrderdetails(response.data[0]);
        })
        .catch((err: any) => {});
    } else {
      getcartbyId();
    }
    if (isorder) {
      setComments(!comments);
      getorderbyId();
    }
    if (!isorder) {
      setComments(!comments);
      setOrderbyid([props?.Orderview?.item]);
    }
  }, []);

  const getorderbyId = () => {
    http1
      .get(`/v1/admin/order/${orderview.id}`)
      .then((response: any) => {
        setOrderbyid(response.data);
      })
      .catch(err => {});
  };
  const getcartbyId = () => {
    http1
      .get(`/v1/user/mycart/${userId}`)
      .then((response: any) => {
        setOrderdetails(response?.data[0]);
      })
      .catch(err => {});
  };

  const resnderDataorder = (item: any) => {
    return (
      <View style={{padding: 10}}>
        <Text>{item?.item?.internal_comments}</Text>
      </View>
    );
  };
  const time = moment().format('LLL');
  const internalcomments = () => {
    const data = {
      internal_comments: `${values.comments} \n ${auth.name} \n ${time}`,
      id: orderview.id,
    };
    http1
      .put(`/v1/admin/updateorder/${orderview.id}`, data)
      .then((response: any) => {
        ToastAndroid.show('Successfully updated Comments', ToastAndroid.BOTTOM);
        setComments(false);
        if (isorder) {
          getorderbyId();
        } else {
          getcartbyId();
        }
      })
      .catch((err: any) => {});
  };

  return (
    <View style={{padding: 10, backgroundColor: '#f2f2f2', height: '100%'}}>
      <ScrollView>
        <View>
          {/* <TouchableOpacity style={{display:'flex',flexDirection:'column',marginTop:5,alignItems:'center',justifyContent:'center',borderBottomWidth:1,borderBottomColor:'green',paddingBottom:10}} onPress={()=>{setEdituser(!editUser); setOrderstatus(false); setComments(false)}}>
              <View style={{display:'flex',flexDirection:'row',marginTop:5,alignItems:'center',justifyContent:'center'}}>
                <View>
                    <Icon name="enviromento" size={25} color='black'/>
                    </View>
                    <TouchableOpacity onPress={()=>{setEdituser(!editUser); setOrderstatus(false);setComments(false)}} style={{marginLeft:10}}>
                    <Icon name="edit" size={14} color='blue'/>
                    </TouchableOpacity>
              </View>
              <View>
              <Text numberOfLines={1} style={{marginLeft:8}}>Name:8,email:10,location:91,profession:farmer</Text>
              </View>
                </TouchableOpacity>   */}

          {/* {editUser &&
                <View style={{marginTop:10,marginBottom:10}}>
                  <FormikProvider value={formik}>
                  <View>
                <TextInput
                  placeholder="Address line 1"
                  style={styles.inputText}
                onChangeText={handleChange('addline1')}
                  value={values.addline1}
                />
                <TextInput
                  placeholder="Address line 2"
                  style={styles.inputText}
                onChangeText={handleChange('addline2')}
                  value={values.addline2}
                />
                <TextInput
                  placeholder="Address line 3"
                  style={styles.inputText}
                onChangeText={handleChange('addline3')}
                  value={values.addline3}
                />
                <TextInput
                  placeholder="City"
                  onChangeText={handleChange('city')}
                  style={styles.inputText}
                  value={values.city}
                />
                <TextInput
                  placeholder="State"
                  style={styles.inputText}
                onChangeText={handleChange('state')}
                  value={values.state}
                />
                <TextInput
                  placeholder="Country"
                  style={styles.inputText}
                onChangeText={handleChange('country')}
                  value={values.country}
                />
                <TextInput
                  placeholder="Pincode"
                  style={styles.inputText}
                onChangeText={handleChange('pincode')}
                  value={values.pincode}
                />
                 <View style={{display:'flex',alignItems:'center',marginTop:20}}>
                  <View style={{width:180}}>
                <Button  color="green"  onPress={handleSubmit} title="Submit" />
                </View>
                </View>
                </View>
          
          </FormikProvider>
                </View>}   */}
        </View>
        {isorder && (
          <View>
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
                setEdituser(false);
                setOrderstatus(!Orderstatus);
                setComments(false);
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
                  <Feather name="shopping-bag" size={25} color="black" />
                </View>
                <TouchableOpacity
                  onPress={() => {
                    setEdituser(false);
                    setOrderstatus(!Orderstatus);
                    setComments(false);
                  }}
                  style={{marginLeft: 10}}>
                  <Icon name="edit" size={14} color="blue" />
                </TouchableOpacity>
              </View>
            </TouchableOpacity>

            {Orderstatus && (
              <View>
                <FormikProvider value={formik}>
                  <View style={{marginTop: 15}}>
                    <SelectDropdown
                      data={items}
                      // defaultValueByIndex={1}
                      // defaultValue={dropValue}
                      onSelect={(selectedItem, index) => {
                        //   onChangeText(selectedItem, 'gender')
                        setFieldValue('order_status', selectedItem);
                      }}
                      // defaultButtonText={t('ADDRESS.gendertype')}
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
                                values?.order_status !== ''
                                  ? {color: 'black'}
                                  : {color: 'grey'}
                              }>
                              {values?.order_status !== ''
                                ? values?.order_status
                                : 'Select OrderStatus'}
                            </Text>
                          </View>
                        );
                      }}
                      disabled={orderview.order_status !== 'Pending' && true}
                      dropdownStyle={styles.dropdown1DropdownStyle}
                      rowStyle={styles.dropdown1RowStyle}
                      rowTextStyle={styles.dropdown1RowTxtStyle}
                    />
                  </View>
                  <View style={{marginTop: 15}}>
                    <View
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        marginTop: 20,
                      }}>
                      <View style={{width: 180}}>
                        <Button
                          color="green"
                          onPress={() => {}}
                          title="Submit"
                        />
                      </View>
                    </View>
                    {/* <Button onPress={handleSubmit} title="Submit" /> */}
                  </View>
                </FormikProvider>
              </View>
            )}
          </View>
        )}
        <View>
          <TouchableOpacity
            style={{
              display: 'flex',
              flexDirection: 'column',
              marginTop: 15,
              alignItems: 'center',
              justifyContent: 'center',
              borderBottomWidth: 1,
              borderBottomColor: 'green',
              paddingBottom: 10,
            }}
            onPress={() => {
              setEdituser(false);
              setOrderstatus(false);
              setComments(!comments);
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
                <Text style={{fontSize: 18}}>Internal Comments</Text>
                {/* <Feather name="shopping-bag" size={25} color='black'/> */}
              </View>
              {/* <Text numberOfLines={1} style={{marginLeft:8,width:210}}>Name:8,email:10,location:91,profession:farmer</Text> */}
              <TouchableOpacity
                onPress={() => {
                  setEdituser(false);
                  setOrderstatus(false);
                  setComments(!comments);
                }}
                style={{marginLeft: 10}}>
                <Icon name="edit" size={14} color="blue" />
              </TouchableOpacity>
            </View>
            {/* <View>
              <Text numberOfLines={1}>Pending</Text>
              </View> */}
          </TouchableOpacity>
          <View style={{height: 200, marginTop: 5, marginBottom: 5}}>
            <FlatList
              nestedScrollEnabled
              data={orderbyid}
              renderItem={resnderDataorder}
            />
            {/* <Text>{orderbyid?.internal_comments}</Text> */}
          </View>
          {comments && (
            <View style={{marginTop: 13}}>
              <FormikProvider value={formik}>
                <Textarea
                  onChangeText={handleChange('comments')}
                  aria-label="t1"
                  numberOfLines={4}
                  placeholder="Type internal comments here..."
                  style={{
                    backgroundColor: 'white',
                    borderRadius: 10,
                    padding: 5,
                    height: 100,
                    marginBottom: 20,
                  }}
                />
                {/* <Button onPress={handleSubmit} title="Submit" /> */}
                <View
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    marginTop: 20,
                  }}>
                  <View style={{width: 180}}>
                    <Button
                      color="green"
                      onPress={handleSubmit}
                      title="Submit"
                    />
                  </View>
                </View>
              </FormikProvider>
            </View>
          )}
        </View>
        <View style={{borderBottomWidth: 1, borderBottomColor: 'green'}}></View>
        {isorder && (
          <>
            <View>
              <View style={{display: 'flex', flexDirection: 'column'}}>
                <View
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    padding: 5,
                  }}>
                  <Text>{`subtotal : ${orderDetails?.subtotal}`}</Text>
                  <Text>{`shipping charge : ${orderDetails?.shipping_charges}`}</Text>
                </View>
                <View
                  style={{
                    display: 'flex',
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    padding: 5,
                  }}>
                  <Text>{`discount : ${orderDetails?.discount}`}</Text>
                  <Text>{`total amount : ${orderDetails?.total_amount}`}</Text>
                </View>
              </View>
            </View>
            <View
              style={{
                display: 'flex',
                flexDirection: 'row',
                justifyContent: 'space-between',
              }}>
              <TouchableOpacity
                style={{padding: 5}}
                onPress={() => {
                  Linking.openURL(orderview?.invoice_url);
                }}>
                <Text
                  numberOfLines={1}
                  style={{color: 'blue'}}>{`View invoice`}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{padding: 5}}
                onPress={() => {
                  orderDetails?.tracking_no !== '' &&
                    Linking.openURL(orderDetails?.tracking_no);
                }}>
                <Text
                  numberOfLines={1}
                  style={
                    orderDetails?.tracking_no !== ''
                      ? {color: 'blue'}
                      : {color: 'grey'}
                  }>{`View tracking`}</Text>
              </TouchableOpacity>
            </View>
          </>
        )}
        <View style={{marginTop: 15}}>
          {orderDetails?.order_items.map((item: any) => {
            return (
              <View
                style={{
                  padding: 10,
                  backgroundColor: 'white',
                  borderRadius: 10,
                  marginBottom: 5,
                  display: 'flex',
                  flexDirection: 'row',
                }}>
                <View
                  style={{
                    height: 70,
                    width: '20%',
                    borderRadius: 35,
                    borderWidth: 1,
                    borderColor: 'black',
                    overflow: 'hidden',
                    backgroundColor: 'red',
                  }}>
                  <Image
                    resizeMode="cover"
                    style={{width: '100%', height: '100%', borderRadius: 30}}
                    source={{uri: item.image_url}}
                  />
                </View>
                <View style={{padding: 5, marginLeft: 10, width: '80%'}}>
                  <Text
                    numberOfLines={1}
                    style={{color: 'green', fontSize: 17}}>
                    {item.name}
                  </Text>
                  <View
                    style={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      marginTop: 5,
                    }}>
                    <Text style={{color: 'black'}}>{`₹ ${item.rate}`}</Text>
                    <Text>{`Qty : ${item.quantity}`}</Text>
                    <Text>{`${item.package_weight_in_gram}g`}</Text>
                  </View>
                </View>
              </View>
            );
          })}
          {orderDetails?.order_items.length === 0 && (
            <View
              style={{
                padding: 20,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Text style={{color: 'grey'}}>No Products in Cart</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

export default OrderView;
