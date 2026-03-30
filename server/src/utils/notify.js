import nodemailer from 'nodemailer';

/**
 * Sends a simple email notification when SMTP is configured.
 * Falls back to console log for local development (beginner-friendly).
 */
export async function notifyShopOwnerEmail(toEmail, subject, text) {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, EMAIL_FROM } = process.env;
  if (!SMTP_HOST || !SMTP_USER) {
    console.log('[notify:email]', subject, '\n', text);
    return { sent: false, reason: 'SMTP not configured' };
  }
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
  await transporter.sendMail({
    from: EMAIL_FROM || 'QuickWash <noreply@quickwash.local>',
    to: toEmail,
    subject,
    text,
  });
  return { sent: true };
}

export function notifySmsPlaceholder(phone, message) {
  // Integrate Twilio / MSG91 here; log for demo
  console.log('[notify:sms]', phone, message);
  return { sent: false, reason: 'SMS provider not wired (see notify.js)' };
}
