import multer from 'multer';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

export const config = {
  api: {
    bodyParser: false
  }
};

const FIRESTORE_DOC_URL =
  'https://firestore.googleapis.com/v1/projects/gen-lang-client-0699366457/databases/ai-studio-topbuildconstruc-b3366507-8c39-4e74-b827-62bdf97eb40e/documents/site_content/main';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }
});

function runMulter(req: any, res: any): Promise<void> {
  return new Promise((resolve, reject) => {
    upload.single('file')(req, res, (err: any) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

const IMAGE_PRESETS: Record<string, { maxWidth: number; maxHeight: number; quality: number; prefix: string }> = {
  hero: { maxWidth: 1920, maxHeight: 1080, quality: 85, prefix: 'hero' },
  thumbnail: { maxWidth: 1000, maxHeight: 650, quality: 80, prefix: 'thumb' },
  gallery: { maxWidth: 1500, maxHeight: 1000, quality: 85, prefix: 'gallery' },
  detail: { maxWidth: 1500, maxHeight: 1000, quality: 85, prefix: 'gallery' },
  service: { maxWidth: 1200, maxHeight: 800, quality: 82, prefix: 'service' },
  industry: { maxWidth: 1200, maxHeight: 800, quality: 82, prefix: 'industry' },
  leader: { maxWidth: 800, maxHeight: 1000, quality: 85, prefix: 'leader' },
  logo: { maxWidth: 800, maxHeight: 400, quality: 95, prefix: 'logo' },
  general: { maxWidth: 1400, maxHeight: 900, quality: 82, prefix: 'opt' }
};

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    await runMulter(req, res);
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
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
      // ignore
    }

    bucket = bucket || 'topbuild-images';
    const DEFAULT_PUBLIC_R2_BASE = 'https://pub-7f3d7d5fcae84e60a5360a32d7435de9.r2.dev';
    const rawDomain = (publicDomain || '').trim().replace(/\/+$/, '');
    const cleanDomain =
      !rawDomain ||
      rawDomain === 'topbuildgroup.ca' ||
      rawDomain === 'https://topbuildgroup.ca' ||
      rawDomain === 'http://topbuildgroup.ca' ||
      rawDomain === 'https://cdn.topbuildgroup.ca'
        ? DEFAULT_PUBLIC_R2_BASE
        : rawDomain.startsWith('http')
          ? rawDomain
          : `https://${rawDomain}`;

    if (!accountId || !accessKeyId || !secretAccessKey) {
      return res.status(500).json({ error: 'Cloudflare R2 credentials are not configured.' });
    }

    const imageType = (req.body?.imageType as string) || 'general';
    const preset = IMAGE_PRESETS[imageType] || IMAGE_PRESETS.general;
    const originalName = req.file.originalname || 'image';
    const baseName = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
    const cleanBaseName = baseName.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase() || 'img';

    let finalBuffer: Buffer = req.file.buffer;
    let finalMimeType: string = req.file.mimetype || 'image/png';
    let fileExtension = originalName.split('.').pop()?.toLowerCase() || 'png';
    let dimensions: { width?: number; height?: number } = {};

    const isSvg = req.file.mimetype === 'image/svg+xml' || originalName.toLowerCase().endsWith('.svg');
    if (isSvg) {
      finalMimeType = 'image/svg+xml';
      fileExtension = 'svg';
    } else {
      try {
        const sharpMod = await import('sharp');
        const sharpFn = sharpMod.default;
        const isPng = req.file.mimetype === 'image/png' || originalName.toLowerCase().endsWith('.png');
        if (imageType === 'logo' && isPng) {
          finalBuffer = await sharpFn(req.file.buffer)
            .rotate()
            .resize({ width: preset.maxWidth, height: preset.maxHeight, fit: 'inside', withoutEnlargement: true })
            .png({ quality: 95, compressionLevel: 7 })
            .toBuffer();
          finalMimeType = 'image/png';
          fileExtension = 'png';
        } else {
          finalBuffer = await sharpFn(req.file.buffer)
            .rotate()
            .resize({ width: preset.maxWidth, height: preset.maxHeight, fit: 'inside', withoutEnlargement: true })
            .webp({ quality: preset.quality, effort: 4 })
            .toBuffer();
          finalMimeType = 'image/webp';
          fileExtension = 'webp';
        }
        const meta = await sharpFn(finalBuffer).metadata();
        dimensions = { width: meta.width, height: meta.height };
      } catch {
        // fallback to original buffer if sharp is unavailable
      }
    }

    const fileName = `${preset.prefix}-${Date.now()}-${cleanBaseName}.${fileExtension}`;
    const finalKey = `projects/${fileName}`;

    const client = new S3Client({
      region: 'auto',
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId, secretAccessKey }
    });

    await client.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: finalKey,
        Body: finalBuffer,
        ContentType: finalMimeType
      })
    );

    const finalUrl = `${cleanDomain}/${finalKey}`;
    const originalSize = req.file.size || finalBuffer.length;
    const optimizedSize = finalBuffer.length;
    const savedPercent = originalSize > 0 ? Math.max(0, Math.round((1 - optimizedSize / originalSize) * 100)) : 0;

    return res.status(200).json({
      success: true,
      storage: 'cloudflare_r2',
      url: finalUrl,
      key: finalKey,
      originalSize,
      optimizedSize,
      savedPercent,
      dimensions,
      mimeType: finalMimeType,
      presetApplied: imageType
    });
  } catch (error: any) {
    return res.status(500).json({
      error: 'Failed to process and upload image',
      details: error?.message || String(error)
    });
  }
}
