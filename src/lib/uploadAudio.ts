import AWS from 'aws-sdk';
import Base64Binary from 'base64-arraybuffer';
import env from '../config/environment';

const uploadAudio = async (fileContent: any,type:any) => {
    const arrayBuffer = Base64Binary.decode(fileContent);
    const contentDeposition = 'inline;filename="' + Date.now() + '"';
    return new Promise(async (resolve, reject) => {
    const s3bucket = new AWS.S3({
      accessKeyId: env.awsAccessKey,
      secretAccessKey: env.secretAccessKey,
      Bucket: env.awsBucket,
      signatureVersion: 'v4',
    });

    s3bucket.createBucket(() => {
      const params = {
        Bucket: env.awsBucket,
        Key: String(Date.now()),
        Body: arrayBuffer,
        ContentDisposition: contentDeposition,
        ContentType: type,
      };
      s3bucket.upload(params, (err: any, data: any) => {
        if (err) {
          reject(err);
        } else {
        resolve(data.Location)
        }
      });
    });
})
}

export default uploadAudio;
