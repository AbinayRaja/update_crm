import { PermissionsAndroid, Platform, ToastAndroid } from 'react-native';
import { openPicker } from 'react-native-image-crop-picker';
import ImageResizer from 'react-native-image-resizer';

const requestExternalWritePermission = async () => {
  if (Platform.OS === 'android') {
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: 'Access to photos',
          message: 'Our App would like to access your photos on your device',
          buttonNegative: 'Deny',
          buttonPositive: 'Allow',
        },
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        return granted;
      } else {
      }
    } catch (err) {
      console.warn(err);
    }
  } else {
    return true;
  }
};

const convertToWebP = async (imageUri) => {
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
    return {
      uri: resizedImage.uri,
      name: resizedImage.name,
      type: 'image/webp',
    };
  } catch (error) {
    console.error('WebP conversion error:', error);
    ToastAndroid.show('Failed to convert image to WebP', ToastAndroid.SHORT);
    throw error;
  }
};

const uploadMultipleImages = async () => {
  try {
    const isStoragePermitted = await requestExternalWritePermission();
    if (!isStoragePermitted) {
      ToastAndroid.show('Storage permission denied', ToastAndroid.SHORT);
      return [];
    }

    const images = await openPicker({
      multiple: true,
      mediaType: 'photo',
      maxFiles: 5,
      showsSelectedCount: true,
    });

    if (!images || images.length === 0) {
      ToastAndroid.show('No images selected', ToastAndroid.SHORT);
      return [];
    }

    if (images.length > 5) {
      ToastAndroid.show('Maximum of 5 images allowed', ToastAndroid.SHORT);
      return [];
    }

    const resizedImages = await Promise.all(
      images.map(async (img) => await convertToWebP(img.path)),
    );

    ToastAndroid.show('Images processed successfully', ToastAndroid.SHORT);
    return resizedImages;
  } catch (error) {
    if (error.code === 'E_PICKER_CANCELLED') {
      ToastAndroid.show('Image selection cancelled', ToastAndroid.SHORT);
      return [];
    }
    console.error('Image picker error:', error);
    ToastAndroid.show(
      error.message || 'Failed to process images',
      ToastAndroid.SHORT,
    );
    return [];
  }
};

export { uploadMultipleImages };