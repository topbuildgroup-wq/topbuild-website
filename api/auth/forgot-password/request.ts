import { Resend } from 'resend';

const FIRESTORE_DOC_URL =
  'https://firestore.googleapis.com/v1/projects/gen-lang-client-0699366457/databases/ai-studio-topbuildconstruc-b3366507-8c39-4e74-b827-62bdf97eb40e/documents/site_content/main';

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
    const { email } = parseBody(req);
    if (!email) {
      return res.status(400).json({ error: '관리자 이메일을 입력해주세요.' });
    }

    const normalizedInput = String(email).toLowerCase().trim();
    const normalizedAdmin = 'info@topbuildgroup.ca';
    if (normalizedInput !== normalizedAdmin) {
      return res.status(403).json({
        error: '등록된 관리자 이메일(info@topbuildgroup.ca)과 일치하지 않습니다.'
      });
    }

    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 15 * 60 * 1000;

    let apiKey = process.env.RESEND_API_KEY?.trim() || '';
    let fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || '';

    try {
      const docRes = await fetch(FIRESTORE_DOC_URL);
      if (docRes.ok) {
        const data: any = await docRes.json();
        const tFields = data?.fields?.emailTemplates?.mapValue?.fields;
        if (tFields) {
          if (!apiKey && tFields.resendApiKey?.stringValue) apiKey = tFields.resendApiKey.stringValue.trim();
          if (!fromEmail && tFields.resendFromEmail?.stringValue) fromEmail = tFields.resendFromEmail.stringValue.trim();
        }
      }
    } catch {
      // ignore
    }

    fromEmail = fromEmail || 'TOPBUILD Group <info@topbuildgroup.ca>';

    let emailSent = false;
    if (apiKey) {
      const resend = new Resend(apiKey);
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

      const result = await resend.emails.send({
        from: fromEmail,
        to: [normalizedAdmin],
        subject: `[TOPBUILD] 관리자 비밀번호 재설정 인증 코드: ${verificationCode}`,
        html: emailHtml
      });
      emailSent = !result.error;
    }

    return res.status(200).json({
      success: true,
      message: `${normalizedAdmin} 계정으로 6자리 보안 인증 코드가 이메일로 발송되었습니다. 메일 수신함을 확인해주세요.`,
      emailSent,
      expiresAt
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to send reset email' });
  }
}
