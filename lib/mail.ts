import nodemailer from "nodemailer";

/**
 * Envoi d'e-mails de notification à l'admin via SMTP (ex. Gmail : smtp.gmail.com, 465,
 * adresse Gmail + mot de passe d'application). Sans configuration, rien n'est envoyé.
 */
/** Variables SMTP manquantes (vide si tout est configuré). */
export function missingMailConfig(): string[] {
  const missing = ["SMTP_HOST", "SMTP_USER", "SMTP_PASS"].filter((k) => !process.env[k]?.trim());
  if (!process.env.NOTIFY_EMAIL?.trim() && !process.env.ADMIN_EMAILS?.includes("@")) missing.push("NOTIFY_EMAIL");
  return missing;
}

export async function notifyAdmin(subject: string, text: string, replyTo?: string): Promise<void> {
  const host = process.env.SMTP_HOST?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "");
  const to =
    process.env.NOTIFY_EMAIL?.trim() ||
    (process.env.ADMIN_EMAILS ?? "").split(/[\s,;]+/).map((e) => e.replace(/["'`]/g, "")).find((e) => e.includes("@"));
  if (!host || !user || !pass || !to) return;
  const port = Number(process.env.SMTP_PORT || 465);
  const transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
  await transporter.sendMail({ from: `RECONNECT <${user}>`, to, subject, text, replyTo });
}
