import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Button,
  ScrollView,
  StyleSheet,
  Platform,
  PermissionsAndroid,
  Alert,
  ToastAndroid,
  Image,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import AntDesign from 'react-native-vector-icons/AntDesign';
import ImageViewing from 'react-native-image-viewing';

import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import MultiSelect from 'react-native-multiple-select';
import { http, http1 } from '../../../lib/http';
import { Chip, TextInput } from 'react-native-paper';
import { ComponentIds } from '../../../constants';
import { Navigation } from 'react-native-navigation';
import SelectDropdown from 'react-native-select-dropdown';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import uploadImageOnS3 from '../../../lib/s3-bucket';
import ImageResizer from 'react-native-image-resizer';
import { uploadMultipleImages } from '../../../lib/multiPhotosUpload';

const EditFieldForm = ({ activity, componentId }) => {

  if (!activity || !activity.type) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Loading activity data...</Text>
      </View>
    );
  }

  const [complete, setComplete] = useState(false);
  const [hideBtn, setHideBtn] = useState(true);
  const [clusterNames, setClusterNames] = useState([]);
  const [districtNames, setDistrictNames] = useState([]);
  const [selectedCluster, setSelectedCluster] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [selectedDairy, setSelectedDairy] = useState(null);
  const [visible, setVisible] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [doctors, setDoctors] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [selectedDiseases, setSelectedDiseases] = useState([]);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);
  const [photos, setPhotos] = useState([
    { before: activity?.img_before_url || null },
    { during: activity?.img_during_url || null },
    { after: activity?.img_after_url || null },
  ]);

  const [isUploading, setIsUploading] = useState(false);

  const formTypeMap = {
    'Veterinary Camp': 'vetCamp',
    'Dairy Farmers Training': 'dairyTraining',
    'Clinical Trial': 'clinicalTrial',
  };

  const initialImages = activity?.other_img_url
    ? activity.other_img_url.split(',').map(url => ({ uri: url.trim() }))
    : [];
  const [multiImages, setMultiImages] = useState(initialImages);
  const images = multiImages?.map(img => ({ uri: img.uri }));

  const [formData, setFormData] = useState({
    cluster_name: activity.clusterName || '',
    district: activity.district || '',
    village: activity.villageName || '',
    di_id: activity.di_id || '',
    activity: activity.type || '',
    activity_date: activity.activity_date
      ? activity.activity_date.split('T')[0]
      : '',
    vet_expert: activity.vetDoctorName || activity.trainer || '',
    farmers_benefited: activity.farmersBenefited
      ? String(activity.farmersBenefited)
      : '',
    details: [
      {
        animals_benefited: activity.animalsBenefited
          ? String(activity.animalsBenefited)
          : '',
        animals_dewormed: activity.animalsDewormed
          ? String(activity.animalsDewormed)
          : '',
        pregnancy_diagnosis: activity.pregnancyDiagnosis
          ? String(activity.pregnancyDiagnosis)
          : '',
        artificial_insemination: activity.artificialInsemination
          ? String(activity.artificialInsemination)
          : '',
        diseases_treated: Array.isArray(activity.diseases_treated)
          ? activity.diseases_treated
          : [],
        cattle_type: activity.cattle_type || '',
        days_treated: activity?.days_treated
          ? String(activity.days_treated)
          : '',
        outcome: activity.outcome || '',
        milk_production: activity?.milk_production
          ? String(activity.milk_production)
          : '',
        treatment_cost: activity?.treatment_cost
          ? String(activity.treatment_cost)
          : '',
        other_diseases: activity?.other_diseases || '',
        topic_covered: activity?.topic_covered || '',
        product_sample: activity?.product_sample || '',
        img_before_url: activity?.img_before_url || '',
        img_during_url: activity?.img_during_url || '',
        img_after_url: activity?.img_after_url || '',
        other_img_url: activity?.other_img_url || '',
      },
    ],
  });

  useEffect(() => {
    const getDiseases = async () => {
      try {
        const response = await http.get('v1/conversations/diseases');
        if (Array.isArray(response?.diseases)) {
          const formattedDiseases = response.diseases.map((disease, index) => ({
            id: index + 1,
            name: disease,
          }));
          setDiseases(formattedDiseases);
          const initialSelected = formattedDiseases
            .filter(d => formData.details[0].diseases_treated.includes(d.name))
            .map(d => d.id);
          setSelectedDiseases(initialSelected);
        } else {
          console.warn('Unexpected response structure:', response);
        }
      } catch (error) {
        console.error('Error fetching diseases:', error);
      }
    };

    const getDoctors = async () => {
      try {
        const params = { page: 1, perPage: 50 };
        const response = await http.get('/v1/professors', { params });
        const data = response?.professors?.filter(item =>
          item.name.includes('Dr'),
        );
        setDoctors(data);
      } catch (error) {
        console.error('Error fetching doctors:', error);
      }
    };

    const getClusterNames = async () => {
      try {
        const res = await http1('/v1/admin/status/type/cluster');
        const names = res.data.map(e => ({
          title: e.title,
          id: e.id,
        }));
        setClusterNames(names);
      } catch (error) {
        console.error('Error fetching cluster names:', error);
      }
    };

    const getDistricts = async () => {
      try {
        const res = await http1('/v1/admin/status/type/cluster_district');
        const names = res.data.map(e => ({
          title: e.title,
          id: e.id,
        }));
        setDistrictNames(names);
      } catch (error) {
        console.error('Error fetching districts:', error);
      }
    };

    getDiseases();
    getDoctors();
    getClusterNames();
    getDistricts();
    getDairyIndustries();
    getCattleTypes();
  }, []);

  const handleFormChange = (key, value) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleDetailsChange = (key, value) => {
    setFormData(prev => ({
      ...prev,
      details: [{ ...prev.details[0], [key]: value }],
    }));
  };

  const handleSelectedDiseasesChange = selectedItems => {
    setSelectedDiseases(selectedItems);
    const selectedDiseaseNames = selectedItems
      .map(id => diseases.find(d => d.id === id)?.name)
      .filter(Boolean);
    handleDetailsChange('diseases_treated', selectedDiseaseNames);
  };

  const [selectedImageUri, setSelectedImageUri] = useState(null);

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const convertToWebP = async imageUri => {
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

  const uploadImage = async (file, stage) => {
    try {
      const resizedImage = await convertToWebP(file.uri);
      file.fileName = resizedImage.name;
      file.uri = resizedImage.uri;
      const url = await uploadImageOnS3(file, 'FarmVisits');
      return url;
    } catch (error) {
      Alert.alert('Error', 'Failed to upload image. Please try again.');
      throw error;
    }
  };

  const setPhoto = async (stage, response) => {
    if (response.assets && response.assets[0]) {
      const image = response.assets[0];
      const url = await uploadImage(image, stage);
      setPhotos(prev => ({ ...prev, [stage]: url }));
      handleDetailsChange(`img_${stage}_url`, url);
    }
  };

  const openCamera = async stage => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert('Permission Denied', 'Camera access is required.');
      return;
    }
    const options = { mediaType: 'photo', includeBase64: false };
    launchCamera(options, response => {
      if (response.didCancel || response.errorCode) {
        ToastAndroid.show('Camera operation cancelled', ToastAndroid.SHORT);
        return;
      }
      setPhoto(stage, response);
    });
  };

  const openGallery = async stage => {
    const options = { mediaType: 'photo', includeBase64: false };
    launchImageLibrary(options, response => {
      if (response.didCancel || response.errorCode) {
        ToastAndroid.show('Gallery operation cancelled', ToastAndroid.SHORT);
        return;
      }
      setPhoto(stage, response);
    });
  };

  const handleUploadPhoto = stage => {
    Alert.alert('Upload Photo', 'Choose an option', [
      { text: 'Camera', onPress: () => openCamera(stage) },
      { text: 'Gallery', onPress: () => openGallery(stage) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  const handleMultiImageUpload = async (replaceIndex = null) => {
    try {
      const newImages = await uploadMultipleImages();

      if (!newImages || newImages.length === 0) {
        ToastAndroid.show('No images selected', ToastAndroid.SHORT);
        return;
      }

      setIsUploading(true);

      if (replaceIndex !== null) {
        const resizedImage = await convertToWebP(newImages[0].uri);
        const file = {
          uri: resizedImage.uri,
          fileName: resizedImage.name,
          type: 'image/webp',
        };
        const url = await uploadImageOnS3(file, 'FarmVisits');

        const updatedImages = [...multiImages];
        updatedImages[replaceIndex] = {
          uri: url,
          stage: `image_${replaceIndex + 1}`,
        };

        setMultiImages(updatedImages);
        handleDetailsChange(
          'other_img_url',
          updatedImages.map(img => img.uri).join(','),
        );
        ToastAndroid.show('Image replaced successfully', ToastAndroid.SHORT);
        setIsUploading(false);
        return;
      }

      if (newImages.length + multiImages.length > 5) {
        ToastAndroid.show(
          `Maximum 5 images. Already have ${multiImages.length}`,
          ToastAndroid.SHORT,
        );
        setIsUploading(false);
        return;
      }

      const uploadedImageUrls = [];
      for (const img of newImages) {
        const resizedImage = await convertToWebP(img.uri);
        const file = {
          uri: resizedImage.uri,
          fileName: resizedImage.name,
          type: 'image/webp',
        };
        const url = await uploadImageOnS3(file, 'FarmVisits');
        uploadedImageUrls.push({
          uri: url,
          stage: `image_${multiImages.length + uploadedImageUrls.length + 1}`,
        });
      }

      const updatedImages = [...multiImages, ...uploadedImageUrls];
      setMultiImages(updatedImages);
      handleDetailsChange(
        'other_img_url',
        updatedImages.map(img => img.uri).join(','),
      );
      ToastAndroid.show('Images uploaded successfully', ToastAndroid.SHORT);
      setIsUploading(false);

    } catch (error) {
      console.error('Multi-image upload error:', error);
      ToastAndroid.show('Failed to upload images', ToastAndroid.SHORT);
      setIsUploading(false);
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

  const handleSubmit = async () => {
    try {
      let payload;
      const otherImgUrls = multiImages.map(img => img.uri).join(',');

      switch (formData.activity) {
        case 'Veterinary Camp':
          payload = {
            cluster_name: formData.cluster_name || '',
            district: formData.district || '',
            village: formData.village || '',
            activity: formData.activity || '',
            di_id: formData.di_id || '',
            activity_date: formData.activity_date || '',
            vet_expert: formData.vet_expert || '',
            farmers_benefited: parseInt(formData.farmers_benefited) || 0,
            details: [
              {
                diseases_treated: formData.details[0].diseases_treated || [],
                cattle_type: formData.details[0].cattle_type || [],
                animals_dewormed:
                  parseInt(formData.details[0].animals_dewormed) || 0,
                pregnancy_diagnosis:
                  parseInt(formData.details[0].pregnancy_diagnosis) || 0,
                artificial_insemination:
                  parseInt(formData.details[0].artificial_insemination) || 0,
                animals_benefited:
                  parseInt(formData.details[0].animals_benefited) || 0,
                other_img_url: otherImgUrls || '',
              },
            ],
          };
          break;

        case 'Dairy Farmers Training':
          payload = {
            cluster_name: formData.cluster_name || '',
            district: formData.district || '',
            village: formData.village || '',
            di_id: formData.di_id || '',
            activity: formData.activity || '',
            activity_date: formData.activity_date || '',
            vet_expert: formData.vet_expert || '',
            farmers_benefited: parseInt(formData.farmers_benefited) || 0,
            details: [
              {
                topic_covered: formData.details[0].topic_covered || '',
                other_img_url: otherImgUrls || '',
              },
            ],
          };
          break;

        case 'Clinical Trial':
          payload = {
            cluster_name: formData.cluster_name || '',
            district: formData.district || '',
            village: formData.village || '',
            activity: formData.activity || '',
            di_id: formData.di_id || '',
            activity_date: formData.activity_date || '',
            details: [
              {
                diseases_treated: formData.details[0].diseases_treated || [],
                product_sample: formData.details[0].product_sample || '',
                days_treated: parseInt(formData.details[0].days_treated) || 0,
                outcome: formData.details[0].outcome || '',
                milk_production:
                  parseInt(formData.details[0].milk_production) || 0,
                treatment_cost:
                  parseFloat(formData.details[0].treatment_cost) || 0,
                img_before_url:
                  photos.before || formData.details[0].img_before_url || '',
                img_during_url:
                  photos.during || formData.details[0].img_during_url || '',
                img_after_url:
                  photos.after || formData.details[0].img_after_url || '',
              },
            ],
          };
          break;

        default:
          throw new Error('Invalid activity type');
      }

      if (!payload?.district || !payload?.cluster_name) {
        Alert.alert('Error', 'District and cluster name are required');
        return;
      }

      await http.put(`/v1/field_activities/${activity.id}`, payload);
      ToastAndroid.show('Successfully Updated', ToastAndroid.SHORT);
      Navigation.pop(componentId);
    } catch (error) {
      console.error('Submit error:', error);
      ToastAndroid.show(
        'Failed to submit form. Please try again.',
        ToastAndroid.LONG,
      );
    }
  };

  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);

  const handleDateConfirm = date => {
    const formattedDate = date.toISOString().split('T')[0];
    handleFormChange('activity_date', formattedDate);
    hideDatePicker();
  };

  const formType = formTypeMap[formData.activity] || 'invalid';

  const handleComplete = () => {
    setComplete(true);
    if (formData.details[0].img_after_url) {
      setHideBtn(false);
    }
  };

  const removeMorePrescrib = indexToRemove => {
    const updatedImages = multiImages.filter(
      (_, index) => index !== indexToRemove,
    );
    setMultiImages(updatedImages);
    handleDetailsChange(
      'other_img_url',
      updatedImages.map(img => img.uri).join(','),
    );
  };

  const [cattleItems, setCattleItems] = useState([]);
  const getCattleTypes = async () => {
    try {
      const response = await http1.get('/v1/user/productcategory/0');
      const res = response?.data;
      setCattleItems(res);
    } catch (err) {
      console.error('Error fetching cattle types:', err);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {formType === 'vetCamp' && (
        <ScrollView style={styles.formContainer}>
          <SelectDropdown
            data={clusterNames}
            onSelect={selectedItem => {
              setSelectedCluster(selectedItem);
              handleFormChange('cluster_name', selectedItem.title);
            }}
            defaultButtonText={formData.cluster_name || 'Select Cluster'}
            buttonStyle={{
              width: '100%',
              backgroundColor: 'white',
              borderWidth: 1,
              borderColor: formData?.cluster_name ? 'lightgreen' : 'red',
              borderRadius: 5,
            }}
            buttonTextStyle={{
              textAlign: 'left',
              color: '#444',
              fontSize: 16,
            }}
            rowTextForSelection={item => item.title}
            buttonTextAfterSelection={selectedItem => selectedItem.title}
            renderDropdownIcon={isOpened => (
              <FontAwesome
                name={isOpened ? 'chevron-up' : 'chevron-down'}
                color={'#000'}
                size={18}
              />
            )}
            dropdownIconPosition="right"
          />
          <View style={{ marginTop: 10, marginBottom: 10 }}>
            <SelectDropdown
              data={districtNames}
              onSelect={selectedItem => {
                setSelectedDistrict(selectedItem);
                handleFormChange('district', selectedItem.title);
              }}
              defaultButtonText={formData.district || 'Select District'}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: formData?.district ? 'lightgreen' : 'red',
                borderRadius: 5,
              }}
              buttonTextStyle={{
                textAlign: 'left',
                color: '#444',
                fontSize: 16,
              }}
              rowTextForSelection={item => item.title}
              buttonTextAfterSelection={selectedItem => selectedItem.title}
              renderDropdownIcon={isOpened => (
                <FontAwesome
                  name={isOpened ? 'chevron-up' : 'chevron-down'}
                  color={'#000'}
                  size={18}
                />
              )}
              dropdownIconPosition="right"
            />
          </View>
          <View style={{ marginBottom: 10 }}>
            <SelectDropdown
              data={dairyIndustries}
              onSelect={selectedItem => {
                handleFormChange('di_id', selectedItem.id);
              }}
              defaultButtonText="Select Dairy Industries"
              buttonTextAfterSelection={selectedItem =>
                selectedItem.company_name
              }
              rowTextForSelection={item => item.company_name}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: formData?.di_id ? 'lightgreen' : 'red',
                borderRadius: 5,
                marginTop: 5,
              }}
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
                      color: formData.di_id ? 'black' : '#444',
                      fontSize: 16,
                    }}>
                    {dairyIndustries.find(e => e.id === formData?.di_id)
                      ?.company_name || 'Select Dairy Industries'}
                  </Text>
                </View>
              )}
              dropdownStyle={styles.dropdown1DropdownStyle}
              rowStyle={styles.dropdown1RowStyle}
              rowTextStyle={styles.dropdown1RowTxtStyle}
            />
          </View>
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={formData.village ? 'lightgreen' : 'red'}
            style={styles.input}
            label="Village"
            placeholderTextColor="#888"
            value={formData.village}
            onChangeText={text => handleFormChange('village', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={formData.vet_expert ? 'lightgreen' : 'lightgreen'}
            style={styles.input}
            label="Doctor Name"
            keyboardType="default"
            value={formData.vet_expert}
            onChangeText={text => handleFormChange('vet_expert', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={formData.farmers_benefited ? 'lightgreen' : 'red'}
            style={styles.input}
            label="Farmers Benefited"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.farmers_benefited}
            onChangeText={text => handleFormChange('farmers_benefited', text)}
          />
          <Pressable onPress={showDatePicker}>
            <TextInput
              mode="outlined"
              activeOutlineColor="green"
              outlineColor={formData.activity_date ? 'lightgreen' : 'red'}
              style={styles.input}
              label="Activity Date (YYYY-MM-DD)"
              placeholderTextColor="#888"
              value={formData.activity_date}
              editable={false}
            />
          </Pressable>
          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="date"
            date={
              formData.activity_date
                ? new Date(formData.activity_date)
                : new Date()
            }
            onConfirm={handleDateConfirm}
            onCancel={hideDatePicker}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData?.details[0].animals_benefited ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Number Of Animals Benefited"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.details[0].animals_benefited}
            onChangeText={text =>
              handleDetailsChange('animals_benefited', text)
            }
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData.details[0].animals_dewormed ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Number Of Animals Dewormed"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.details[0].animals_dewormed}
            onChangeText={text => handleDetailsChange('animals_dewormed', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData.details[0].pregnancy_diagnosis ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Number Of Pregnancy Diagnosis"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.details[0].pregnancy_diagnosis}
            onChangeText={text =>
              handleDetailsChange('pregnancy_diagnosis', text)
            }
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData.details[0].artificial_insemination ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Number Of Artificial Insemination"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.details[0].artificial_insemination}
            onChangeText={text =>
              handleDetailsChange('artificial_insemination', text)
            }
          />
          <View
            style={{
              borderColor: 'lightgreen',
              borderRadius: 10,
              padding: 5,
              marginTop: 7,
            }}>
            <MultiSelect
              items={diseases}
              uniqueKey="id"
              styleMainWrapper={styles.dropdownViewD}
              onSelectedItemsChange={handleSelectedDiseasesChange}
              selectedItems={selectedDiseases}
              selectText="  Diseases treated"
              selectedItemTextColor="green"
              selectedItemIconColor="black"
              itemTextColor="#000"
              displayKey="name"
              hideSubmitButton={true}
              hideTags={true}
              styleDropdownMenuSubsection={[styles.dropdown]}
            />
            {formData.details[0].diseases_treated.length > 0 && (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  borderWidth: 1,
                  borderColor: 'lightgreen',
                  borderRadius: 10,
                  padding: 15,
                  width: '103%',
                  marginLeft: -5,
                }}>
                {formData.details[0].diseases_treated.map((disease, index) => (
                  <Chip
                    key={index}
                    style={{
                      backgroundColor: 'white',
                      borderColor: 'lightgreen',
                      marginRight: 5,
                      marginBottom: 5,
                      borderRadius: 20,
                      borderWidth: 1,
                    }}
                    textStyle={{ color: 'black' }}>
                    {disease}
                  </Chip>
                ))}
              </View>
            )}
            {selectedDiseases.includes(
              diseases.find(d => d.name === 'Others')?.id,
            ) && (
                <TextInput
                  style={{
                    marginTop: 10,
                    borderWidth: 1,
                    borderColor: 'green',
                    borderRadius: 8,
                    padding: 10,
                    color: 'black',
                  }}
                  placeholder="Specify Other Diseases"
                  placeholderTextColor="#888"
                  value={formData.details[0].other_diseases}
                  onChangeText={text =>
                    handleDetailsChange('other_diseases', text)
                  }
                />
              )}
          </View>
          <Text
            style={{
              fontSize: 17,
              textAlign: 'left',
              marginLeft: 2,
              fontWeight: '500',
            }}>
            Photos of the Veterinary Camp
          </Text>
          <View style={styles.containerImg}>
            <TouchableOpacity
              style={[
                styles.uploadButton,
                isUploading && { opacity: 0.6 },
              ]}
              onPress={() => !isUploading && handleMultiImageUpload()}
              disabled={isUploading}>
              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '500' }}>
                {isUploading ? 'Uploading...' : 'Upload'}
              </Text>
            </TouchableOpacity>

            {multiImages.length > 0 && (
              <>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {multiImages.map((image, index) => (
                    <View key={index} style={{ margin: 5, position: 'relative' }}>
                      <TouchableOpacity
                        onPress={() => {
                          setSelectedIndex(index);
                          setVisible(true);
                        }}>
                        <Image
                          style={{ width: 80, height: 80, borderRadius: 5 }}
                          source={{ uri: image.uri }}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{
                          position: 'absolute',
                          top: -5,
                          right: -5,
                          backgroundColor: '#fff',
                          borderRadius: 15,
                        }}
                        onPress={() => removeMorePrescrib(index)}>
                        <AntDesign name="closecircle" size={20} color="red" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                <ImageViewing
                  images={multiImages}
                  imageIndex={selectedIndex}
                  visible={visible}
                  onRequestClose={() => setVisible(false)}
                />
              </>
            )}
          </View>

          <View style={{ marginTop: 15, width: '50%', alignSelf: 'center' }}>
            <Button title="Save" onPress={handleSubmit} color="green" />
          </View>
        </ScrollView>
      )}

      {formType === 'dairyTraining' && (
        <View style={styles.formContainer}>
          <SelectDropdown
            data={clusterNames}
            onSelect={selectedItem => {
              setSelectedCluster(selectedItem);
              handleFormChange('cluster_name', selectedItem.title);
            }}
            defaultButtonText={formData.cluster_name || 'Select Cluster'}
            buttonStyle={{
              width: '100%',
              backgroundColor: 'white',
              borderWidth: 1,
              borderColor: formData?.cluster_name ? 'lightgreen' : 'red',
              borderRadius: 5,
            }}
            buttonTextStyle={{
              textAlign: 'left',
              color: '#444',
              fontSize: 16,
            }}
            rowTextForSelection={item => item.title}
            buttonTextAfterSelection={selectedItem => selectedItem.title}
            renderDropdownIcon={isOpened => (
              <FontAwesome
                name={isOpened ? 'chevron-up' : 'chevron-down'}
                color={'#000'}
                size={18}
              />
            )}
            dropdownIconPosition="right"
          />
          <View style={{ marginTop: 10, marginBottom: 10 }}>
            <SelectDropdown
              data={districtNames}
              onSelect={selectedItem => {
                setSelectedDistrict(selectedItem);
                handleFormChange('district', selectedItem.title);
              }}
              defaultButtonText={formData.district || 'Select District'}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: formData?.district ? 'lightgreen' : 'red',
                borderRadius: 5,
              }}
              buttonTextStyle={{
                textAlign: 'left',
                color: '#444',
                fontSize: 16,
              }}
              rowTextForSelection={item => item.title}
              buttonTextAfterSelection={selectedItem => selectedItem.title}
              renderDropdownIcon={isOpened => (
                <FontAwesome
                  name={isOpened ? 'chevron-up' : 'chevron-down'}
                  color={'#000'}
                  size={18}
                />
              )}
              dropdownIconPosition="right"
            />
          </View>
          <View style={{ marginBottom: 10 }}>
            <SelectDropdown
              data={dairyIndustries}
              onSelect={selectedItem => {
                handleFormChange('di_id', selectedItem.id);
              }}
              defaultButtonText="Select Dairy Industries"
              buttonTextAfterSelection={selectedItem =>
                selectedItem.company_name
              }
              rowTextForSelection={item => item.company_name}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: formData?.di_id ? 'lightgreen' : 'red',
                borderRadius: 5,
                marginTop: 5,
              }}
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
                      color: formData.di_id ? 'black' : '#444',
                      fontSize: 16,
                    }}>
                    {dairyIndustries.find(e => e.id === formData?.di_id)
                      ?.company_name || 'Select Dairy Industries'}
                  </Text>
                </View>
              )}
              dropdownStyle={styles.dropdown1DropdownStyle}
              rowStyle={styles.dropdown1RowStyle}
              rowTextStyle={styles.dropdown1RowTxtStyle}
            />
          </View>
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={formData.village ? 'lightgreen' : 'red'}
            style={styles.input}
            label="Village Name"
            placeholderTextColor="#888"
            value={formData.village}
            onChangeText={text => handleFormChange('village', text)}
          />
          <Pressable onPress={showDatePicker}>
            <TextInput
              mode="outlined"
              activeOutlineColor="green"
              outlineColor={formData.activity_date ? 'lightgreen' : 'red'}
              style={styles.input}
              label="Activity Date (YYYY-MM-DD)"
              placeholderTextColor="#888"
              value={formData.activity_date}
              editable={false}
            />
          </Pressable>
          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="date"
            date={
              formData.activity_date
                ? new Date(formData.activity_date)
                : new Date()
            }
            onConfirm={handleDateConfirm}
            onCancel={hideDatePicker}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={formData.vet_expert ? 'lightgreen' : 'lightgreen'}
            style={styles.input}
            label="Expert/Doctor Name"
            placeholderTextColor="#888"
            keyboardType="default"
            value={formData.vet_expert}
            onChangeText={text => handleFormChange('vet_expert', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={formData.farmers_benefited ? 'lightgreen' : 'red'}
            style={styles.input}
            label="Number of Farmers Attended"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.farmers_benefited}
            onChangeText={text => handleFormChange('farmers_benefited', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData.details[0].topic_covered ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Topic Covered"
            placeholderTextColor="#888"
            multiline
            value={formData.details[0].topic_covered}
            onChangeText={text => handleDetailsChange('topic_covered', text)}
          />
          <Text
            style={{
              fontSize: 17,
              textAlign: 'left',
              marginLeft: 2,
              fontWeight: '500',
            }}>
            Photos of the Farmers Training
          </Text>
          <View style={styles.containerImg}>
            <TouchableOpacity
              style={[
                styles.uploadButton,
                isUploading && { opacity: 0.6 },
              ]}
              onPress={() => !isUploading && handleMultiImageUpload()}
              disabled={isUploading}>
              <Text style={{ color: '#fff', fontSize: 14, fontWeight: '500' }}>
                {isUploading ? 'Uploading...' : 'Upload'}
              </Text>
            </TouchableOpacity>

            {multiImages.length > 0 && (
              <>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
                  {multiImages.map((image, index) => (
                    <View key={index} style={{ margin: 5, position: 'relative' }}>
                      <TouchableOpacity
                        onPress={() => {
                          setSelectedIndex(index);
                          setVisible(true);
                        }}>
                        <Image
                          style={{ width: 80, height: 80, borderRadius: 5 }}
                          source={{ uri: image.uri }}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={{
                          position: 'absolute',
                          top: -5,
                          right: -5,
                          backgroundColor: '#fff',
                          borderRadius: 15,
                        }}
                        onPress={() => removeMorePrescrib(index)}>
                        <AntDesign name="closecircle" size={20} color="red" />
                      </TouchableOpacity>
                    </View>
                  ))}
                </View>

                <ImageViewing
                  images={multiImages}
                  imageIndex={selectedIndex}
                  visible={visible}
                  onRequestClose={() => setVisible(false)}
                />
              </>
            )}
          </View>
          <View style={{ marginTop: 15, width: '50%', alignSelf: 'center' }}>
            <Button title="Save" onPress={handleSubmit} color="green" />
          </View>
        </View>
      )}

      {formType === 'clinicalTrial' && (
        <View style={styles.formContainer}>
          <SelectDropdown
            data={clusterNames}
            onSelect={selectedItem => {
              setSelectedCluster(selectedItem);
              handleFormChange('cluster_name', selectedItem.title);
            }}
            defaultButtonText={formData.cluster_name || 'Select Cluster'}
            buttonStyle={{
              width: '100%',
              backgroundColor: 'white',
              borderWidth: 1,
              borderColor: formData?.cluster_name ? 'lightgreen' : 'red',
              borderRadius: 5,
            }}
            buttonTextStyle={{
              textAlign: 'left',
              color: '#444',
              fontSize: 16,
            }}
            rowTextForSelection={item => item.title}
            buttonTextAfterSelection={selectedItem => selectedItem.title}
            renderDropdownIcon={isOpened => (
              <FontAwesome
                name={isOpened ? 'chevron-up' : 'chevron-down'}
                color={'#000'}
                size={18}
              />
            )}
            dropdownIconPosition="right"
          />
          <View style={{ marginTop: 10, marginBottom: 10 }}>
            <SelectDropdown
              data={districtNames}
              onSelect={selectedItem => {
                setSelectedDistrict(selectedItem);
                handleFormChange('district', selectedItem.title);
              }}
              defaultButtonText={formData.district || 'Select District'}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: formData?.district ? 'lightgreen' : 'red',
                borderRadius: 5,
              }}
              buttonTextStyle={{
                textAlign: 'left',
                color: '#444',
                fontSize: 16,
              }}
              rowTextForSelection={item => item.title}
              buttonTextAfterSelection={selectedItem => selectedItem.title}
              renderDropdownIcon={isOpened => (
                <FontAwesome
                  name={isOpened ? 'chevron-up' : 'chevron-down'}
                  color={'#000'}
                  size={18}
                />
              )}
              dropdownIconPosition="right"
            />
          </View>
          <View style={{ marginBottom: 10 }}>
            <SelectDropdown
              data={dairyIndustries}
              onSelect={selectedItem => {
                handleFormChange('di_id', selectedItem.id);
              }}
              defaultButtonText="Select Dairy Industries"
              buttonTextAfterSelection={selectedItem =>
                selectedItem.company_name
              }
              rowTextForSelection={item => item.company_name}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: formData?.di_id ? 'lightgreen' : 'red',
                borderRadius: 5,
                marginTop: 5,
              }}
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
                      color: formData.di_id ? 'black' : '#444',
                      fontSize: 16,
                    }}>
                    {dairyIndustries.find(e => e.id === formData?.di_id)
                      ?.company_name || 'Select Dairy Industries'}
                  </Text>
                </View>
              )}
              dropdownStyle={styles.dropdown1DropdownStyle}
              rowStyle={styles.dropdown1RowStyle}
              rowTextStyle={styles.dropdown1RowTxtStyle}
            />
          </View>
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={formData.village ? 'lightgreen' : 'red'}
            style={styles.input}
            label="Village"
            placeholderTextColor="#888"
            value={formData.village}
            onChangeText={text => handleFormChange('village', text)}
          />
          <Pressable onPress={showDatePicker}>
            <TextInput
              mode="outlined"
              activeOutlineColor="green"
              outlineColor={formData.activity_date ? 'lightgreen' : 'red'}
              style={styles.input}
              label="Planned Activity Date (YYYY-MM-DD)"
              placeholderTextColor="#888"
              value={formData.activity_date}
              editable={false}
            />
          </Pressable>
          <DateTimePickerModal
            isVisible={isDatePickerVisible}
            mode="date"
            date={
              formData.activity_date
                ? new Date(formData.activity_date)
                : new Date()
            }
            onConfirm={handleDateConfirm}
            onCancel={hideDatePicker}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData.details[0].product_sample ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Product Samples"
            placeholderTextColor="#888"
            value={formData.details[0].product_sample}
            onChangeText={text => handleDetailsChange('product_sample', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData.details[0].days_treated ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Number of Days Treated"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.details[0].days_treated}
            onChangeText={text => handleDetailsChange('days_treated', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={formData.details[0].outcome ? 'lightgreen' : 'red'}
            style={styles.input}
            label="Outcome of the trial"
            placeholderTextColor="#888"
            value={formData.details[0].outcome}
            onChangeText={text => handleDetailsChange('outcome', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData.details[0].milk_production ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Milk Production (Litres)"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.details[0].milk_production}
            onChangeText={text => handleDetailsChange('milk_production', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={
              formData.details[0].treatment_cost ? 'lightgreen' : 'red'
            }
            style={styles.input}
            label="Conventional treatment cost(₹)"
            placeholderTextColor="#888"
            keyboardType="numeric"
            value={formData.details[0].treatment_cost}
            onChangeText={text => handleDetailsChange('treatment_cost', text)}
          />
          <View style={{ marginTop: 7 }}>
            <SelectDropdown
              data={cattleItems}
              onSelect={selectedItem => {
                handleDetailsChange('cattle_type', selectedItem.category);
              }}
              defaultButtonText="Select cattle type"
              buttonTextAfterSelection={selectedItem => selectedItem.category}
              rowTextForSelection={item => item.category}
              renderCustomizedButtonChild={selectedItem => (
                <View>
                  <Text style={{ color: 'black', paddingLeft: 7 }}>
                    {formData?.details[0]?.cattle_type || 'Select Cattle type'}
                  </Text>
                </View>
              )}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: formData?.details[0]?.cattle_type
                  ? 'lightgreen'
                  : 'red',
                borderRadius: 5,
                marginTop: 5,
              }}
              buttonTextStyle={{
                textAlign: 'left',
                color: '#444',
                fontSize: 16,
              }}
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
            />
          </View>
          <View
            style={{
              borderColor: 'lightgreen',
              borderRadius: 10,
              padding: 5,
              marginTop: 10,
            }}>
            <MultiSelect
              items={diseases}
              uniqueKey="id"
              styleMainWrapper={styles.dropdownViewD}
              onSelectedItemsChange={handleSelectedDiseasesChange}
              selectedItems={selectedDiseases}
              selectText="  Diseases treated"
              selectedItemTextColor="lightgreen"
              selectedItemIconColor="black"
              itemTextColor="#000"
              displayKey="name"
              hideSubmitButton={true}
              hideTags={true}
              styleDropdownMenuSubsection={[styles.dropdown]}
            />
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                borderWidth: 1,
                borderColor: 'lightgreen',
                borderRadius: 10,
                padding: 15,
                width: '103%',
                marginLeft: -5,
              }}>
              {formData.details[0].diseases_treated.map((disease, index) => (
                <Chip
                  key={index}
                  style={{
                    backgroundColor: 'white',
                    borderColor: 'lightgreen',
                    marginRight: 5,
                    marginBottom: 5,
                    borderRadius: 20,
                    borderWidth: 2,
                  }}
                  textStyle={{ color: 'black' }}>
                  {disease}
                </Chip>
              ))}
            </View>
            {selectedDiseases.includes(
              diseases.find(d => d.name === 'Others')?.id,
            ) && (
                <TextInput
                  style={{
                    marginTop: 10,
                    borderWidth: 1,
                    borderColor: 'lightgreen',
                    borderRadius: 8,
                    color: 'black',
                  }}
                  placeholder="Specify Other Diseases"
                  placeholderTextColor="#888"
                  value={formData.details[0].other_diseases}
                  onChangeText={text =>
                    handleDetailsChange('other_diseases', text)
                  }
                />
              )}
          </View>
          <Text
            style={{
              fontSize: 17,
              textAlign: 'left',
              marginLeft: 2,
              fontWeight: '500',
              marginTop: 15,
            }}>
            Photos of the treated animal
          </Text>
          <View style={styles.containerImg}>
            <View style={styles.cardContainer}>
              {['before', 'during', 'after'].map(stage => (
                <View key={stage} style={styles.card}>
                  <TouchableOpacity
                    style={styles.uploadClinical}
                    onPress={() => handleUploadPhoto(stage)}>
                    <Text style={styles.buttonText}>
                      {stage.charAt(0).toUpperCase() + stage.slice(1)}
                    </Text>
                  </TouchableOpacity>
                  {(photos[stage] ||
                    formData.details[0][`img_${stage}_url`]) && (
                      <View style={styles.imageWrapper}>
                        <TouchableOpacity
                          onPress={() => {
                            const imageUri =
                              photos[stage] ||
                              formData.details[0][`img_${stage}_url`];
                            setSelectedImageUri(imageUri);
                            setVisible(true);
                          }}>
                          <Image
                            source={{
                              uri:
                                photos[stage] ||
                                formData.details[0][`img_${stage}_url`],
                            }}
                            style={styles.image}
                            resizeMode="contain"
                          />
                        </TouchableOpacity>
                      </View>
                    )}

                  {selectedImageUri && (
                    <ImageViewing
                      images={[{ uri: selectedImageUri }]}
                      imageIndex={0}
                      visible={visible}
                      onRequestClose={() => setVisible(false)}
                    />
                  )}
                </View>
              ))}
            </View>
          </View>

          <View style={{ marginTop: -10, width: '50%', alignSelf: 'center' }}>
            <Button title="Save" onPress={handleSubmit} color="green" />
          </View>
        </View>
      )}

      {formType === 'invalid' && (
        <View style={styles.container}>
          <Text style={styles.errorText}>Error: Invalid activity type.</Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  cancelMorePres: {
    zIndex: 1,
    right: 35,
    bottom: 20,
    marginRight: '3%',
  },
  formContainer: {
    marginBottom: 50,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  formMinusTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  input: {
    marginBottom: 5,
    borderRadius: 8,
    backgroundColor: '#fff',
  },
  dropdownViewD: {
    marginBottom: 14,
    borderColor: 'lightgreen',
    marginHorizontal: -5,
  },
  dropdown: {
    borderWidth: 1,
    borderColor: 'lightgreen',
    borderRadius: 4,
    width: '100%',
    height: 50,
    backgroundColor: '#fff',
  },
  buttonText: {
    color: '#fff',
    fontSize: 14,
    textAlign: 'center',
  },
  errorText: {
    color: '#e74c3c',
    fontSize: 16,
    textAlign: 'center',
    marginTop: 20,
  },
  containerImg: {
    backgroundColor: '#fff',
    paddingHorizontal: 10,
  },
  cardContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
    width: '100%',
  },
  card: {
    marginBottom: 16,
    alignItems: 'center',
    borderColor: '#ccc',
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
  },
  uploadButton: {
    backgroundColor: '#0972e3',
    paddingVertical: 4,
    borderRadius: 6,
    marginBottom: 8,
    alignItems: 'center',
    position: 'relative',
    width: '27%',
    alignSelf: 'flex-end',
    left: 5,
    bottom: 20,
    padding: 10,
  },
  uploadClinical: {
    backgroundColor: '#0972e3',
    paddingVertical: 4,
    paddingHorizontal: 7,
    borderRadius: 6,
    marginBottom: 8,
    width: '110%',
    alignItems: 'center',
    position: 'relative',
    padding: 10,
    alignSelf: 'flex-end',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 6,
    marginTop: 8,
  },
  multiImageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 12,
  },
  multiImage: {
    width: 80,
    height: 80,
    borderRadius: 6,
  },
  dropdown1BtnTxtStyle: { color: '#444', textAlign: 'left' },
  dropdown1DropdownStyle: {
    borderRadius: 5,
  },
  dropdown1RowStyle: {
    height: 50,
    marginLeft: 10,
  },
  dropdown1RowTxtStyle: {
    fontSize: 16,
    textAlign: 'left',
  },
});

export default EditFieldForm;