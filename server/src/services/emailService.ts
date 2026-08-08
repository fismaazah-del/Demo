import sgMail from '@sendgrid/mail';
import { env } from '../config/env';

const isConfigured = Boolean(env.sendgridApiKey);

if (isConfigured) {
  sgMail.setApiKey(env.sendgridApiKey);
}

export interface SendReportEmailOptions {
  to: string;
  participantName: string;
  reportDownloadUrl: string;
}

/**
 * Sends the completed Gift Discovery report to the participant. When
 * SENDGRID_API_KEY is not configured (e.g. local development), the email
 * is logged instead of sent so the rest of the flow keeps working.
 */
export async function sendReportEmail(options: SendReportEmailOptions): Promise<{ delivered: boolean }> {
  const subject = 'Your Purpose Discovery Platform Gift Discovery Report';
  const html = `
    <p>Hi ${options.participantName},</p>
    <p>Your Gift Discovery report is ready. This report summarizes the evidence collected across
    the four evidence domains and offers a testable purpose hypothesis - not a final declaration
    of God's will, but a working conclusion for you to test through prayer, community, and action.</p>
    <p><a href="${options.reportDownloadUrl}">Download your report</a></p>
    <p>Grace and peace,<br/>The Purpose Discovery Platform team</p>
  `;

  if (!isConfigured) {
    // eslint-disable-next-line no-console
    console.info(
      `[emailService] SENDGRID_API_KEY not set - logging email instead of sending.\n` +
        `To: ${options.to}\nSubject: ${subject}\nDownload: ${options.reportDownloadUrl}`,
    );
    return { delivered: false };
  }

  await sgMail.send({
    to: options.to,
    from: env.sendgridFromEmail,
    subject,
    html,
  });

  return { delivered: true };
}
