import { EmailData } from "../models/emails";
import { IEmailService } from "../interfaces/repositories/email-repository";
import { UserEmailTemplates } from "../Templates/Emails/User/user-email-templates";

export class EmailService {
    constructor(private emailProvider: IEmailService) {}   
    
    async sendWelcomeEmail(userEmail: string, username: string, temporaryPassword: string): Promise<boolean> {
        const emailData: EmailData = {
        to: userEmail,
        subject: 'Welcome to OREL RMS - Your Account Details',
        html: UserEmailTemplates.getWelcomeEmailTemplate(username, temporaryPassword),
        text: `Welcome ${username}! Your temporary password is: ${temporaryPassword}. Please change it after first login.`
        };

        return await this.emailProvider.sendEmail(emailData);
    }
}