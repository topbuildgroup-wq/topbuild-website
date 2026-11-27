import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

const FIRESTORE_DOC_URL =
  'https://firestore.googleapis.com/v1/projects/gen-lang-client-0699366457/databases/ai-studio-topbuildconstruc-b3366507-8c39-4e74-b827-62bdf97eb40e/documents/site_content/main';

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
  publicDomain = publicDomain || 'https://pub-7f3d7d5fcae84e60a5360a32d7435de9.r2.dev';

  const isConfigured = Boolean(accountId && accessKeyId && secretAccessKey);
  let testConnection = { success: false, message: 'R2 환경 변수 또는 클라우드 설정이 입력되지 않았습니다.' };

  if (isConfigured) {
    try {
      const client = new S3Client({
        region: 'auto',
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: { accessKeyId, secretAccessKey }
      });

      await client.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key: 'system/connection-test.txt',
          Body: Buffer.from(`TOPBUILD R2 Connection Probe ${new Date().toISOString()}`),
          ContentType: 'text/plain'
        })
      );

      testConnection = {
        success: true,
        message: `Cloudflare R2 버킷 [${bucket}]에 성공적으로 연결되었습니다.`
      };
    } catch (err: any) {
      testConnection = {
        success: false,
        message: `R2 버킷 통신 실패: ${err?.message || String(err)}`
      };
    }
  }

  return res.status(200).json({
    configured: isConfigured,
    bucket,
    publicDomain,
    hasAccountId: Boolean(accountId),
    hasAccessKey: Boolean(accessKeyId),
    hasSecretKey: Boolean(secretAccessKey),
    maskedAccountId: accountId ? `${accountId.slice(0, 4)}...${accountId.slice(-4)}` : null,
    maskedAccessKey: accessKeyId ? `${accessKeyId.slice(0, 4)}...${accessKeyId.slice(-4)}` : null,
    testConnection
  });
}
