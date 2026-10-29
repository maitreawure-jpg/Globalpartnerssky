import { ReplitConnectors } from "@replit/connectors-sdk";

const connectors = new ReplitConnectors();
const recipient = "contact@globalpartnersky.fi";
const sender = "Globalpartnersky <contact@globalpartnersky.fi>";

type MailRequest = {
  subject: string;
  text: string;
  replyTo?: string;
  idempotencyKey: string;
};

export class MailDeliveryError extends Error {
  constructor(readonly status: number) {
    super("Transactional email delivery failed");
    this.name = "MailDeliveryError";
  }
}

export async function sendGlobalpartnerskyEmail(mail: MailRequest): Promise<void> {
  const response = await connectors.proxy("resend", "/emails", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": mail.idempotencyKey,
    },
    body: JSON.stringify({
      from: sender,
      to: recipient,
      subject: mail.subject,
      text: mail.text,
      ...(mail.replyTo ? { reply_to: mail.replyTo } : {}),
    }),
  });

  if (!response.ok) {
    throw new MailDeliveryError(response.status);
  }

  await response.json();
}
