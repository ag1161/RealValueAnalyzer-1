import { MailService } from '@sendgrid/mail';

if (!process.env.SENDGRID_API_KEY) {
  throw new Error("SENDGRID_API_KEY environment variable must be set");
}

const mailService = new MailService();
mailService.setApiKey(process.env.SENDGRID_API_KEY);

interface EmailParams {
  to: string;
  from: {
    email: string;
    name: string;
  } | string;
  subject: string;
  text?: string;
  html?: string;
}

/**
 * Sends an email using SendGrid
 * @param params Email parameters
 * @returns Promise<boolean> Success status
 */
export async function sendEmail(params: EmailParams): Promise<boolean> {
  try {
    await mailService.send({
      to: params.to,
      from: params.from,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}

/**
 * Generates a random verification code
 * @param length Length of the code
 * @returns String verification code
 */
export function generateVerificationCode(length: number = 6): string {
  const chars = '0123456789';
  let code = '';
  
  for (let i = 0; i < length; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return code;
}

/**
 * Sends a verification code to a user's email
 * @param email User's email address
 * @param verificationCode Verification code to send
 * @returns Promise<boolean> Success status
 */
export async function sendVerificationEmail(email: string, verificationCode: string): Promise<boolean> {
  const params: EmailParams = {
    to: email,
    from: 'noreply@reipro.io', // Use a domain that's verified in your SendGrid account
    subject: 'Your Verification Code for REI Analysis',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 5px;">
        <div style="text-align: center; margin-bottom: 20px;">
          <h1 style="color: #2E5BFF; margin: 0;">REI<span style="color: #00C48C;">Analysis</span></h1>
        </div>
        <div style="margin-bottom: 30px;">
          <h2 style="color: #333; font-size: 20px;">Verify Your Account</h2>
          <p style="color: #666; line-height: 1.6;">
            Thank you for registering with REI Analysis. Please use the following code to verify your account:
          </p>
          <div style="text-align: center; margin: 30px 0;">
            <div style="display: inline-block; background-color: #f5f5f5; padding: 15px 30px; border-radius: 5px; letter-spacing: 5px; font-size: 24px; font-weight: bold; color: #333;">
              ${verificationCode}
            </div>
          </div>
          <p style="color: #666; line-height: 1.6;">
            This code will expire in 30 minutes. If you did not request this code, please ignore this email.
          </p>
        </div>
        <div style="border-top: 1px solid #e0e0e0; padding-top: 20px; color: #999; font-size: 12px; text-align: center;">
          <p>&copy; ${new Date().getFullYear()} REI Analysis. All rights reserved.</p>
          <p>This is an automated message, please do not reply to this email.</p>
        </div>
      </div>
    `,
  };
  
  return await sendEmail(params);
}