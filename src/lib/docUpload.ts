import RNFileSelector from 'react-native-file-viewer';
import {docStorage} from '..//screens/secure/home/chat/Chat.action';
import uploadImageOnS3 from './s3-bucket';
import {pick, types} from '@react-native-documents/picker';

const normalizeFile = (file: any) => {
  // RNFileSelector
  if (file.path) {
    return {
      uri: file.path.startsWith('file://') ? file.path : `file://${file.path}`,
      name: file.fileName || `file_${Date.now()}`,
      type: file.type || 'application/octet-stream',
    };
  }

  // DocumentPicker
  if (file.uri) {
    return {
      uri: file.uri,
      name: file.name,
      type: file.type || 'application/octet-stream',
    };
  }

  throw new Error('Invalid file object');
};

const getDocument = () => {
  return new Promise((resolve, reject) => {
    RNFileSelector.Show({
      onCancel: () => {
        reject('cancelled');
      },
      onDone: (path: any) => {
        const splitedPath = path.split('/');
        const fileName = splitedPath[splitedPath.length - 1];
        const result = {
          fileName,
          path,
        };

        resolve(result);
      },
      title: 'Select File',
    });
  });
};

const getDocumentPicker = async () => {
  try {
    const res = await DocumentPicker.pick({
      type: [DocumentPicker.types.allFiles],
    });
    const file = res;

    return {
      uri: file.uri,
      name: file.name,
      type: file.type,
      size: file.size,
    };
  } catch (err) {
    if (DocumentPicker.isCancel(err)) {
      throw 'cancelled';
    }
    throw err;
  }
};

const documentUpload = async (file: any, p0: string) => {
  const normalizedFile = normalizeFile(file);
  return await uploadImageOnS3(normalizedFile, 'documents');
};

export {getDocument, documentUpload, getDocumentPicker};
