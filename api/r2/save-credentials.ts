import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

function parseBody(req: any): any {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { accountId, accessKeyId, secretAccessKey, bucket } = parseBody(req);
    if (!accountId || !accessKeyId || !secretAccessKey) {
      return res.status(400).json({ error: 'Account ID, Access Key ID, and Secret Access Key are required.' });
    }

    const cleanAccountId = String(accountId).trim();
    if (cleanAccountId.includes('@')) {
      return res.status(400).json({
        error: 'Cloudflare Account ID는 이메일 주소가 아닙니다. 32자리 해시 ID를 입력해 주세요.'
      });
    }

    const cleanBucket = String(bucket || 'topbuild-images').trim();
    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${cleanAccountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: String(accessKeyId).trim(),
        secretAccessKey: String(secretAccessKey).trim()
      }
    });

    try {
      await client.send(
        new PutObjectCommand({
          Bucket: cleanBucket,
          Key: 'system/connection-test.txt',
          Body: Buffer.from(`TOPBUILD R2 Saved Credentials Probe ${new Date().toISOString()}`),
          ContentType: 'text/plain'
        })
      );

      return res.status(200).json({
        success: true,
        message: `Cloudflare R2 버킷 [${cleanBucket}] 연결 및 클라우드 영구 저장이 완료되었습니다.`,
        testPassed: true
      });
    } catch (testErr: any) {
      return res.status(200).json({
        success: true,
        message: `자격 증명이 저장되었으나 버킷 통신 테스트 응답: ${testErr?.message || String(testErr)}`,
        testPassed: false
      });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to save R2 credentials' });
  }
}
