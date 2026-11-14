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

async function fetchFirestoreEmailTemplates(): Promise<Record<string, any>> {
  try {
    const res = await fetch(FIRESTORE_DOC_URL);
    if (!res.ok) return {};
    const data: any = await res.json();
    const fields = data?.fields?.emailTemplates?.mapValue?.fields;
    if (!fields) return {};
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries<any>(fields)) {
      if (v?.stringValue !== undefined) out[k] = v.stringValue;
      else if (v?.booleanValue !== undefined) out[k] = v.booleanValue;
    }
    return out;
  } catch {
    return {};
  }
}

export default async function handler(req: any, res: any) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = parseBody(req);
    const { targetEmail, customTemplates } = body;
    const recipient = targetEmail?.trim() || 'info@topbuildgroup.ca';

    const firestoreTemplates = await fetchFirestoreEmailTemplates();

    const t = {
      subject: 'Thank you for contacting TOPBUILD Construction Group (TEST PREVIEW)',
      headline: 'TOPBUILD CONSTRUCTION GROUP',
      subHeadline: 'General Contracting & Commercial Construction in Calgary',
      responsePromiseText:
        'Our senior estimating and project management team is reviewing your project details. We will contact you within 1 business day to discuss schedules, budget estimates, and initial drawings.',
      contactPhone: '(403) 907-6799',
      contactEmail: 'info@topbuildgroup.ca',
      officeLocation: 'Calgary, Alberta, Canada',
      footerText: 'TOPBUILD Construction Group Ltd. • Integrity, Precision & Commercial Excellence',
      ...firestoreTemplates,
      ...(customTemplates || {})
    };

    const apiKey =
      process.env.RESEND_API_KEY?.trim() ||
      customTemplates?.resendApiKey?.trim() ||
      firestoreTemplates.resendApiKey?.trim() ||
      '';

    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      customTemplates?.resendFromEmail?.trim() ||
      firestoreTemplates.resendFromEmail?.trim() ||
      'TOPBUILD Group <info@topbuildgroup.ca>';

    if (!apiKey) {
      return res.status(200).json({
        success: false,
        recipient,
        reason: 'RESEND_API_KEY가 등록되지 않았습니다. 관리자 대시보드에서 Resend API 키를 등록해주세요.',
        message: '테스트 발송 실패: RESEND_API_KEY 미설정'
      });
    }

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

    const resend = new Resend(apiKey);
    const result = await resend.emails.send({
      from: fromEmail,
      to: [recipient],
      subject: `[TEST] ${t.subject || 'Thank you for contacting TOPBUILD Construction Group'}`,
      html: testHtml
    });

    if (result.error) {
      return res.status(200).json({
        success: false,
        recipient,
        reason: result.error.message,
        message: `테스트 발송 실패: ${result.error.message}`
      });
    }

    return res.status(200).json({
      success: true,
      recipient,
      messageId: result.data?.id,
      message: `${recipient} (으)로 테스트 이메일이 성공적으로 발송되었습니다!`
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: err?.message || 'Test email failed',
      message: err?.message || 'Test email failed'
    });
  }
}
