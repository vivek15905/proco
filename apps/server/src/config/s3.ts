import { S3Client } from '@aws-sdk/client-s3';
import { getEnv, requireEnv } from '@monorepo/config';

let s3Client: S3Client | null = null;

export function initializeS3(): S3Client {
  if (s3Client) {
    return s3Client;
  }

  const region = requireEnv('AWS_REGION');
  const accessKeyId = requireEnv('AWS_ACCESS_KEY_ID');
  const secretAccessKey = requireEnv('AWS_SECRET_ACCESS_KEY');
  const endpoint = getEnv('AWS_S3_ENDPOINT');

  const config: any = {
    region,
    credentials: {
      accessKeyId,
      secretAccessKey,
    },
  };

  if (endpoint) {
    config.endpoint = endpoint;
    config.forcePathStyle = true;
  }

  s3Client = new S3Client(config);
  return s3Client;
}

export function getS3Client(): S3Client {
  if (!s3Client) {
    return initializeS3();
  }
  return s3Client;
}

export function getS3BucketName(): string {
  return requireEnv('AWS_S3_BUCKET');
}

export function getS3Region(): string {
  return requireEnv('AWS_REGION');
}
