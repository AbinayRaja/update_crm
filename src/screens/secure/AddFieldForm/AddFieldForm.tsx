import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Platform,
  PermissionsAndroid,
  Alert,
  Image,
  ToastAndroid,
  TouchableOpacity,
  Pressable,
  ActivityIndicator,
} from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import SelectDropdown from 'react-native-select-dropdown';
import MultiSelect from 'react-native-multiple-select';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { http, http1 } from '../../../lib/http';
import styles from './StyleSheet';
import { Navigation } from 'react-native-navigation';
import { ComponentIds } from '../../../constants';
import { Chip, Icon, TextInput } from 'react-native-paper';
import { store } from '../../../redux/store';
import ImageResizer from 'react-native-image-resizer';
import uploadImageOnS3 from '../../../lib/s3-bucket';
import { uploadMultipleImages } from '../../../lib/multiPhotosUpload';
import AntDesign from 'react-native-vector-icons/AntDesign';
import {
  SELECT_CLUSTER,
  SELECT_DISTRICT,
  SELECT_DAIRY_INDUSTRIES,
  SELECT_CATTLE_TYPE,
  SELECT_FIELD_ACTIVITY,
  VILLAGE_NAME,
  ACTIVITY_DATE,
  DOCTOR_NAME,
  EXPERT_DOCTOR_NAME,
  FARMERS_BENEFITED,
  FARMERS_ATTENDED,
  ANIMALS_BENEFITED,
  ANIMALS_DEWORMED,
  PREGNANCY_DIAGNOSIS,
  ARTIFICIAL_INSEMINATION,
  DISEASES_TREATED,
  DISEASES_TREATED_TRIAL,
  SPECIFY_OTHER_DISEASES,
  PRODUCT_SAMPLES,
  DAYS_TREATED,
  OUTCOME,
  MILK_PRODUCTION,
  TREATMENT_COST,
  TOPIC_COVERED,
  PHOTOS_VET_CAMP,
  PHOTOS_FARMERS_TRAINING,
  PHOTOS_TREATED_ANIMAL,
  UPLOAD,
  SUBMIT,
  SUBMITTING,
  FILL_REQUIRED_FIELDS,
  FORM_SUBMITTED,
  CAMERA_CANCELLED,
  GALLERY_CANCELLED,
  MAX_IMAGES,
  FAILED_SELECT_IMAGES,
  FAILED_CONVERT_WEBP,
  FAILED_UPLOAD_SERVER,
  FAILED_UPLOAD_IMAGES,
  CAMERA_PERMISSION_TITLE,
  CAMERA_PERMISSION_MSG,
  UPLOAD_PHOTO_TITLE,
  UPLOAD_PHOTO_MSG,
  CAMERA,
  GALLERY,
  CANCEL,
  ACTIVITY_VET_CAMP,
  ACTIVITY_DAIRY_TRAINING,
  ACTIVITY_CLINICAL_TRIAL,
  UNEXPECTED_DISEASE_STRUCTURE,
  VETERINARY_CAMP,
  DAIRY_FARMERS_TRAININGS,
  CLINICAL_TRIAL,
} from '../../../constants/constant';

const AddFieldForm = ({ activities, componentId }) => {
  const adminId = store.getState().auth.data.id;

  const [selectedForm, setSelectedForm] = useState('');
  const [showDropdown, setShowDropdown] = useState(true);
  const [diseases, setDiseases] = useState([]);
  const [selectedDiseases, setSelectedDiseases] = useState([]);
  const [clusterNames, setClusterNames] = useState([]);
  const [districtNames, setDistrictNames] = useState([]);
  const [selectedCluster, setSelectedCluster] = useState(null);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [isDoctorConsulted, setIsDoctorConsulted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isVetDatePickerVisible, setVetDatePickerVisibility] = useState(false);
  const [isDairyDatePickerVisible, setDairyDatePickerVisibility] = useState(false);
  const [isTrialDatePickerVisible, setTrialDatePickerVisibility] = useState(false);

  const [vetFormData, setVetFormData] = useState({
    cluster: '',
    district: '',
    village: '',
    farmers: '',
    animals: '',
    doctor: '',
    dewormed: '',
    pregnancy: '',
    ai: '',
    activityDate: '',
    otherDiseases: '',
    di_id: 1,
    company_name: '',
  });
  const [dairyFormData, setDairyFormData] = useState({
    cluster: '',
    district: '',
    village: '',
    doctor: '',
    farmers: '',
    topic: '',
    activityDate: '',
    di_id: 1,
    company_name: '',
  });
  const [trialFormData, setTrialFormData] = useState({
    cluster: '',
    district: '',
    village: '',
    animalType: '',
    disease: '',
    product: '',
    daysTreated: '',
    outcome: '',
    milkProduction: '',
    treatmentCost: '',
    activityDate: '',
    di_id: 1,
    company_name: '',
    cattle_type: '',
  });
  const [photos, setPhotos] = useState([]);
  const [images, setImages] = useState([]);

  const fieldActivities = [VETERINARY_CAMP, DAIRY_FARMERS_TRAININGS, CLINICAL_TRIAL];

  const handleVetFormChange = (key, value) => {
    setVetFormData({ ...vetFormData, [key]: value });
  };

  const handleDairyFormChange = (key, value) => {
    setDairyFormData({ ...dairyFormData, [key]: value });
  };

  const handleTrialFormChange = (key, value) => {
    setTrialFormData({ ...trialFormData, [key]: value });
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
      ToastAndroid.show(FAILED_CONVERT_WEBP, ToastAndroid.SHORT);
      throw error;
    }
  };

  const uploadImage = async (file, stage) => {
    try {
      const resizedImage = await convertToWebP(file.uri);
      const uploadFile = {
        uri: resizedImage.uri,
        name: resizedImage.name,
        type: 'image/webp',
      };
      const url = await uploadImageOnS3(uploadFile, 'FarmVisits');
      return { url, stage };
    } catch (error) {
      ToastAndroid.show(FAILED_UPLOAD_SERVER, ToastAndroid.SHORT);
      throw error;
    }
  };

  const uploadImagesToServer = async imagesToUpload => {
    try {
      const uploadPromises = imagesToUpload.map(photo =>
        uploadImage(photo.file, photo.stage),
      );
      const uploadedImages = await Promise.all(uploadPromises);
      return uploadedImages;
    } catch (error) {
      ToastAndroid.show(FAILED_UPLOAD_IMAGES, ToastAndroid.SHORT);
      throw error;
    }
  };

  const handleSubmit = async formType => {
    if (isSubmitting) return;

    let payload = {};
    let uploadedImageUrls = [];

    if (formType === VETERINARY_CAMP.value) {
      const diseasesTreated = selectedDiseases.map(
        id => diseases.find(d => d.id === id)?.name || '',
      );
      if (selectedDiseases.includes(diseases.find(d => d.name === 'Others')?.id)) {
        diseasesTreated.push(vetFormData.otherDiseases);
      }
      payload = {
        cluster_name: vetFormData.cluster,
        district: vetFormData.district,
        village: vetFormData.village,
        activity: ACTIVITY_VET_CAMP,
        di_id: vetFormData.di_id,
        activity_date: new Date(vetFormData.activityDate).toISOString(),
        assignee_id: adminId,
        vet_expert: vetFormData.doctor,
        farmers_benefited: parseInt(vetFormData.farmers) || 0,
        details: [
          {
            animals_benefited: parseInt(vetFormData.animals) || 0,
            animals_dewormed: parseInt(vetFormData.dewormed) || 0,
            pregnancy_diagnosis: parseInt(vetFormData.pregnancy) || 0,
            artificial_insemination: parseInt(vetFormData.ai) || 0,
            diseases_treated: diseasesTreated.filter(Boolean),
            other_img_url: '',
          },
        ],
      };
    } else if (formType === DAIRY_FARMERS_TRAININGS.value) {
      payload = {
        cluster_name: dairyFormData.cluster,
        district: dairyFormData.district,
        village: dairyFormData.village,
        activity: ACTIVITY_DAIRY_TRAINING,
        activity_date: new Date(dairyFormData.activityDate).toISOString(),
        assignee_id: adminId,
        di_id: dairyFormData.di_id,
        vet_expert: dairyFormData.doctor,
        farmers_benefited: parseInt(dairyFormData.farmers) || 0,
        details: [
          {
            topic_covered: dairyFormData.topic,
            other_img_url: '',
          },
        ],
      };
    } else if (formType === CLINICAL_TRIAL.value) {
      const diseasesTreated = selectedDiseases.map(
        id => diseases.find(d => d.id === id)?.name || '',
      );
      if (selectedDiseases.includes(diseases.find(d => d.name === 'Others')?.id)) {
        diseasesTreated.push(trialFormData.disease);
      }
      payload = {
        cluster_name: trialFormData.cluster,
        district: trialFormData.district,
        village: trialFormData.village,
        activity: ACTIVITY_CLINICAL_TRIAL,
        di_id: trialFormData.di_id,
        activity_date: new Date(trialFormData.activityDate).toISOString(),
        assignee_id: adminId,
        details: [
          {
            diseases_treated: diseasesTreated.filter(Boolean),
            product_sample: trialFormData.product,
            days_treated: parseInt(trialFormData.daysTreated) || 0,
            outcome: trialFormData.outcome,
            milk_production: parseInt(trialFormData.milkProduction) || 0,
            treatment_cost: parseInt(trialFormData.treatmentCost) || 0,
            img_before_url: '',
            cattle_type: trialFormData.cattle_type,
          },
        ],
      };
    }

    if (
      !payload?.district ||
      !payload?.cluster_name ||
      !payload?.village ||
      !payload?.activity_date
    ) {
      ToastAndroid.showWithGravity(
        FILL_REQUIRED_FIELDS,
        ToastAndroid.LONG,
        ToastAndroid.CENTER,
      );
      return;
    }

    setIsSubmitting(true);

    try {
      if (formType === VETERINARY_CAMP.value && images.length > 0) {
        uploadedImageUrls = await uploadImagesToServer(images);
        payload.details[0].other_img_url = uploadedImageUrls.map(img => img.url).join(',');
      } else if (formType === DAIRY_FARMERS_TRAININGS.value && images.length > 0) {
        uploadedImageUrls = await uploadImagesToServer(images);
        payload.details[0].other_img_url = uploadedImageUrls.map(img => img.url).join(',');
      } else if (formType === CLINICAL_TRIAL.value && photos.length > 0) {
        uploadedImageUrls = await uploadImagesToServer(photos);
        const beforePhoto = uploadedImageUrls.find(photo => photo.stage === 'before');
        payload.details[0].img_before_url = beforePhoto?.url || '';
      }

      await http.post('/v1/field_activities', payload);
      ToastAndroid.show(FORM_SUBMITTED, ToastAndroid.BOTTOM);
      resetForm(formType);
      Navigation.pop(componentId);
    } catch (error) {
      const errorMessage =
        error.response?.data?.message || error.message || 'Unknown error';
      ToastAndroid.show(`Failed to submit form: ${errorMessage}`, ToastAndroid.BOTTOM);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = formType => {
    setSelectedForm('');
    setShowDropdown(true);
    setIsDoctorConsulted(false);
    if (formType === VETERINARY_CAMP.value) {
      setVetFormData({
        cluster: '',
        district: '',
        village: '',
        farmers: '',
        animals: '',
        doctor: '',
        dewormed: '',
        pregnancy: '',
        ai: '',
        activityDate: '',
        otherDiseases: '',
      });
      setSelectedDiseases([]);
      setImages([]);
    } else if (formType === DAIRY_FARMERS_TRAININGS.value) {
      setDairyFormData({
        cluster: '',
        district: '',
        village: '',
        doctor: '',
        farmers: '',
        topic: '',
        activityDate: '',
      });
      setImages([]);
    } else if (formType === CLINICAL_TRIAL.value) {
      setTrialFormData({
        cluster: '',
        district: '',
        village: '',
        animalType: '',
        disease: '',
        product: '',
        daysTreated: '',
        outcome: '',
        milkProduction: '',
        treatmentCost: '',
        activityDate: '',
      });
      setPhotos([]);
      setSelectedDiseases([]);
    }
  };

  const handleDropdownSelect = selectedItem => {
    setSelectedForm(selectedItem.value);
    setShowDropdown(false);
  };

  const handleChangeSelection = () => {
    setSelectedForm('');
    setShowDropdown(true);
  };

  useEffect(() => {
    const getProblem = async () => {
      try {
        const response = await http.get('/v1/conversations/diseases');
        if (response?.diseases && Array.isArray(response?.diseases)) {
          const formattedDiseases = response.diseases.map((disease, index) => ({
            id: index + 1,
            name: disease,
          }));
          setDiseases(formattedDiseases);
        } else {
          Alert.alert('Error', UNEXPECTED_DISEASE_STRUCTURE);
        }
      } catch (error) {
        Alert.alert('Error', `Failed to fetch diseases: ${error.message}`);
      }
    };
    getProblem();
  }, []);

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const setPhoto = (stage, response) => {
    if (response.assets && response.assets[0]) {
      const image = {
        file: response.assets[0],
        stage: stage,
        uri: response.assets[0].uri,
      };
      setPhotos(prev => [...prev, image]);
    }
  };

  const openCamera = async stage => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Alert.alert(CAMERA_PERMISSION_TITLE, CAMERA_PERMISSION_MSG);
      return;
    }
    const options = { mediaType: 'photo', includeBaseBase64: false };
    launchCamera(options, response => {
      if (response.didCancel || response.errorCode) {
        ToastAndroid.show(CAMERA_CANCELLED, ToastAndroid.SHORT);
        return;
      }
      setPhoto(stage, response);
    });
  };

  const openGallery = async stage => {
    const options = { mediaType: 'photo', includeBase64: false };
    launchImageLibrary(options, response => {
      if (response.didCancel || response.errorCode) {
        ToastAndroid.show(GALLERY_CANCELLED, ToastAndroid.SHORT);
        return;
      }
      setPhoto(stage, response);
    });
  };

  const handleUploadPhoto = stage => {
    Alert.alert(UPLOAD_PHOTO_TITLE, UPLOAD_PHOTO_MSG, [
      { text: CAMERA, onPress: () => openCamera(stage) },
      { text: GALLERY, onPress: () => openGallery(stage) },
      { text: CANCEL, style: 'cancel' },
    ]);
  };

  const handleConfirm = date => {
    const formattedDate = date.toISOString().split('T')[0];
    handleVetFormChange('activityDate', formattedDate);
    setVetDatePickerVisibility(false);
  };

  const handleConfirmdairyFormData = date => {
    const formattedDate = date.toISOString().split('T')[0];
    handleDairyFormChange('activityDate', formattedDate);
    setDairyDatePickerVisibility(false);
  };

  const handleConfirmtrialFormData = date => {
    const formattedDate = date.toISOString().split('T')[0];
    handleTrialFormChange('activityDate', formattedDate);
    setTrialDatePickerVisibility(false);
  };

  const [doctors, setDoctors] = useState([]);

  const getDoctors = async () => {
    try {
      const params = { page: 1, perPage: 50 };
      const response = await http.get('/v1/professors', { params });
      const data = response?.professors?.filter(item => item.name.includes('Dr'));
      setDoctors(data);
    } catch (error) {
    }
  };

  useEffect(() => {
    getDoctors();
    getClusterNames();
    getDistricts();
    getDairyIndustries();
    getCattleTypes();
  }, []);

  const getClusterNames = async () => {
    const res = await http1('/v1/admin/status/type/cluster');
    const names = res.data.map(e => ({ title: e.title, id: e.id }));
    setClusterNames(names);
  };

  const getDistricts = async () => {
    const res = await http1('/v1/admin/status/type/cluster_district');
    const names = res.data.map(e => ({ title: e.title, id: e.id }));
    setDistrictNames(names);
  };

  const handleMultiImageUpload = async () => {
    try {
      const newImages = await uploadMultipleImages();
      if (newImages.length === 0) return;
      if (newImages.length > 5) {
        ToastAndroid.show(MAX_IMAGES, ToastAndroid.SHORT);
        return;
      }
      const formattedImages = newImages.map((img, index) => ({
        uri: img.uri,
        file: { uri: img.uri, name: img.name, type: img.type },
        stage: `image_${index + 1}`,
      }));
      setImages(prev => [...prev, ...formattedImages]);
    } catch (error) {
      ToastAndroid.show(FAILED_SELECT_IMAGES, ToastAndroid.SHORT);
    }
  };

  useEffect(() => {
    const selectedActivity = fieldActivities.find(item => item.value === selectedForm);
    const title = selectedForm
      ? selectedActivity?.label || 'Add Field Activity'
      : 'Add Field Activity';
    Navigation.mergeOptions(componentId, {
      topBar: { title: { text: title } },
    });
  }, [selectedForm, componentId]);

  const [dairyIndustries, setDairyIndustries] = useState([]);

  const getDairyIndustries = async () => {
    try {
      const res = await http1.get('/v1/admin/dairyindustries');
      setDairyIndustries(res?.data || []);
    } catch (error) {
    }
  };

  const [cattleItems, setCattleItems] = useState([]);
  const getCattleTypes = async () => {
    try {
      const response = await http1.get('/v1/user/productcategory/0');
      setCattleItems(response?.data);
    } catch (err) {
    }
  };

  const removeMorePrescrib = indexToRemove => {
    setImages(images.filter((_, index) => index !== indexToRemove));
  };

  const SubmitButton = ({ formType }) => (
    <View style={{ marginTop: 15, width: '50%', marginLeft: '25%' }}>
      <TouchableOpacity
        onPress={() => handleSubmit(formType)}
        disabled={isSubmitting}
        style={{
          backgroundColor: isSubmitting ? '#aaa' : 'green',
          paddingVertical: 10,
          borderRadius: 5,
          alignItems: 'center',
          flexDirection: 'row',
          justifyContent: 'center',
          gap: 8,
        }}>
        {isSubmitting ? (
          <>
            <ActivityIndicator size="small" color="#fff" />
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>{SUBMITTING}</Text>
          </>
        ) : (
          <Text style={{ color: '#fff', fontWeight: 'bold' }}>{SUBMIT}</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  return (
    <ScrollView style={styles.container}>
      {showDropdown && (
        <SelectDropdown
          data={fieldActivities}
          onSelect={handleDropdownSelect}
          defaultButtonText={SELECT_FIELD_ACTIVITY}
          buttonTextAfterSelection={selectedItem => selectedItem.label}
          rowTextForSelection={item => item.label}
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
              <Text style={{ color: 'black', paddingLeft: 7, fontSize: 16 }}>
                {fieldActivities.find(item => item.value === selectedForm)?.label ||
                  SELECT_FIELD_ACTIVITY}
              </Text>
            </View>
          )}
          dropdownStyle={styles.dropdown1DropdownStyle}
          rowStyle={styles.dropdown1RowStyle}
          rowTextStyle={styles.dropdown1RowTxtStyle}
          renderCustomizedRowChild={item => (
            <View>
              <Text>{item.label}</Text>
            </View>
          )}
        />
      )}

      {/* ===================== VET CAMP FORM ===================== */}
      {selectedForm === VETERINARY_CAMP.value && (
        <View style={styles.formContainer}>
          <SelectDropdown
            data={clusterNames}
            onSelect={selectedItem => {
              setSelectedCluster(selectedItem);
              handleVetFormChange('cluster', selectedItem.title);
            }}
            defaultButtonText={SELECT_CLUSTER}
            buttonStyle={{
              width: '100%',
              backgroundColor: 'white',
              borderWidth: 1,
              borderColor: vetFormData?.cluster ? 'lightgreen' : 'red',
              borderRadius: 5,
            }}
            buttonTextStyle={{ textAlign: 'left', color: '#444', fontSize: 16 }}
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
          <View style={{ marginTop: 10, marginBottom: 5 }}>
            <SelectDropdown
              data={districtNames}
              onSelect={selectedItem => {
                setSelectedDistrict(selectedItem);
                handleVetFormChange('district', selectedItem.title);
              }}
              defaultButtonText={SELECT_DISTRICT}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: vetFormData?.district ? 'lightgreen' : 'red',
                borderRadius: 5,
              }}
              buttonTextStyle={{ textAlign: 'left', color: '#444', fontSize: 16 }}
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
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor={vetFormData?.village ? 'lightgreen' : 'red'}
            style={styles.input}
            label={VILLAGE_NAME}
            value={vetFormData.village}
            onChangeText={text => handleVetFormChange('village', text)}
          />
          <View style={{ marginBottom: 10 }}>
            <SelectDropdown
              data={dairyIndustries}
              onSelect={selectedItem => {
                vetFormData.di_id = selectedItem.id;
                vetFormData.company_name = selectedItem.company_name;
              }}
              defaultButtonText={SELECT_DAIRY_INDUSTRIES}
              buttonTextAfterSelection={selectedItem => selectedItem.company_name}
              rowTextForSelection={item => item.company_name}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: vetFormData?.di_id ? 'lightgreen' : 'red',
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
                  <Text style={{ color: vetFormData.di_id ? 'black' : '#444', fontSize: 16 }}>
                    {dairyIndustries.find(e => e.id === vetFormData?.di_id)?.company_name ||
                      SELECT_DAIRY_INDUSTRIES}
                  </Text>
                </View>
              )}
              dropdownStyle={styles.dropdown1DropdownStyle}
              rowStyle={styles.dropdown1RowStyle}
              rowTextStyle={styles.dropdown1RowTxtStyle}
            />
          </View>
          <Pressable onPress={() => setVetDatePickerVisibility(true)}>
            <TextInput
              mode="outlined"
              label={ACTIVITY_DATE}
              value={vetFormData.activityDate}
              editable={false}
              pointerEvents="none"
              outlineColor={vetFormData?.activityDate ? 'lightgreen' : 'red'}
              activeOutlineColor="green"
              style={styles.input}
            />
          </Pressable>
          <DateTimePickerModal
            isVisible={isVetDatePickerVisible}
            mode="date"
            date={vetFormData.activityDate ? new Date(vetFormData.activityDate) : new Date()}
            onConfirm={handleConfirm}
            onCancel={() => setVetDatePickerVisibility(false)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={DOCTOR_NAME}
            keyboardType="default"
            value={vetFormData.doctor}
            onChangeText={text => handleVetFormChange('doctor', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={FARMERS_BENEFITED}
            keyboardType="numeric"
            value={vetFormData.farmers}
            onChangeText={text => handleVetFormChange('farmers', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={ANIMALS_BENEFITED}
            keyboardType="numeric"
            value={vetFormData.animals}
            onChangeText={text => handleVetFormChange('animals', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={ANIMALS_DEWORMED}
            keyboardType="numeric"
            value={vetFormData.dewormed}
            onChangeText={text => handleVetFormChange('dewormed', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={PREGNANCY_DIAGNOSIS}
            keyboardType="numeric"
            value={vetFormData.pregnancy}
            onChangeText={text => handleVetFormChange('pregnancy', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={ARTIFICIAL_INSEMINATION}
            keyboardType="numeric"
            value={vetFormData.ai}
            onChangeText={text => handleVetFormChange('ai', text)}
          />
          <View style={{ borderRadius: 10, marginTop: 10 }}>
            <MultiSelect
              items={diseases}
              uniqueKey="id"
              onSelectedItemsChange={items => setSelectedDiseases(items)}
              selectedItems={selectedDiseases}
              selectText={`   ${DISEASES_TREATED}`}
              tagRemoveIconColor="red"
              tagBorderColor="lightgreen"
              tagTextColor="green"
              selectedItemTextColor="green"
              selectedItemIconColor="black"
              itemTextColor="#000"
              displayKey="name"
              hideTags={true}
              hideSearch={true}
              hideSubmitButton={true}
              styleDropdownMenuSubsection={styles.dropdown}
              accessibilityLabel={DISEASES_TREATED}
            />
            {selectedDiseases.length !== 0 && (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  borderWidth: 1,
                  borderColor: 'green',
                  borderRadius: 10,
                  padding: 15,
                }}>
                {selectedDiseases.map(id => {
                  const disease = diseases.find(d => d.id === id);
                  return (
                    <Chip
                      key={id}
                      style={{
                        backgroundColor: 'white',
                        borderColor: 'green',
                        marginRight: 5,
                        marginBottom: 5,
                        borderRadius: 20,
                        borderWidth: 2,
                      }}>
                      {disease?.name}
                    </Chip>
                  );
                })}
              </View>
            )}
            {diseases.find(d => d.name === 'Others')?.id &&
              selectedDiseases.includes(diseases.find(d => d.name === 'Others').id) && (
                <TextInput
                  mode="outlined"
                  activeOutlineColor="green"
                  outlineColor={vetFormData.otherDiseases ? 'lightgreen' : 'red'}
                  style={{ marginTop: 10, padding: 10 }}
                  label={SPECIFY_OTHER_DISEASES}
                  value={vetFormData.otherDiseases}
                  onChangeText={text => handleVetFormChange('otherDiseases', text)}
                  accessibilityLabel={SPECIFY_OTHER_DISEASES}
                />
              )}
          </View>
          <Text
            style={{
              fontSize: 17,
              textAlign: 'left',
              marginLeft: 10,
              fontWeight: '500',
              marginTop: 15,
            }}>
            {PHOTOS_VET_CAMP}
          </Text>
          <View style={styles.containerImg}>
            <TouchableOpacity style={[styles.activeButton]} onPress={handleMultiImageUpload}>
              <Text style={{ color: '#fff' }}>{UPLOAD}</Text>
            </TouchableOpacity>
          </View>
          {images.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {images.map((image, index) => (
                <View key={index} style={{ margin: 5 }}>
                  <Image style={{ width: 80, height: 80 }} source={{ uri: image.uri }} />
                  <TouchableOpacity
                    style={{
                      position: 'absolute',
                      top: -8,
                      right: -10,
                      backgroundColor: '#fff',
                      borderRadius: 15,
                    }}
                    onPress={() => removeMorePrescrib(index)}>
                    <AntDesign name="closecircle" size={20} color="red" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
          <SubmitButton formType={VETERINARY_CAMP.value} />
        </View>
      )}

      {/* ===================== DAIRY TRAINING FORM ===================== */}
      {selectedForm === DAIRY_FARMERS_TRAININGS.value && (
        <View style={styles.formContainer}>
          <SelectDropdown
            data={clusterNames}
            onSelect={selectedItem => {
              setSelectedCluster(selectedItem);
              handleDairyFormChange('cluster', selectedItem.title);
            }}
            defaultButtonText={SELECT_CLUSTER}
            buttonStyle={{
              width: '100%',
              backgroundColor: 'white',
              borderWidth: 1,
              borderColor: dairyFormData?.cluster ? 'lightgreen' : 'red',
              borderRadius: 5,
            }}
            buttonTextStyle={{ textAlign: 'left', color: '#444', fontSize: 16 }}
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
                handleDairyFormChange('district', selectedItem.title);
              }}
              defaultButtonText={SELECT_DISTRICT}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: dairyFormData?.district ? 'lightgreen' : 'red',
                borderRadius: 5,
              }}
              buttonTextStyle={{ textAlign: 'left', color: '#444', fontSize: 16 }}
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
                dairyFormData.di_id = selectedItem.id;
                dairyFormData.company_name = selectedItem.company_name;
              }}
              defaultButtonText={SELECT_DAIRY_INDUSTRIES}
              buttonTextAfterSelection={selectedItem => selectedItem.company_name}
              rowTextForSelection={item => item.company_name}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: dairyFormData?.di_id ? 'lightgreen' : 'red',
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
                  <Text style={{ color: dairyFormData.di_id ? 'black' : '#444', fontSize: 16 }}>
                    {dairyIndustries.find(e => e.id === dairyFormData?.di_id)?.company_name ||
                      SELECT_DAIRY_INDUSTRIES}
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
            outlineColor={dairyFormData?.village ? 'lightgreen' : 'red'}
            style={styles.input}
            label={VILLAGE_NAME}
            value={dairyFormData.village}
            onChangeText={text => handleDairyFormChange('village', text)}
          />
          <Pressable onPress={() => setDairyDatePickerVisibility(true)}>
            <TextInput
              mode="outlined"
              label={ACTIVITY_DATE}
              value={dairyFormData.activityDate}
              editable={false}
              pointerEvents="none"
              outlineColor={dairyFormData?.activityDate ? 'lightgreen' : 'red'}
              activeOutlineColor="green"
              style={styles.input}
            />
          </Pressable>
          <DateTimePickerModal
            isVisible={isDairyDatePickerVisible}
            mode="date"
            date={dairyFormData.activityDate ? new Date(dairyFormData.activityDate) : new Date()}
            onConfirm={handleConfirmdairyFormData}
            onCancel={() => setDairyDatePickerVisibility(false)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={EXPERT_DOCTOR_NAME}
            keyboardType="default"
            value={dairyFormData.doctor}
            onChangeText={text => handleDairyFormChange('doctor', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={FARMERS_ATTENDED}
            keyboardType="numeric"
            value={dairyFormData.farmers}
            onChangeText={text => handleDairyFormChange('farmers', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={TOPIC_COVERED}
            multiline
            value={dairyFormData.topic}
            onChangeText={text => handleDairyFormChange('topic', text)}
          />
          <Text
            style={{
              fontSize: 17,
              textAlign: 'left',
              marginLeft: 7,
              fontWeight: '500',
              marginTop: 10,
            }}>
            {PHOTOS_FARMERS_TRAINING}
          </Text>
          <View style={styles.containerImg}>
            <TouchableOpacity style={[styles.activeButton]} onPress={handleMultiImageUpload}>
              <Text style={{ color: '#fff' }}>{UPLOAD}</Text>
            </TouchableOpacity>
          </View>
          {images.length > 0 && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {images.map((image, index) => (
                <View key={index} style={{ margin: 5 }}>
                  <Image style={{ width: 80, height: 80 }} source={{ uri: image.uri }} />
                  <TouchableOpacity
                    style={{
                      position: 'absolute',
                      top: -8,
                      right: -10,
                      backgroundColor: '#fff',
                      borderRadius: 15,
                    }}
                    onPress={() => removeMorePrescrib(index)}>
                    <AntDesign name="closecircle" size={20} color="red" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
          <SubmitButton formType={DAIRY_FARMERS_TRAININGS.value} />
        </View>
      )}

      {/* ===================== CLINICAL TRIAL FORM ===================== */}
      {selectedForm === CLINICAL_TRIAL.value && (
        <View style={styles.formContainer}>
          <SelectDropdown
            data={clusterNames}
            onSelect={selectedItem => {
              setSelectedCluster(selectedItem);
              handleTrialFormChange('cluster', selectedItem.title);
            }}
            defaultButtonText={SELECT_CLUSTER}
            buttonStyle={{
              width: '100%',
              backgroundColor: 'white',
              borderWidth: 1,
              borderColor: trialFormData?.cluster ? 'lightgreen' : 'red',
              borderRadius: 5,
            }}
            buttonTextStyle={{ textAlign: 'left', color: '#444', fontSize: 16 }}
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
          <View style={{ marginTop: 10, marginBottom: 5 }}>
            <SelectDropdown
              data={districtNames}
              onSelect={selectedItem => {
                setSelectedDistrict(selectedItem);
                handleTrialFormChange('district', selectedItem.title);
              }}
              defaultButtonText={SELECT_DISTRICT}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: trialFormData?.district ? 'lightgreen' : 'red',
                borderRadius: 5,
              }}
              buttonTextStyle={{ textAlign: 'left', color: '#444', fontSize: 16 }}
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
                trialFormData.di_id = selectedItem.id;
                trialFormData.company_name = selectedItem.company_name;
              }}
              defaultButtonText={SELECT_DAIRY_INDUSTRIES}
              buttonTextAfterSelection={selectedItem => selectedItem.company_name}
              rowTextForSelection={item => item.company_name}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: trialFormData?.di_id ? 'lightgreen' : 'red',
                borderRadius: 5,
                marginTop: 5,
              }}
              buttonTextStyle={{ textAlign: 'left', color: '#444', fontSize: 16 }}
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
                  <Text style={{ color: trialFormData.di_id ? 'black' : '#444', fontSize: 16 }}>
                    {dairyIndustries.find(e => e.id === trialFormData?.di_id)?.company_name ||
                      SELECT_DAIRY_INDUSTRIES}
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
            outlineColor={trialFormData?.village ? 'lightgreen' : 'red'}
            style={styles.input}
            label={VILLAGE_NAME}
            value={trialFormData.village}
            onChangeText={text => handleTrialFormChange('village', text)}
          />
          <View style={{ marginBottom: 10 }}>
            <Pressable onPress={() => setTrialDatePickerVisibility(true)}>
              <TextInput
                mode="outlined"
                label={ACTIVITY_DATE}
                value={trialFormData.activityDate}
                editable={false}
                pointerEvents="none"
                outlineColor={trialFormData?.activityDate ? 'lightgreen' : 'red'}
                activeOutlineColor="green"
                style={styles.input}
              />
            </Pressable>
            <DateTimePickerModal
              isVisible={isTrialDatePickerVisible}
              mode="date"
              date={trialFormData.activityDate ? new Date(trialFormData.activityDate) : new Date()}
              onConfirm={handleConfirmtrialFormData}
              onCancel={() => setTrialDatePickerVisibility(false)}
            />
          </View>
          <View style={{ marginTop: -10 }}>
            <SelectDropdown
              data={cattleItems}
              onSelect={selectedItem => {
                handleTrialFormChange('cattle_type', selectedItem.category);
              }}
              defaultButtonText={SELECT_CATTLE_TYPE}
              buttonTextAfterSelection={selectedItem => selectedItem.category}
              rowTextForSelection={item => item.category}
              renderCustomizedButtonChild={() => (
                <View>
                  <Text style={{ color: 'black', paddingLeft: 7 }}>
                    {trialFormData.cattle_type || SELECT_CATTLE_TYPE}
                  </Text>
                </View>
              )}
              buttonStyle={{
                width: '100%',
                backgroundColor: 'white',
                borderWidth: 1,
                borderColor: trialFormData?.cattle_type ? 'lightgreen' : 'red',
                borderRadius: 5,
                marginTop: 5,
              }}
              buttonTextStyle={{ textAlign: 'left', color: '#444', fontSize: 16 }}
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
          <View style={{ borderRadius: 5, marginTop: 15 }}>
            <MultiSelect
              items={diseases}
              uniqueKey="id"
              onSelectedItemsChange={items => setSelectedDiseases(items)}
              selectedItems={selectedDiseases}
              selectText={`    ${DISEASES_TREATED_TRIAL}`}
              tagRemoveIconColor="red"
              tagBorderColor="green"
              tagTextColor="green"
              selectedItemTextColor="green"
              selectedItemIconColor="black"
              itemTextColor="#000"
              displayKey="name"
              hideTags={true}
              hideSearch={true}
              hideSubmitButton={true}
              styleDropdownMenuSubsection={styles.dropdown}
              accessibilityLabel={DISEASES_TREATED_TRIAL}
            />
            {selectedDiseases.length !== 0 && (
              <View
                style={{
                  flexDirection: 'row',
                  flexWrap: 'wrap',
                  borderWidth: 1,
                  borderColor: 'green',
                  borderRadius: 10,
                  padding: 15,
                }}>
                {selectedDiseases.map(id => {
                  const disease = diseases.find(d => d.id === id);
                  return (
                    <Chip
                      key={id}
                      style={{
                        backgroundColor: 'white',
                        borderColor: 'green',
                        marginRight: 5,
                        marginBottom: 5,
                        borderRadius: 20,
                        borderWidth: 2,
                      }}>
                      {disease?.name}
                    </Chip>
                  );
                })}
              </View>
            )}
            {diseases.find(d => d.name === 'Others')?.id &&
              selectedDiseases.includes(diseases.find(d => d.name === 'Others').id) && (
                <TextInput
                  mode="outlined"
                  activeOutlineColor="green"
                  outlineColor={trialFormData.disease ? 'lightgreen' : 'red'}
                  style={{ marginTop: 10, padding: 10 }}
                  label={SPECIFY_OTHER_DISEASES}
                  value={trialFormData.disease}
                  onChangeText={text => handleTrialFormChange('disease', text)}
                  accessibilityLabel={SPECIFY_OTHER_DISEASES}
                />
              )}
          </View>
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={PRODUCT_SAMPLES}
            value={trialFormData.product}
            onChangeText={text => handleTrialFormChange('product', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={DAYS_TREATED}
            keyboardType="numeric"
            value={trialFormData.daysTreated}
            onChangeText={text => handleTrialFormChange('daysTreated', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={OUTCOME}
            value={trialFormData.outcome}
            onChangeText={text => handleTrialFormChange('outcome', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={MILK_PRODUCTION}
            keyboardType="numeric"
            value={trialFormData.milkProduction}
            onChangeText={text => handleTrialFormChange('milkProduction', text)}
          />
          <TextInput
            mode="outlined"
            activeOutlineColor="green"
            outlineColor="lightgreen"
            style={styles.input}
            label={TREATMENT_COST}
            keyboardType="numeric"
            value={trialFormData.treatmentCost}
            onChangeText={text => handleTrialFormChange('treatmentCost', text)}
          />
          <Text
            style={{
              fontSize: 17,
              textAlign: 'left',
              marginLeft: 10,
              fontWeight: '500',
            }}>
            {PHOTOS_TREATED_ANIMAL}
          </Text>
          <View style={styles.IMG}>
            {['before', 'during', 'after'].map(stage => {
              const isBefore = stage === 'before';
              const isDisabled = !isBefore;
              return (
                <View key={stage} style={styles.card}>
                  <TouchableOpacity
                    style={[
                      styles.uploadButton,
                      isBefore ? styles.activeButton : styles.disabledButton,
                    ]}
                    disabled={isDisabled}
                    onPress={() => !isDisabled && handleUploadPhoto(stage)}>
                    <Text style={styles.buttonText}>
                      {stage.charAt(0).toUpperCase() + stage.slice(1)}
                    </Text>
                  </TouchableOpacity>
                  {photos.find(p => p.stage === stage) && (
                    <View style={styles.imageWrapper}>
                      <TouchableOpacity onPress={() => handleUploadPhoto(stage)}>
                        <Image
                          source={{ uri: photos.find(p => p.stage === stage).uri }}
                          style={styles.image}
                          resizeMode="contain"
                        />
                        <View style={styles.overlayIcon}>
                          <Icon name="edit" size={24} color="#fff" />
                        </View>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
          <SubmitButton formType={CLINICAL_TRIAL.value} />
        </View>
      )}
    </ScrollView>
  );
};

export default AddFieldForm;