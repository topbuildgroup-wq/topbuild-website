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
    const { name, company, email, phone, projectType, sqFt, message, customTemplates } = body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        error: '필수 항목(성함, 이메일, 연락처, 문의 내용)을 모두 입력해주세요.'
      });
    }

    const firestoreTemplates = await fetchFirestoreEmailTemplates();

    const emailTemplates = {
      autoReplyEnabled: true,
      subject: 'Thank you for contacting TOPBUILD Construction Group',
      headline: 'TOPBUILD CONSTRUCTION GROUP',
      subHeadline: 'General Contracting & Commercial Construction in Calgary',
      responsePromiseText:
        'Our senior estimating and project management team is reviewing your project details. We will contact you promptly to discuss schedules, budget estimates, and initial drawings.',
      contactPhone: '(403) 907-6799',
      contactEmail: 'info@topbuildgroup.ca',
      officeLocation: 'Calgary, Alberta, Canada',
      footerText: 'TOPBUILD Construction Group Ltd. • Integrity, Precision & Commercial Excellence',
      adminNotificationSubjectPrefix: '[New Inquiry]',
      adminRecipientEmail: 'info@topbuildgroup.ca',
      ...firestoreTemplates,
      ...(customTemplates || {})
    };

    const apiKey =
      process.env.RESEND_API_KEY?.trim() ||
      firestoreTemplates.resendApiKey?.trim() ||
      customTemplates?.resendApiKey?.trim() ||
      '';

    const fromEmail =
      process.env.RESEND_FROM_EMAIL?.trim() ||
      firestoreTemplates.resendFromEmail?.trim() ||
      customTemplates?.resendFromEmail?.trim() ||
      'TOPBUILD Group <info@topbuildgroup.ca>';

    if (!apiKey) {
      return res.status(500).json({
        error: 'RESEND_API_KEY가 설정되지 않았습니다. 관리자 대시보드 또는 Vercel 환경변수에서 Resend API 키를 등록해주세요.'
      });
    }

    const resend = new Resend(apiKey);
    const timestamp = new Date().toISOString();
    const formattedDate = new Date().toLocaleString('en-US', {
      timeZone: 'America/Edmonton',
      dateStyle: 'full',
      timeStyle: 'short'
    });

    const adminRecipient = emailTemplates.adminRecipientEmail || 'info@topbuildgroup.ca';
    const subjectPrefix = emailTemplates.adminNotificationSubjectPrefix || '[New Inquiry]';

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

    let adminNotified = false;
    let adminReason: string | undefined;
    try {
      const adminRes = await resend.emails.send({
        from: fromEmail,
        to: [adminRecipient],
        replyTo: email,
        subject: `${subjectPrefix} ${name} - ${projectType || 'Commercial Contracting'} (${company || 'Direct'})`,
        html: adminNotificationHtml
      });
      if (adminRes.error) {
        adminReason = adminRes.error.message;
      } else {
        adminNotified = true;
      }
    } catch (err: any) {
      adminReason = err?.message || 'Admin email dispatch failed';
    }

    let customerConfirmation = false;
    let customerReason: string | undefined = 'Auto-reply disabled in settings';
    if (emailTemplates.autoReplyEnabled !== false && email && email.includes('@')) {
      try {
        const custRes = await resend.emails.send({
          from: fromEmail,
          to: [email],
          replyTo: adminRecipient,
          subject: emailTemplates.subject || 'Thank you for contacting TOPBUILD Construction Group',
          html: customerConfirmationHtml
        });
        if (custRes.error) {
          customerReason = custRes.error.message;
        } else {
          customerConfirmation = true;
          customerReason = undefined;
        }
      } catch (err: any) {
        customerReason = err?.message || 'Customer auto-reply failed';
      }
    }

    return res.status(200).json({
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
        adminNotified,
        adminReason,
        customerConfirmation,
        customerReason
      }
    });
  } catch (error: any) {
    console.error('Vercel inquiry submission error:', error);
    return res.status(500).json({
      error: error?.message || '문의 전송 중 오류가 발생했습니다. 다시 시도해주세요.'
    });
  }
}
