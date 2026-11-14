const FIRESTORE_DOC_URL =
  'https://firestore.googleapis.com/v1/projects/gen-lang-client-0699366457/databases/ai-studio-topbuildconstruc-b3366507-8c39-4e74-b827-62bdf97eb40e/documents/site_content/main';

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let apiKey = process.env.RESEND_API_KEY?.trim() || '';
  let fromEmail = process.env.RESEND_FROM_EMAIL?.trim() || '';
  let adminEmail = 'info@topbuildgroup.ca';

  try {
    const docRes = await fetch(FIRESTORE_DOC_URL);
    if (docRes.ok) {
      const data: any = await docRes.json();
      const tFields = data?.fields?.emailTemplates?.mapValue?.fields;
      if (tFields) {
        if (!apiKey && tFields.resendApiKey?.stringValue) apiKey = tFields.resendApiKey.stringValue.trim();
        if (!fromEmail && tFields.resendFromEmail?.stringValue) fromEmail = tFields.resendFromEmail.stringValue.trim();
        if (tFields.adminRecipientEmail?.stringValue) adminEmail = tFields.adminRecipientEmail.stringValue.trim();
      }
    }
  } catch {
    // ignore fallback errors
  }

  const isConfigured = Boolean(apiKey);
  const resolvedFrom = fromEmail || 'TOPBUILD Group <info@topbuildgroup.ca>';
  const maskedKey = isConfigured ? `${apiKey.slice(0, 5)}...${apiKey.slice(-4)}` : null;

  return res.status(200).json({
    configured: isConfigured,
    fromEmail: resolvedFrom,
    recipientEmail: adminEmail,
    hasApiKey: isConfigured,
    maskedApiKey: maskedKey,
    message: isConfigured
      ? 'Resend API is active and ready to deliver real emails.'
      : 'RESEND_API_KEY is missing in settings. System will log inquiries and provide instant in-app alerts.'
  });
}
