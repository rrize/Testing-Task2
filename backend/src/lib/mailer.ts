import nodemailer from 'nodemailer';

export function createMailTransport() {
  const host = process.env.MAILTRAP_HOST || process.env.SMTP_HOST;
  const port = Number(process.env.MAILTRAP_PORT || process.env.SMTP_PORT || 2525);
  const user = process.env.MAILTRAP_USER || process.env.SMTP_USER || process.env.SMTP_USERNAME;
  const pass = process.env.MAILTRAP_PASS || process.env.SMTP_PASS || process.env.SMTP_PASSWORD;

  if (!host || !user || !pass) {
    throw new Error('Mailtrap env vars are missing. Set MAILTRAP_HOST, MAILTRAP_USER, MAILTRAP_PASS');
  }

  return nodemailer.createTransport({
    host,
    port,
    secure: false,
    auth: { user, pass }
  });
}

export async function sendPasswordResetEmail(to: string, resetUrl: string) {
  const transporter = createMailTransport();
  await transporter.verify();
  await transporter.sendMail({
    from: 'no-reply@example.com',
    to,
    subject: 'Password reset',
    text: `Reset your password: ${resetUrl}`
  });
}


