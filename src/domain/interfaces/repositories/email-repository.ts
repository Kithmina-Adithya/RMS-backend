import { EmailData } from "../../models/emails";

export interface IEmailService {
  sendEmail(emailData: EmailData): Promise<boolean>;
  sendWelcomeEmail(userEmail: string, username: string, temporaryPassword: string): Promise<boolean>;
  sendPasswordResetEmail(userEmail: string, username: string, newPassword: string): Promise<boolean>;
}