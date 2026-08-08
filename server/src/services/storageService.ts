import fs from 'fs';
import path from 'path';
import { Storage } from '@google-cloud/storage';
import { env } from '../config/env';

const LOCAL_STORAGE_DIR = path.join(__dirname, '..', '..', 'storage', 'reports');

const isGcsConfigured = Boolean(env.gcsBucket);
const gcs = isGcsConfigured ? new Storage() : null;

if (!isGcsConfigured) {
  fs.mkdirSync(LOCAL_STORAGE_DIR, { recursive: true });
}

/**
 * Persists a generated PDF report. Uses Google Cloud Storage when
 * GCS_BUCKET is configured; otherwise falls back to local disk so the
 * platform runs end-to-end without cloud credentials in development.
 */
export async function storeReportPdf(fileName: string, buffer: Buffer): Promise<string> {
  if (isGcsConfigured && gcs) {
    const bucket = gcs.bucket(env.gcsBucket);
    const file = bucket.file(`reports/${fileName}`);
    await file.save(buffer, { contentType: 'application/pdf' });
    return `gs://${env.gcsBucket}/reports/${fileName}`;
  }

  const filePath = path.join(LOCAL_STORAGE_DIR, fileName);
  fs.writeFileSync(filePath, buffer);
  return filePath;
}

export async function readReportPdf(filePath: string): Promise<Buffer> {
  if (filePath.startsWith('gs://') && gcs) {
    const withoutScheme = filePath.replace('gs://', '');
    const [bucketName, ...objectParts] = withoutScheme.split('/');
    const [buffer] = await gcs.bucket(bucketName).file(objectParts.join('/')).download();
    return buffer;
  }

  return fs.promises.readFile(filePath);
}
