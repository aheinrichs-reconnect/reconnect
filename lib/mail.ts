import nodemailer from "nodemailer";

const DEFAULT_HOST = "smtp.gmail.com";
const DEFAULT_PORT = 465;
const DEFAULT_USER = "alexandre@heinrichs.coach";

const isHost = (v?: string) => !!v && /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(v.trim());
const isEmail = (v?: string) => !!v && /^[^\s@"'`]+@[^\s@"'`]+\.[^\s@"'`]+$/.test(v.trim());

/**
 * Réglages SMTP. Seul SMTP_PASS (mot de passe d'application Gmail) est obligatoire :
 * hôte, port, expéditeur et destinataire ont des valeurs par défaut, et une valeur
 * invalide saisie dans Vercel est ignorée.
 */
function mailConfig() {
  const host = isHost(process.env.SMTP_HOST) ? process.env.SMTP_HOST!.trim() : DEFAULT_HOST;
  const portNum = Number(process.env.SMTP_PORT?.trim());
  const port = [25, 465, 587, 2525].includes(portNum) ? portNum : DEFAULT_PORT;
  const user = isEmail(process.env.SMTP_USER) ? process.env.SMTP_USER!.trim() : DEFAULT_USER;
  const pass = (process.env.SMTP_PASS ?? "").replace(/\s+/g, "");
  const to = isEmail(process.env.NOTIFY_EMAIL) ? process.env.NOTIFY_EMAIL!.trim() : user;
  return { host, port, user, pass, to };
}

/** Réglages manquants (vide si tout est prêt). */
export function missingMailConfig(): string[] {
  return mailConfig().pass ? [] : ["SMTP_PASS"];
}

export async function notifyAdmin(subject: string, text: string, replyTo?: string): Promise<void> {
  const { host, port, user, pass, to } = mailConfig();
  if (!pass) return;
  const transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } });
  await transporter.sendMail({ from: `RECONNECT <${user}>`, to, subject, text, replyTo });
}
