import { S3Client, ListObjectsV2Command } from '@aws-sdk/client-s3';

const FIRESTORE_DOC_URL =
  'https://firestore.googleapis.com/v1/projects/gen-lang-client-0699366457/databases/ai-studio-topbuildconstruc-b3366507-8c39-4e74-b827-62bdf97eb40e/documents/site_content/main';

const DEFAULT_PUBLIC_R2_BASE = 'https://pub-7f3d7d5fcae84e60a5360a32d7435de9.r2.dev';

function resolveRenderableR2Base(rawDomain: string): string {
  const clean = (rawDomain || '').trim().replace(/\/+$/, '');
  if (!clean) return DEFAULT_PUBLIC_R2_BASE;
  if (
    clean === 'topbuildgroup.ca' ||
    clean === 'https://topbuildgroup.ca' ||
    clean === 'http://topbuildgroup.ca' ||
    clean === 'https://cdn.topbuildgroup.ca'
  ) {
    return DEFAULT_PUBLIC_R2_BASE;
  }
  return clean.startsWith('http') ? clean : `https://${clean}`;
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID || '';
  let accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || process.env.CLOUDFLARE_ACCESS_KEY_ID || '';
  let secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || process.env.CLOUDFLARE_SECRET_ACCESS_KEY || '';
  let bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME || process.env.CLOUDFLARE_BUCKET_NAME || '';
  let publicDomain = process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || process.env.CLOUDFLARE_PUBLIC_DOMAIN || '';

  try {
    const docRes = await fetch(FIRESTORE_DOC_URL);
    if (docRes.ok) {
      const data: any = await docRes.json();
      const sFields = data?.fields?.storageSettings?.mapValue?.fields;
      if (sFields) {
        if (!accountId && sFields.cloudflareAccountId?.stringValue && sFields.cloudflareAccountId.stringValue !== 'cloudflare-account-id') {
          accountId = sFields.cloudflareAccountId.stringValue;
        }
        if (!accessKeyId && sFields.cloudflareAccessKeyId?.stringValue) accessKeyId = sFields.cloudflareAccessKeyId.stringValue;
        if (!secretAccessKey && sFields.cloudflareSecretAccessKey?.stringValue) secretAccessKey = sFields.cloudflareSecretAccessKey.stringValue;
        if (!bucket && sFields.cloudflareBucketName?.stringValue) bucket = sFields.cloudflareBucketName.stringValue;
        if (!publicDomain && sFields.cloudflareR2Domain?.stringValue) publicDomain = sFields.cloudflareR2Domain.stringValue;
      }
    }
  } catch {
    // ignore fallback errors
  }

  bucket = bucket || 'topbuild-images';
  const baseUrl = resolveRenderableR2Base(publicDomain);

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return res.status(200).json({
      success: false,
      configured: false,
      bucket,
      publicDomain: baseUrl,
      files: [],
      error: 'Cloudflare R2 자격 증명이 설정되지 않았습니다.'
    });
  }

  try {
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey }
    });

    const listed = await client.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        MaxKeys: 200
      })
    );

    const files = (listed.Contents || [])
      .filter((item) => item.Key && !item.Key.startsWith('system/'))
      .sort((a, b) => {
        const ta = a.LastModified ? new Date(a.LastModified).getTime() : 0;
        const tb = b.LastModified ? new Date(b.LastModified).getTime() : 0;
        return tb - ta;
      })
      .map((item) => ({
        key: item.Key as string,
        url: `${baseUrl}/${item.Key}`,
        size: item.Size || 0,
        lastModified: item.LastModified ? item.LastModified.toISOString() : null
      }));

    return res.status(200).json({
      success: true,
      configured: true,
      bucket,
      publicDomain: baseUrl,
      files
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      configured: true,
      bucket,
      publicDomain: baseUrl,
      files: [],
      error: err?.message || 'Failed to list Cloudflare R2 objects'
    });
  }
}
