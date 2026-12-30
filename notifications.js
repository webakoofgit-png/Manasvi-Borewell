import { createTransport } from "nodemailer";
import business from "./src/business.json" with { type: "json" };

export function createNotifier(env, transport = createTransport) {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, SMTP_FROM, LEAD_EMAIL } = env;
  if (
    ![
      SMTP_HOST,
      SMTP_USER,
      SMTP_PASS,
      SMTP_FROM,
      LEAD_EMAIL,
      env.SMTP_PORT,
    ].some(Boolean)
  )
    return null;
  const port = Number(env.SMTP_PORT || 465);
  if (
    !SMTP_HOST ||
    !SMTP_USER ||
    !SMTP_PASS ||
    !Number.isInteger(port) ||
    port < 1 ||
    port > 65535
  )
    throw Error(
      "Set SMTP_HOST, SMTP_USER, SMTP_PASS and a valid SMTP_PORT for enquiry alerts.",
    );
  const mailer = transport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  const notify = (record) =>
    mailer.sendMail({
      from: SMTP_FROM || SMTP_USER,
      to: LEAD_EMAIL || business.email,
      subject: "Manasvi website | New " + record.kind,
      text: Object.entries(record)
        .filter(([, value]) => value)
        .map(([key, value]) => key + ": " + value)
        .join("\n"),
    });
  notify.verify = () => mailer.verify();
  notify.reset = (to, link) =>
    mailer.sendMail({
      from: SMTP_FROM || SMTP_USER,
      to,
      subject: "Set your Manasvi password",
      text:
        "Open this link within 20 minutes to choose a password. If you did not request it, ignore this message.\n" +
        link,
    });
  return notify;
}
