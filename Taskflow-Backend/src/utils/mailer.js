import nodemailer from 'nodemailer';
const transporter = process.env.SMTP_HOST
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
    })
 : null;

export async function sendMail({ to, subject, text }) {
  if (!transporter) {
    console.log(`\n--- EMAIL (not sent: no SMTP configured) ---\nTo: ${to}\nSubject: ${subject}\n\n${text}\n--------------------------------------------\n`);
    return;
  }
  await transporter.sendMail({ from: process.env.MAIL_FROM || 'TaskFlow <no-reply@taskflow.local>', to, subject, text });
};