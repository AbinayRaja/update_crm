import AWS from 'aws-sdk';
import fs from 'react-native-fs';
import { Buffer } from 'buffer';
import env from '../config/environment';

const uploadImageOnS3 = async (file: any, folderName: string) => {
  try {
    if (!file?.uri) {
      throw new Error('File uri missing');
    }

    const s3 = new AWS.S3({
      accessKeyId: env.awsAccessKey,
      secretAccessKey: env.secretAccessKey,
      region: env.awsRegion,
    });

    const base64 = await fs.readFile(file.uri, 'base64');
    const buffer = Buffer.from(base64, 'base64');

    const key = `${env.environment}/${env.mediaFolder}/${folderName}/${Date.now()}_${file.name}`;

    const params = {
      Bucket: env.awsBucket,
      Key: key,
      Body: buffer,
      ContentType: file.type,
      ACL: 'public-read',
    };

    const res = await s3.upload(params).promise();
    return res.Location;
  } catch (err) {
    throw err;
  }
};

export default uploadImageOnS3;
