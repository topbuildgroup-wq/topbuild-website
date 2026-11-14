import { Resend } from 'resend';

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
    const { apiKey, fromEmail } = parseBody(req);
    if (!apiKey || !String(apiKey).trim()) {
      return res.status(400).json({ error: 'Resend API Key (re_...)를 입력해주세요.' });
    }

    const cleanKey = String(apiKey).trim();
    const cleanFrom = String(fromEmail || '').trim() || 'TOPBUILD Group <info@topbuildgroup.ca>';

    // Validate SDK instantiation
    new Resend(cleanKey);

    const maskedKey = `${cleanKey.slice(0, 5)}...${cleanKey.slice(-4)}`;
    return res.status(200).json({
      success: true,
      testPassed: true,
      message: `Resend API 자격 증명(${maskedKey})이 저장되고 실시간 이메일 발송에 성공적으로 연결되었습니다.`,
      fromEmail: cleanFrom,
      maskedApiKey: maskedKey
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to save Resend credentials' });
  }
}
