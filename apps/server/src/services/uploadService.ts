import { PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

import { getS3Client, getS3BucketName } from '../config/s3';

export class UploadService {
  async generateSignedUrl(
    key: string,
    contentType: string,
    expiresIn: number = 3600
  ): Promise<string> {
    const s3Client = getS3Client();
    const bucketName = getS3BucketName();

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      ContentType: contentType,
    });

    const signedUrl = await getSignedUrl(s3Client, command, {
      expiresIn,
    });

    return signedUrl;
  }

  generateS3Key(userId: string, fileType: 'avatar' | 'resume'): string {
    const timestamp = Date.now();
    return `${userId}/${fileType}-${timestamp}`;
  }
}
