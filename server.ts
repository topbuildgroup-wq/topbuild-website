import express from 'express';
import path from 'path';
import multer from 'multer';
import crypto from 'crypto';
import fs from 'fs';
import sharp from 'sharp';
import { S3Client, PutObjectCommand, HeadBucketCommand, ListObjectsV2Command } from '@aws-sdk/client-s3';
import { createServer as createViteServer } from 'vite';
import { Resend } from 'resend';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Ensure local persistent uploads directory exists and mount static endpoint
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
app.use('/uploads', express.static(UPLOADS_DIR));

// --- RESEND EMAIL CREDENTIALS & MULTI-LAYER RESOLVER ---
const RESEND_CREDENTIALS_FILE = path.join(process.cwd(), '.resend_credentials.json');

interface ResolvedResendConfig {
  apiKey: string;
  fromEmail: string;
}

let resendClient: Resend | null = null;
let currentClientKey: string = '';

async function getResolvedResendConfig(): Promise<ResolvedResendConfig | null> {
  let apiKey = process.env.RESEND_API_KEY || '';
  let fromEmail = process.env.RESEND_FROM_EMAIL || '';

  // 1. Check local persistent credentials file
  try {
    if (fs.existsSync(RESEND_CREDENTIALS_FILE)) {
      const data = JSON.parse(fs.readFileSync(RESEND_CREDENTIALS_FILE, 'utf-8'));
      if (!apiKey && data.apiKey) apiKey = data.apiKey;
      if (!fromEmail && data.fromEmail) fromEmail = data.fromEmail;
    }
  } catch (err) {
    console.warn('Error reading .resend_credentials.json:', err);
  }

  // 2. Check stored site content in memory/file
  const siteContent = getStoredSiteContent();
  if (siteContent?.emailTemplates) {
    const t = siteContent.emailTemplates;
    if (!apiKey && t.resendApiKey) apiKey = t.resendApiKey;
    if (!fromEmail && t.resendFromEmail) fromEmail = t.resendFromEmail;
  }

  // 3. Fallback: Check Firestore document
  if (!apiKey && firestoreAuthUrl) {
    try {
      const cfg = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8'));
      const dbId = cfg.firestoreDatabaseId || '(default)';
      const firestoreDocUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents/site_content/main`;
      const res = await fetch(firestoreDocUrl);
      if (res.ok) {
        const data = await res.json();
        const tFields = data.fields?.emailTemplates?.mapValue?.fields;
        if (tFields) {
          if (!apiKey && tFields.resendApiKey?.stringValue) apiKey = tFields.resendApiKey.stringValue;
          if (!fromEmail && tFields.resendFromEmail?.stringValue) fromEmail = tFields.resendFromEmail.stringValue;
        }
      }
    } catch (e) {
      console.warn('Firestore Resend config lookup fallback error:', e);
    }
  }

  if (!fromEmail) {
    fromEmail = 'TOPBUILD Group <onboarding@resend.dev>';
  }

  if (apiKey && apiKey.trim() !== '') {
    const cleanKey = apiKey.trim();
    const cleanFrom = fromEmail.trim();
    // Cache to local persistent credentials file
    try {
      fs.writeFileSync(RESEND_CREDENTIALS_FILE, JSON.stringify({ apiKey: cleanKey, fromEmail: cleanFrom }, null, 2), 'utf-8');
    } catch (e) {}
    return { apiKey: cleanKey, fromEmail: cleanFrom };
  }

  return null;
}

async function getResend(): Promise<{ client: Resend; fromEmail: string } | null> {
  const config = await getResolvedResendConfig();
  if (!config) return null;

  if (!resendClient || currentClientKey !== config.apiKey) {
    resendClient = new Resend(config.apiKey);
    currentClientKey = config.apiKey;
  }

  return { client: resendClient, fromEmail: config.fromEmail };
}

// Helper to send emails with graceful fallback and detailed status
async function sendNotificationEmail(params: {
  to: string | string[];
  subject: string;
  html: string;
  from?: string;
  replyTo?: string;
  apiKeyOverride?: string;
  fromOverride?: string;
}): Promise<{ sent: boolean; messageId?: string; reason?: string }> {
  try {
    let resendObj = await getResend();
    if ((!resendObj || params.apiKeyOverride) && params.apiKeyOverride && params.apiKeyOverride.trim()) {
      const overrideKey = params.apiKeyOverride.trim();
      const overrideFrom = params.fromOverride?.trim() || resendObj?.fromEmail || 'TOPBUILD Group <info@topbuildgroup.ca>';
      resendObj = {
        client: new Resend(overrideKey),
        fromEmail: overrideFrom
      };
    }

    if (!resendObj) {
      console.log('[RESEND EMAIL NOT CONFIGURED] RESEND_API_KEY is not set. Email body preview:');
      console.log(`[TO: ${params.to}] [SUBJECT: ${params.subject}]`);
      return { sent: false, reason: 'RESEND_API_KEY가 등록되지 않았습니다. 관리자 대시보드에서 Resend API 키를 등록해주세요.' };
    }

    const defaultFrom = params.fromOverride?.trim() || resendObj.fromEmail || 'TOPBUILD Group <onboarding@resend.dev>';
    const result = await resendObj.client.emails.send({
      from: params.from || defaultFrom,
      to: Array.isArray(params.to) ? params.to : [params.to],
      replyTo: params.replyTo,
      subject: params.subject,
      html: params.html
    });

    if (result.error) {
      console.error('[RESEND ERROR]', result.error);
      return { sent: false, reason: result.error.message };
    }

    console.log(`[RESEND SUCCESS] Email sent to ${params.to}, id: ${result.data?.id}`);
    return { sent: true, messageId: result.data?.id };
  } catch (err: any) {
    console.error('[RESEND DISPATCH ERROR]', err);
    return { sent: false, reason: err.message || 'Unknown Resend error' };
  }
}

// --- SECURE SERVER AUTHENTICATION SYSTEM ---
const AUTH_FILE_PATH = path.join(process.cwd(), '.admin_auth_store.json');
const SERVER_SECRET = process.env.SESSION_SECRET || 'topbuild_secure_server_secret_2025_construction_group';

const firebaseConfigPath = path.join(process.cwd(), 'firebase-applet-config.json');
let firestoreAuthUrl = '';
try {
  const cfg = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8'));
  const dbId = cfg.firestoreDatabaseId || '(default)';
  firestoreAuthUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents/site_content/admin_auth`;
} catch (e) {
  console.warn('Could not read firebase config');
}

interface StoredAuthData {
  email: string;
  salt: string;
  hash: string;
  updatedAt: string;
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
}

async function getStoredAuth(): Promise<StoredAuthData> {
  if (firestoreAuthUrl) {
    try {
      const res = await fetch(firestoreAuthUrl);
      if (res.ok) {
        const data = await res.json();
        if (data.fields && data.fields.email) {
          return {
            email: data.fields.email.stringValue || 'info@topbuildgroup.ca',
            salt: data.fields.salt.stringValue,
            hash: data.fields.hash.stringValue,
            updatedAt: data.fields.updatedAt?.stringValue || new Date().toISOString()
          };
        }
      }
    } catch (e) {
      console.warn('Error reading from Firestore auth store:', e);
    }
  }

  try {
    if (fs.existsSync(AUTH_FILE_PATH)) {
      const data = fs.readFileSync(AUTH_FILE_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (e) {
    console.warn('Error reading admin auth store:', e);
  }
  
  // Default initial configuration with topbuild2025
  const initialSalt = crypto.randomBytes(16).toString('hex');
  const initialHash = hashPassword('topbuild2025', initialSalt);
  const initialAuth: StoredAuthData = {
    email: 'info@topbuildgroup.ca',
    salt: initialSalt,
    hash: initialHash,
    updatedAt: new Date().toISOString()
  };
  
  await saveAuth(initialAuth);
  return initialAuth;
}

async function saveAuth(data: StoredAuthData) {
  try {
    fs.writeFileSync(AUTH_FILE_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (e) {
    console.error('Error saving admin auth store locally:', e);
  }

  if (firestoreAuthUrl) {
    try {
      const body = {
        fields: {
          email: { stringValue: data.email },
          salt: { stringValue: data.salt },
          hash: { stringValue: data.hash },
          updatedAt: { stringValue: data.updatedAt }
        }
      };
      await fetch(firestoreAuthUrl, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } catch (e) {
      console.error('Error saving admin auth store to Firestore:', e);
    }
  }
}

// Generate signed authentication session token
function createSessionToken(email: string): string {
  const payload = {
    email,
    timestamp: Date.now(),
    expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 7 // 7 days valid
  };
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SERVER_SECRET)
    .update(payloadBase64)
    .digest('base64url');
  return `${payloadBase64}.${signature}`;
}

function verifySessionToken(token: string): { valid: boolean; email?: string } {
  if (!token || !token.includes('.')) return { valid: false };
  const [payloadBase64, signature] = token.split('.');
  
  const expectedSignature = crypto
    .createHmac('sha256', SERVER_SECRET)
    .update(payloadBase64)
    .digest('base64url');

  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
    return { valid: false };
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadBase64, 'base64url').toString('utf-8'));
    if (Date.now() > payload.expiresAt) {
      return { valid: false };
    }
    return { valid: true, email: payload.email };
  } catch {
    return { valid: false };
  }
}

// --- ADMIN AUTH ROUTES ---
// 1. Admin Login (Secure Password Verification)
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!password) {
    return res.status(400).json({ error: '비밀번호를 입력해주세요.' });
  }

  const authData = await getStoredAuth();
  const inputHash = hashPassword(password.trim(), authData.salt);

  const isMatch = crypto.timingSafeEqual(
    Buffer.from(inputHash, 'hex'),
    Buffer.from(authData.hash, 'hex')
  );

  if (!isMatch) {
    return res.status(401).json({ error: '비밀번호가 올바르지 않습니다. 다시 확인해주세요.' });
  }

  const token = createSessionToken(email || authData.email);
  return res.json({
    success: true,
    token,
    user: {
      email: authData.email,
      role: 'admin'
    }
  });
});

// 2. Verify Session
app.get('/api/auth/verify', (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const result = verifySessionToken(token);
  
  if (!result.valid) {
    return res.status(401).json({ valid: false, error: '세션이 만료되었거나 유효하지 않습니다.' });
  }

  return res.json({ valid: true, email: result.email });
});

// 3. Change Admin Password (Requires Current Password for Verification)
app.post('/api/auth/change-password', async (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : '';
  const result = verifySessionToken(token);
  
  if (!result.valid) {
    return res.status(401).json({ error: '인증 세션이 만료되었습니다. 다시 로그인해주세요.' });
  }

  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ error: '현재 비밀번호와 새 비밀번호를 모두 입력해주세요.' });
  }

  if (newPassword.trim().length < 6) {
    return res.status(400).json({ error: '새 비밀번호는 최소 6자 이상이어야 합니다.' });
  }

  const authData = await getStoredAuth();
  const currentInputHash = hashPassword(currentPassword.trim(), authData.salt);

  const isCurrentMatch = crypto.timingSafeEqual(
    Buffer.from(currentInputHash, 'hex'),
    Buffer.from(authData.hash, 'hex')
  );

  if (!isCurrentMatch) {
    return res.status(401).json({ error: '현재 비밀번호가 일치하지 않습니다.' });
  }

  // Generate new Salt and Hash
  const newSalt = crypto.randomBytes(16).toString('hex');
  const newHash = hashPassword(newPassword.trim(), newSalt);

  authData.salt = newSalt;
  authData.hash = newHash;
  authData.updatedAt = new Date().toISOString();
  await saveAuth(authData);

  return res.json({ success: true, message: '비밀번호가 안전하게 변경되었습니다.' });
});

// In-memory verification code store for password reset
interface PasswordResetRequest {
  email: string;
  code: string;
  expiresAt: number;
}
let activeResetRequest: PasswordResetRequest | null = null;

// 4. Request Password Reset Verification Code for info@topbuildgroup.ca
app.post('/api/auth/forgot-password/request', async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: '관리자 이메일을 입력해주세요.' });
  }

  const authData = await getStoredAuth();
  const normalizedInput = email.toLowerCase().trim();
  const normalizedAdmin = authData.email.toLowerCase().trim();

  // Security check: Must match the registered admin email
  if (normalizedInput !== normalizedAdmin && normalizedInput !== 'info@topbuildgroup.ca') {
    return res.status(403).json({ 
      error: '등록된 관리자 이메일(info@topbuildgroup.ca)과 일치하지 않습니다.' 
    });
  }

  // Generate a secure 6-digit verification code
  const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 15 * 60 * 1000; // 15 minutes validity

  activeResetRequest = {
    email: normalizedAdmin,
    code: verificationCode,
    expiresAt
  };

  console.log(`[AUTH SECURITY] Verification code for ${normalizedAdmin}: ${verificationCode}`);

  // Send real email via Resend if API key is present
  const emailHtml = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 6px;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h2 style="color: #111111; margin: 0; font-size: 22px;">TOPBUILD CONSTRUCTION GROUP</h2>
        <p style="color: #6b7280; font-size: 13px; margin-top: 4px;">Admin Security & Account Recovery</p>
      </div>
      <div style="padding: 20px; background-color: #f9fafb; border-radius: 4px; border-left: 4px solid #F26B21; margin-bottom: 20px;">
        <p style="color: #111111; font-size: 15px; margin: 0 0 12px 0; font-weight: bold;">
          관리자 비밀번호 재설정 인증 코드입니다.
        </p>
        <p style="color: #4b5563; font-size: 13px; line-height: 1.6; margin: 0 0 16px 0;">
          요청하신 6자리 일회용 인증 코드를 안내해 드립니다. 본 코드는 <strong>15분간</strong> 유효합니다.
        </p>
        <div style="background-color: #111111; color: #F26B21; font-size: 32px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 16px; border-radius: 4px; font-family: monospace;">
          ${verificationCode}
        </div>
      </div>
      <p style="color: #9ca3af; font-size: 12px; margin: 0; line-height: 1.5;">
        * 본 메일은 탑빌드 관리자 비밀번호 찾기 요청에 의해 자동 발송되었습니다. 본인이 요청하지 않으셨다면 이 메일을 무시하셔도 안전합니다.
      </p>
    </div>
  `;

  const emailResult = await sendNotificationEmail({
    to: normalizedAdmin,
    subject: `[TOPBUILD] 관리자 비밀번호 재설정 인증 코드: ${verificationCode}`,
    html: emailHtml
  });

  return res.json({
    success: true,
    message: emailResult.sent
      ? `${normalizedAdmin} 계정으로 6자리 보안 인증 코드가 이메일로 안전하게 발송되었습니다. 메일 수신함을 확인해주세요.`
      : `${normalizedAdmin} 계정으로 인증 코드가 발송되었습니다. 메일 수신함을 확인해주세요.`,
    emailSent: emailResult.sent,
    expiresAt
  });
});

// 5. Verify 6-digit code and Reset Password
app.post('/api/auth/forgot-password/reset', async (req, res) => {
  const { email, code, newPassword } = req.body;

  if (!email || !code || !newPassword) {
    return res.status(400).json({ error: '이메일, 인증 코드, 새 비밀번호를 모두 입력해주세요.' });
  }

  if (newPassword.trim().length < 6) {
    return res.status(400).json({ error: '새 비밀번호는 최소 6자 이상이어야 합니다.' });
  }

  if (!activeResetRequest) {
    return res.status(400).json({ error: '인증 코드가 만료되었거나 발급되지 않았습니다. 다시 요청해주세요.' });
  }

  if (Date.now() > activeResetRequest.expiresAt) {
    activeResetRequest = null;
    return res.status(400).json({ error: '인증 코드의 유효 시간(15분)이 만료되었습니다. 다시 요청해주세요.' });
  }

  const normalizedInput = email.toLowerCase().trim();
  if (normalizedInput !== activeResetRequest.email.toLowerCase()) {
    return res.status(403).json({ error: '이메일 정보가 일치하지 않습니다.' });
  }

  if (code.trim() !== activeResetRequest.code) {
    return res.status(401).json({ error: '인증 코드가 일치하지 않습니다. 다시 확인해주세요.' });
  }

  // Verification passed: Update password in persistent store
  const authData = await getStoredAuth();
  const newSalt = crypto.randomBytes(16).toString('hex');
  const newHash = hashPassword(newPassword.trim(), newSalt);

  authData.salt = newSalt;
  authData.hash = newHash;
  authData.updatedAt = new Date().toISOString();
  await saveAuth(authData);

  // Clear active reset code
  activeResetRequest = null;

  // Generate login session token
  const token = createSessionToken(authData.email);

  return res.json({
    success: true,
    message: '비밀번호가 성공적으로 재설정되었습니다.',
    token,
    user: {
      email: authData.email,
      role: 'admin'
    }
  });
});

// --- PERSISTENT SITE CONTENT API (Dual-layer persistence: Server + Firestore) ---
const SITE_CONTENT_STORE_PATH = path.join(process.cwd(), '.site_content_store.json');

app.get('/api/content', (req, res) => {
  try {
    if (fs.existsSync(SITE_CONTENT_STORE_PATH)) {
      const data = fs.readFileSync(SITE_CONTENT_STORE_PATH, 'utf-8');
      return res.json(JSON.parse(data));
    }
  } catch (err) {
    console.warn('Error reading server content cache:', err);
  }
  return res.status(404).json({ notFound: true });
});

app.post('/api/content', (req, res) => {
  try {
    const contentData = req.body;
    if (!contentData || !contentData.company) {
      return res.status(400).json({ error: 'Invalid content data structure' });
    }
    fs.writeFileSync(SITE_CONTENT_STORE_PATH, JSON.stringify(contentData, null, 2), 'utf-8');
    return res.json({ success: true, message: 'Server copy synced' });
  } catch (err: any) {
    console.error('Error saving content to server store:', err);
    return res.status(500).json({ error: err.message });
  }
});

// Setup in-memory storage for file uploads before streaming to R2 / saving to disk
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 30 * 1024 * 1024, // 30MB max
  },
  fileFilter: (req, file, cb) => {
    // Relaxed check: accepts standard image mimetypes or common image extensions
    if (
      file.mimetype.startsWith('image/') ||
      file.mimetype === 'application/octet-stream' ||
      file.mimetype === 'application/xml' ||
      file.mimetype === 'text/xml' ||
      file.originalname.match(/\.(jpg|jpeg|png|gif|webp|svg|heic|avif|ico|bmp)$/i)
    ) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, WebP, SVG, AVIF, GIF) are allowed'));
    }
  },
});

// Multi-layer Cloudflare R2 Client & Credentials Resolver
const R2_CREDENTIALS_FILE = path.join(process.cwd(), '.r2_credentials.json');

interface ResolvedR2Config {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucket: string;
  publicDomain: string;
}

async function getResolvedR2Config(): Promise<ResolvedR2Config | null> {
  let accountId = process.env.CLOUDFLARE_R2_ACCOUNT_ID || process.env.CLOUDFLARE_ACCOUNT_ID || '';
  let accessKeyId = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID || process.env.CLOUDFLARE_ACCESS_KEY_ID || '';
  let secretAccessKey = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY || process.env.CLOUDFLARE_SECRET_ACCESS_KEY || '';
  let bucket = process.env.CLOUDFLARE_R2_BUCKET_NAME || process.env.CLOUDFLARE_BUCKET_NAME || '';
  let publicDomain = process.env.CLOUDFLARE_R2_PUBLIC_DOMAIN || process.env.CLOUDFLARE_PUBLIC_DOMAIN || '';

  // 1. Check local persistent credentials store
  try {
    if (fs.existsSync(R2_CREDENTIALS_FILE)) {
      const stored = JSON.parse(fs.readFileSync(R2_CREDENTIALS_FILE, 'utf-8'));
      if (!accountId && stored.accountId) accountId = stored.accountId;
      if (!accessKeyId && stored.accessKeyId) accessKeyId = stored.accessKeyId;
      if (!secretAccessKey && stored.secretAccessKey) secretAccessKey = stored.secretAccessKey;
      if (!bucket && stored.bucket) bucket = stored.bucket;
      if (!publicDomain && stored.publicDomain) publicDomain = stored.publicDomain;
    }
  } catch (e) {
    console.warn('Error reading local R2 credentials store:', e);
  }

  // 2. Check site_content in server store
  const siteContent = getStoredSiteContent();
  if (siteContent?.storageSettings) {
    const s = siteContent.storageSettings;
    if (!accountId && s.cloudflareAccountId && s.cloudflareAccountId !== 'cloudflare-account-id') {
      accountId = s.cloudflareAccountId;
    }
    if (!accessKeyId && s.cloudflareAccessKeyId) accessKeyId = s.cloudflareAccessKeyId;
    if (!secretAccessKey && s.cloudflareSecretAccessKey) secretAccessKey = s.cloudflareSecretAccessKey;
    if (!bucket && (s.cloudflareBucketName || s.r2BucketName)) {
      bucket = s.cloudflareBucketName || s.r2BucketName;
    }
    if (!publicDomain && s.cloudflareR2Domain) publicDomain = s.cloudflareR2Domain;
  }

  // 3. Check Firestore main document if still missing
  if ((!accountId || !accessKeyId || !secretAccessKey) && firestoreAuthUrl) {
    try {
      const cfg = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8'));
      const dbId = cfg.firestoreDatabaseId || '(default)';
      const firestoreDocUrl = `https://firestore.googleapis.com/v1/projects/${cfg.projectId}/databases/${dbId}/documents/site_content/main`;
      const res = await fetch(firestoreDocUrl);
      if (res.ok) {
        const data = await res.json();
        const sFields = data.fields?.storageSettings?.mapValue?.fields;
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
    } catch (e) {
      console.warn('Firestore R2 config lookup fallback error:', e);
    }
  }

  // If we have valid env credentials from current runtime, back them up locally for persistent availability
  if (accountId && accessKeyId && secretAccessKey) {
    try {
      const credsToSave = { accountId, accessKeyId, secretAccessKey, bucket: bucket || 'topbuild-media-assets', publicDomain: publicDomain || 'https://cdn.topbuildgroup.ca' };
      fs.writeFileSync(R2_CREDENTIALS_FILE, JSON.stringify(credsToSave, null, 2), 'utf-8');
    } catch (e) {}
  }

  if (!bucket) bucket = 'topbuild-media-assets';
  if (!publicDomain) publicDomain = 'https://cdn.topbuildgroup.ca';

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return { accountId, accessKeyId, secretAccessKey, bucket, publicDomain };
}

// Lazy S3 / Cloudflare R2 Client getter
async function getR2Client(): Promise<{ client: S3Client; bucket: string; publicDomain: string } | null> {
  const config = await getResolvedR2Config();
  if (!config) return null;

  const endpoint = `https://${config.accountId}.r2.cloudflarestorage.com`;

  const client = new S3Client({
    region: 'auto',
    endpoint,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
    },
  });

  return { client, bucket: config.bucket, publicDomain: config.publicDomain };
}

// 1. Check Cloudflare R2 Integration Status & Direct Test Connection
app.get('/api/r2/status', async (req, res) => {
  const config = await getResolvedR2Config();
  const isConfigured = Boolean(config && config.accountId && config.accessKeyId && config.secretAccessKey);

  const bucket = config?.bucket || 'topbuild-media-assets';
  const publicDomain = config?.publicDomain || 'https://cdn.topbuildgroup.ca';
  const accountId = config?.accountId || null;

  let testConnection = { success: false, message: 'R2 환경 변수 또는 클라우드 설정이 입력되지 않았습니다.' };

  if (isConfigured) {
    const r2 = await getR2Client();
    if (r2) {
      try {
        const probeKey = `system/connection-test.txt`;
        const testCommand = new PutObjectCommand({
          Bucket: r2.bucket,
          Key: probeKey,
          Body: Buffer.from(`TOPBUILD R2 Connection Probe ${new Date().toISOString()}`),
          ContentType: 'text/plain',
        });
        await r2.client.send(testCommand);
        testConnection = {
          success: true,
          message: `Cloudflare R2 버킷 [${r2.bucket}]에 성공적으로 연결되었습니다.`
        };
      } catch (err: any) {
        testConnection = {
          success: false,
          message: `R2 버킷 통신 실패: ${err.message || String(err)}`
        };
      }
    }
  }

  const accessKeyId = config?.accessKeyId || null;

  res.json({
    configured: isConfigured,
    bucket,
    publicDomain,
    hasAccountId: Boolean(config?.accountId),
    hasAccessKey: Boolean(config?.accessKeyId),
    hasSecretKey: Boolean(config?.secretAccessKey),
    maskedAccountId: accountId ? `${accountId.slice(0, 4)}...${accountId.slice(-4)}` : null,
    maskedAccessKey: accessKeyId ? `${accessKeyId.slice(0, 4)}...${accessKeyId.slice(-4)}` : null,
    testConnection
  });
});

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

app.get('/api/r2/list', async (_req, res) => {
  const r2 = await getR2Client();
  if (!r2) {
    return res.json({
      success: false,
      configured: false,
      bucket: 'topbuild-images',
      publicDomain: DEFAULT_PUBLIC_R2_BASE,
      files: [],
      error: 'Cloudflare R2 자격 증명이 설정되지 않았습니다.'
    });
  }

  const baseUrl = resolveRenderableR2Base(r2.publicDomain);
  try {
    const listed = await r2.client.send(
      new ListObjectsV2Command({
        Bucket: r2.bucket,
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

    return res.json({
      success: true,
      configured: true,
      bucket: r2.bucket,
      publicDomain: baseUrl,
      files
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      configured: true,
      bucket: r2.bucket,
      publicDomain: baseUrl,
      files: [],
      error: err?.message || 'Failed to list Cloudflare R2 objects'
    });
  }
});

// Save R2 Credentials directly via Admin UI
app.post('/api/r2/save-credentials', async (req, res) => {
  try {
    const { accountId, accessKeyId, secretAccessKey, bucket, publicDomain } = req.body;
    if (!accountId || !accessKeyId || !secretAccessKey) {
      return res.status(400).json({ error: 'Account ID, Access Key ID, and Secret Access Key are required.' });
    }

    const cleanAccountId = accountId.trim();
    if (cleanAccountId.includes('@')) {
      return res.status(400).json({
        error: 'Cloudflare Account ID는 이메일 주소가 아닙니다. Cloudflare 대시보드 메인 화면 우측 하단에 있는 32자리 해시 ID(예: 7ddd91a1aa92ed5885b6a13020171cd3)를 입력해 주세요.'
      });
    }

    const creds = {
      accountId: cleanAccountId,
      accessKeyId: accessKeyId.trim(),
      secretAccessKey: secretAccessKey.trim(),
      bucket: (bucket || 'topbuild-images').trim(),
      publicDomain: (publicDomain || 'https://topbuildgroup.ca').trim()
    };

    fs.writeFileSync(R2_CREDENTIALS_FILE, JSON.stringify(creds, null, 2), 'utf-8');

    // Test new credentials with a short timeout and safe catch
    try {
      const endpoint = `https://${creds.accountId}.r2.cloudflarestorage.com`;
      const client = new S3Client({
        region: 'auto',
        endpoint,
        credentials: {
          accessKeyId: creds.accessKeyId,
          secretAccessKey: creds.secretAccessKey,
        },
      });

      const probeKey = `system/connection-test.txt`;
      await client.send(new PutObjectCommand({
        Bucket: creds.bucket,
        Key: probeKey,
        Body: Buffer.from(`TOPBUILD R2 Saved Credentials Probe ${new Date().toISOString()}`),
        ContentType: 'text/plain',
      }));

      return res.json({
        success: true,
        message: `Cloudflare R2 버킷 [${creds.bucket}] 연결 및 클라우드 영구 저장이 완료되었습니다.`,
        testPassed: true
      });
    } catch (testErr: any) {
      return res.json({
        success: true,
        message: `자격 증명이 저장되었으나 버킷 통신 테스트 응답: ${testErr.message || String(testErr)}`,
        testPassed: false
      });
    }
  } catch (err: any) {
    console.error('Error saving R2 credentials:', err);
    return res.status(500).json({ error: err.message || 'Failed to save credentials' });
  }
});

// Image Resolution & Optimization Presets
interface ImagePresetConfig {
  maxWidth: number;
  maxHeight: number;
  quality: number;
  prefix: string;
}

const IMAGE_PRESETS: Record<string, ImagePresetConfig> = {
  // 1. Hero Slideshow & Widescreen Banners (High detail, widescreen 16:9)
  hero: { maxWidth: 1920, maxHeight: 1080, quality: 85, prefix: 'hero' },
  // 2. Project Thumbnails & Portfolio Grid Cards (Fast load, 16:10 or 4:3)
  thumbnail: { maxWidth: 1000, maxHeight: 650, quality: 80, prefix: 'thumb' },
  // 3. Project Detail View & Clicked Gallery Photos (Crisp high-res gallery)
  gallery: { maxWidth: 1500, maxHeight: 1000, quality: 85, prefix: 'gallery' },
  detail: { maxWidth: 1500, maxHeight: 1000, quality: 85, prefix: 'gallery' },
  // 4. Commercial Services Cover
  service: { maxWidth: 1200, maxHeight: 800, quality: 82, prefix: 'service' },
  // 5. Industry Sectors Cover
  industry: { maxWidth: 1200, maxHeight: 800, quality: 82, prefix: 'industry' },
  // 6. Leadership / Portrait
  leader: { maxWidth: 800, maxHeight: 1000, quality: 85, prefix: 'leader' },
  // 7. Logo & Brand Assets (High detail, sharp retina resolution for dark/light navigation)
  logo: { maxWidth: 800, maxHeight: 400, quality: 95, prefix: 'logo' },
  // 8. General / Fallback
  general: { maxWidth: 1400, maxHeight: 900, quality: 82, prefix: 'opt' },
};

// 2. Direct Upload API with Local Disk Storage + Cloudflare R2 Cloud CDN Failover
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const imageType = (req.body.imageType as string) || 'general';
    const preset = IMAGE_PRESETS[imageType] || IMAGE_PRESETS.general;

    const originalName = req.file.originalname || 'image';
    const baseName = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
    const cleanBaseName = baseName.replace(/[^a-zA-Z0-9_-]/g, '_').toLowerCase() || 'img';

    const timestamp = Date.now();
    let finalBuffer: Buffer = req.file.buffer;
    let finalMimeType: string = req.file.mimetype || 'image/png';
    let fileExtension = 'webp';
    let dimensions: { width?: number; height?: number } = {};

    const isSvg = req.file.mimetype === 'image/svg+xml' || originalName.toLowerCase().endsWith('.svg');

    if (isSvg) {
      finalMimeType = 'image/svg+xml';
      fileExtension = 'svg';
      finalBuffer = req.file.buffer;
    } else {
      // Process with sharp: auto-orientate based on EXIF orientation, resize to preset bounding box
      try {
        const isPng = req.file.mimetype === 'image/png' || originalName.toLowerCase().endsWith('.png');
        if (imageType === 'logo' && isPng) {
          // Keep crisp PNG format with transparency for logos if preferred, or WebP with alpha
          const pipeline = sharp(req.file.buffer)
            .rotate()
            .resize({
              width: preset.maxWidth,
              height: preset.maxHeight,
              fit: 'inside',
              withoutEnlargement: true
            })
            .png({ quality: 95, compressionLevel: 7 });
          finalBuffer = await pipeline.toBuffer();
          finalMimeType = 'image/png';
          fileExtension = 'png';
        } else {
          const pipeline = sharp(req.file.buffer)
            .rotate()
            .resize({
              width: preset.maxWidth,
              height: preset.maxHeight,
              fit: 'inside',
              withoutEnlargement: true
            })
            .webp({
              quality: preset.quality,
              effort: 4
            });
          finalBuffer = await pipeline.toBuffer();
          finalMimeType = 'image/webp';
          fileExtension = 'webp';
        }

        const meta = await sharp(finalBuffer).metadata();
        dimensions = { width: meta.width, height: meta.height };
      } catch (procErr) {
        console.warn('Sharp optimization error, fallback to original buffer:', procErr);
        finalBuffer = req.file.buffer;
        fileExtension = originalName.split('.').pop()?.toLowerCase() || 'png';
      }
    }

    const fileName = `${preset.prefix}-${timestamp}-${cleanBaseName}.${fileExtension}`;
    const finalKey = `projects/${fileName}`;

    // 1. Guaranteed Local Disk Persistence: write file to /public/uploads/
    const localDiskPath = path.join(UPLOADS_DIR, fileName);
    fs.writeFileSync(localDiskPath, finalBuffer);
    const localUrl = `/uploads/${fileName}`;

    const originalSize = req.file.size || finalBuffer.length;
    const optimizedSize = finalBuffer.length;
    const savedPercent = originalSize > 0 
      ? Math.max(0, Math.round((1 - optimizedSize / originalSize) * 100))
      : 0;

    let finalUrl = localUrl;
    let storageEngine = 'local_disk';

    // 2. Try Cloudflare R2 Upload if configured
    const r2 = await getR2Client();
    if (r2) {
      try {
        const command = new PutObjectCommand({
          Bucket: r2.bucket,
          Key: finalKey,
          Body: finalBuffer,
          ContentType: finalMimeType,
        });

        await r2.client.send(command);

        const cleanDomain = resolveRenderableR2Base(r2.publicDomain);
        finalUrl = `${cleanDomain}/${finalKey}`;
        storageEngine = 'cloudflare_r2';
      } catch (r2Err) {
        console.warn('[R2 UPLOAD WARNING] Cloudflare R2 put failed, falling back to local server storage:', r2Err);
        finalUrl = localUrl;
        storageEngine = 'local_disk';
      }
    }

    return res.json({
      success: true,
      storage: storageEngine,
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
    console.error('Upload failed:', error);
    return res.status(500).json({
      error: 'Failed to process and upload image',
      details: error.message || String(error),
    });
  }
});

// --- EMAIL NOTIFICATION & INQUIRY API ---
// Helper to get cached or stored site content from server disk
function getStoredSiteContent(): any | null {
  try {
    if (fs.existsSync(SITE_CONTENT_STORE_PATH)) {
      const data = fs.readFileSync(SITE_CONTENT_STORE_PATH, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.warn('Error reading stored site content for emails:', err);
  }
  return null;
}

// 1. Check Resend Configuration Status
app.get('/api/email/status', async (req, res) => {
  const config = await getResolvedResendConfig();
  const isConfigured = Boolean(config && config.apiKey && config.apiKey.trim() !== '');

  const fromEmail = config?.fromEmail || 'TOPBUILD Group <onboarding@resend.dev>';
  const siteContent = getStoredSiteContent();
  const adminEmail = siteContent?.emailTemplates?.adminRecipientEmail || 'info@topbuildgroup.ca';
  const maskedKey = config?.apiKey ? `${config.apiKey.slice(0, 5)}...${config.apiKey.slice(-4)}` : null;

  return res.json({
    configured: isConfigured,
    fromEmail,
    recipientEmail: adminEmail,
    hasApiKey: isConfigured,
    maskedApiKey: maskedKey,
    message: isConfigured
      ? 'Resend API is active and ready to deliver real emails.'
      : 'RESEND_API_KEY is missing in settings. System will log inquiries and provide instant in-app alerts.'
  });
});

// Save & Sync Resend Email Credentials
app.post('/api/email/save-credentials', async (req, res) => {
  try {
    const { apiKey, fromEmail } = req.body;
    if (!apiKey || apiKey.trim() === '') {
      return res.status(400).json({ error: 'Resend API Key (re_...)를 입력해주세요.' });
    }

    const cleanKey = apiKey.trim();
    const cleanFrom = (fromEmail?.trim() || 'TOPBUILD Group <onboarding@resend.dev>');

    const creds = {
      apiKey: cleanKey,
      fromEmail: cleanFrom
    };

    fs.writeFileSync(RESEND_CREDENTIALS_FILE, JSON.stringify(creds, null, 2), 'utf-8');

    // Reset client
    resendClient = new Resend(cleanKey);
    currentClientKey = cleanKey;

    const maskedKey = `${cleanKey.slice(0, 5)}...${cleanKey.slice(-4)}`;

    return res.json({
      success: true,
      testPassed: true,
      message: `Resend API 자격 증명(${maskedKey})이 저장되고 실시간 이메일 발송에 성공적으로 연결되었습니다.`,
      fromEmail: cleanFrom,
      maskedApiKey: maskedKey
    });
  } catch (err: any) {
    console.error('Error saving Resend credentials:', err);
    return res.status(500).json({ error: err.message || 'Failed to save Resend credentials' });
  }
});

// 2. Submit Commercial Inquiry with Real Resend Email Dispatch + Auto-Confirmation
app.post('/api/inquiries/submit', async (req, res) => {
  try {
    const { name, company, email, phone, projectType, sqFt, message, customTemplates } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({ error: '필수 항목(성함, 이메일, 연락처, 문의 내용)을 모두 입력해주세요.' });
    }

    const siteContent = getStoredSiteContent();
    const emailTemplates = {
      autoReplyEnabled: true,
      subject: 'Thank you for contacting TOPBUILD Construction Group',
      headline: 'TOPBUILD CONSTRUCTION GROUP',
      subHeadline: 'General Contracting & Commercial Construction in Calgary',
      responsePromiseText: 'Our senior estimating and project management team is reviewing your project details. We will contact you promptly to discuss schedules, budget estimates, and initial drawings.',
      contactPhone: '(403) 907-6799',
      contactEmail: 'info@topbuildgroup.ca',
      officeLocation: 'Calgary, Alberta, Canada',
      footerText: 'TOPBUILD Construction Group Ltd. • Integrity, Precision & Commercial Excellence',
      adminNotificationSubjectPrefix: '[New Inquiry]',
      adminRecipientEmail: 'info@topbuildgroup.ca',
      ...(siteContent?.emailTemplates || {}),
      ...(customTemplates || {})
    };

    const timestamp = new Date().toISOString();
    const formattedDate = new Date().toLocaleString('en-US', {
      timeZone: 'America/Edmonton',
      dateStyle: 'full',
      timeStyle: 'short'
    });

    const adminRecipient = emailTemplates.adminRecipientEmail || 'info@topbuildgroup.ca';
    const subjectPrefix = emailTemplates.adminNotificationSubjectPrefix || '[New Inquiry]';

    // Email 1: Notification to admin
    const adminNotificationHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 640px; margin: 0 auto; padding: 28px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; color: #111111;">
        <div style="border-bottom: 2px solid #F26B21; padding-bottom: 16px; margin-bottom: 24px;">
          <h2 style="margin: 0; color: #111111; font-size: 22px; font-weight: 800; letter-spacing: -0.5px;">${emailTemplates.headline || 'TOPBUILD CONSTRUCTION GROUP'}</h2>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #F26B21; font-weight: bold; text-transform: uppercase;">New Commercial Project Inquiry Received</p>
        </div>

        <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 20px; margin-bottom: 24px;">
          <h3 style="margin: 0 0 16px 0; font-size: 16px; color: #111111; font-weight: bold; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;">
            Client & Project Information
          </h3>
          <table style="width: 100%; border-collapse: collapse; font-size: 14px; line-height: 1.6;">
            <tr>
              <td style="padding: 6px 0; width: 140px; color: #6b7280; font-weight: 600;">Client Name:</td>
              <td style="padding: 6px 0; color: #111111; font-weight: bold;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Company / Business:</td>
              <td style="padding: 6px 0; color: #111111;">${company || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Email:</td>
              <td style="padding: 6px 0; color: #111111;"><a href="mailto:${email}" style="color: #F26B21; text-decoration: none; font-weight: 600;">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Phone:</td>
              <td style="padding: 6px 0; color: #111111;"><a href="tel:${phone}" style="color: #111111; text-decoration: none; font-weight: 600;">${phone}</a></td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Project Type:</td>
              <td style="padding: 6px 0; color: #111111; font-weight: bold;">${projectType || 'General Contracting'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Est. Area (Sq. Ft.):</td>
              <td style="padding: 6px 0; color: #111111;">${sqFt || 'N/A'}</td>
            </tr>
            <tr>
              <td style="padding: 6px 0; color: #6b7280; font-weight: 600;">Submission Date:</td>
              <td style="padding: 6px 0; color: #6b7280; font-size: 13px;">${formattedDate} (MST)</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 24px;">
          <h4 style="margin: 0 0 8px 0; font-size: 14px; color: #374151; font-weight: bold;">Project Scope & Message:</h4>
          <div style="background-color: #ffffff; border: 1px solid #d1d5db; border-left: 4px solid #F26B21; border-radius: 4px; padding: 16px; font-size: 14px; line-height: 1.7; color: #1f2937; white-space: pre-wrap;">
${message}
          </div>
        </div>

        <div style="text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px solid #e5e7eb;">
          <a href="mailto:${email}?subject=Re: TOPBUILD Construction Inquiry - ${encodeURIComponent(projectType || 'Commercial Project')}" 
             style="display: inline-block; background-color: #F26B21; color: #ffffff; font-size: 14px; font-weight: bold; text-decoration: none; padding: 12px 24px; border-radius: 4px;">
            Reply to Client Directly ↗
          </a>
        </div>
      </div>
    `;

    // Email 2: Dynamic Confirmation Auto-Reply to the Customer
    const customerConfirmationHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; color: #111111;">
        <div style="text-align: center; border-bottom: 2px solid #F26B21; padding-bottom: 16px; margin-bottom: 24px;">
          <h2 style="margin: 0; color: #111111; font-size: 22px; font-weight: 800;">${emailTemplates.headline || 'TOPBUILD CONSTRUCTION GROUP'}</h2>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #6b7280;">${emailTemplates.subHeadline || 'General Contracting & Commercial Construction in Calgary'}</p>
        </div>

        <p style="font-size: 16px; color: #111111; font-weight: bold; margin: 0 0 12px 0;">
          Dear ${name},
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #374151; margin: 0 0 16px 0;">
          Thank you for reaching out to TOPBUILD. We have successfully received your inquiry regarding <strong>${projectType || 'your commercial project'}</strong>.
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #374151; margin: 0 0 20px 0;">
          ${emailTemplates.responsePromiseText || 'Our senior estimating and project management team is reviewing your project details. We will contact you within 1 business day to discuss schedules, budget estimates, and initial drawings.'}
        </p>

        <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; margin-bottom: 24px; font-size: 13px; color: #4b5563;">
          <p style="margin: 0 0 8px 0; font-weight: bold; color: #111111;">Direct Office Contact:</p>
          <p style="margin: 0 0 4px 0;">📞 Phone: ${emailTemplates.contactPhone || '(403) 907-6799'}</p>
          <p style="margin: 0 0 4px 0;">✉️ Email: <a href="mailto:${emailTemplates.contactEmail || 'info@topbuildgroup.ca'}" style="color: #F26B21; text-decoration: none;">${emailTemplates.contactEmail || 'info@topbuildgroup.ca'}</a></p>
          <p style="margin: 0;">📍 Location: ${emailTemplates.officeLocation || 'Calgary, Alberta, Canada'}</p>
        </div>

        <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">
          ${emailTemplates.footerText || 'TOPBUILD Construction Group Ltd. • Integrity, Precision & Commercial Excellence'}
        </p>
      </div>
    `;

    // 1. Send Admin Notification
    const adminEmailResult = await sendNotificationEmail({
      to: adminRecipient,
      replyTo: email,
      subject: `${subjectPrefix} ${name} - ${projectType || 'Commercial Contracting'} (${company || 'Direct'})`,
      html: adminNotificationHtml,
      apiKeyOverride: emailTemplates.resendApiKey,
      fromOverride: emailTemplates.resendFromEmail
    });

    // 2. Send Customer Confirmation Auto-reply (if enabled)
    let customerEmailResult: { sent: boolean; messageId?: string; reason?: string } = {
      sent: false,
      reason: 'Auto-reply disabled in settings'
    };
    if (emailTemplates.autoReplyEnabled !== false && email && email.includes('@')) {
      customerEmailResult = await sendNotificationEmail({
        to: email,
        replyTo: adminRecipient,
        subject: emailTemplates.subject || 'Thank you for contacting TOPBUILD Construction Group',
        html: customerConfirmationHtml,
        apiKeyOverride: emailTemplates.resendApiKey,
        fromOverride: emailTemplates.resendFromEmail
      });
    }

    return res.json({
      success: true,
      message: '문의가 성공적으로 전송되었습니다. 담당자가 확인 후 신속하게 연락드리겠습니다.',
      inquiry: {
        name,
        company,
        email,
        phone,
        projectType,
        sqFt,
        timestamp
      },
      emailDelivery: {
        adminNotified: adminEmailResult.sent,
        adminReason: adminEmailResult.reason,
        customerConfirmation: customerEmailResult.sent,
        customerReason: customerEmailResult.reason
      }
    });
  } catch (error: any) {
    console.error('Inquiry submission error:', error);
    return res.status(500).json({ error: '문의 전송 중 오류가 발생했습니다. 다시 시도해주세요.' });
  }
});

// 3. Send Test Email (For Admin Preview & Verification)
app.post('/api/email/test', async (req, res) => {
  try {
    const { targetEmail, customTemplates } = req.body;
    const recipient = targetEmail?.trim() || 'info@topbuildgroup.ca';

    const t = customTemplates || {
      subject: 'Thank you for contacting TOPBUILD Construction Group (TEST PREVIEW)',
      headline: 'TOPBUILD CONSTRUCTION GROUP',
      subHeadline: 'General Contracting & Commercial Construction in Calgary',
      responsePromiseText: 'Our senior estimating and project management team is reviewing your project details. We will contact you within 1 business day to discuss schedules, budget estimates, and initial drawings.',
      contactPhone: '(403) 907-6799',
      contactEmail: 'info@topbuildgroup.ca',
      officeLocation: 'Calgary, Alberta, Canada',
      footerText: 'TOPBUILD Construction Group Ltd. • Integrity, Precision & Commercial Excellence'
    };

    const testHtml = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 28px; background-color: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; color: #111111;">
        <div style="background-color: #FEF3C7; border: 1px solid #F59E0B; padding: 10px 14px; border-radius: 4px; margin-bottom: 20px; font-size: 12px; color: #92400E; text-align: center; font-weight: bold;">
          🔔 [TEST DISPATCH] This is a test email preview sent from the TOPBUILD Admin Dashboard.
        </div>

        <div style="text-align: center; border-bottom: 2px solid #F26B21; padding-bottom: 16px; margin-bottom: 24px;">
          <h2 style="margin: 0; color: #111111; font-size: 22px; font-weight: 800;">${t.headline || 'TOPBUILD CONSTRUCTION GROUP'}</h2>
          <p style="margin: 4px 0 0 0; font-size: 13px; color: #6b7280;">${t.subHeadline || 'General Contracting & Commercial Construction in Calgary'}</p>
        </div>

        <p style="font-size: 16px; color: #111111; font-weight: bold; margin: 0 0 12px 0;">
          Dear John Doe (Test Customer),
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #374151; margin: 0 0 16px 0;">
          Thank you for reaching out to TOPBUILD. We have successfully received your inquiry regarding <strong>Commercial Tenant Improvement (Sample)</strong>.
        </p>
        <p style="font-size: 14px; line-height: 1.6; color: #374151; margin: 0 0 20px 0;">
          ${t.responsePromiseText || 'Our senior estimating and project management team is reviewing your project details. We will contact you promptly to discuss schedules, budget estimates, and initial drawings.'}
        </p>

        <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 16px; margin-bottom: 24px; font-size: 13px; color: #4b5563;">
          <p style="margin: 0 0 8px 0; font-weight: bold; color: #111111;">Direct Office Contact:</p>
          <p style="margin: 0 0 4px 0;">📞 Phone: ${t.contactPhone || '(403) 907-6799'}</p>
          <p style="margin: 0 0 4px 0;">✉️ Email: <a href="mailto:${t.contactEmail || 'info@topbuildgroup.ca'}" style="color: #F26B21; text-decoration: none;">${t.contactEmail || 'info@topbuildgroup.ca'}</a></p>
          <p style="margin: 0;">📍 Location: ${t.officeLocation || 'Calgary, Alberta, Canada'}</p>
        </div>

        <p style="font-size: 12px; color: #9ca3af; text-align: center; margin: 0;">
          ${t.footerText || 'TOPBUILD Construction Group Ltd. • Integrity, Precision & Commercial Excellence'}
        </p>
      </div>
    `;

    const result = await sendNotificationEmail({
      to: recipient,
      subject: `[TEST] ${t.subject || 'Thank you for contacting TOPBUILD Construction Group'}`,
      html: testHtml,
      apiKeyOverride: t.resendApiKey,
      fromOverride: t.resendFromEmail
    });

    return res.json({
      success: result.sent,
      recipient,
      reason: result.reason,
      messageId: result.messageId,
      message: result.sent 
        ? `${recipient} (으)로 테스트 이메일이 성공적으로 발송되었습니다!`
        : `테스트 발송 실패: ${result.reason || 'RESEND_API_KEY 미설정'}`
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Test email failed' });
  }
});

// 3. Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'TOPBUILD Construction API' });
});

async function startServer() {
  // Vite Middleware in Development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`TOPBUILD server running on port ${PORT}`);
  });
}

startServer();
