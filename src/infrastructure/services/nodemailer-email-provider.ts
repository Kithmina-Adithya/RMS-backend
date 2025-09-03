import * as nodemailer from 'nodemailer';
import { IEmailService } from '../../domain/interfaces/repositories/email-repository';
import { EmailData } from '../../domain/models/emails';

export class NodemailerEmailProvider implements IEmailService {
    private transporter: nodemailer.Transporter;

    constructor() {
        // Configure your email service here
        this.transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587'),
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    async sendEmail(emailData: EmailData): Promise<boolean> {
        try {
            const mailOptions = {
                from: process.env.FROM_EMAIL || 'noreply@orelit.com',
                to: emailData.to,
                subject: emailData.subject,
                text: emailData.text,
                html: emailData.html,
                attachments: emailData.attachments?.map(attachment => ({
                    filename: attachment.filename,
                    content: attachment.content,
                    contentType: attachment.contentType
                }))
            };

            const info = await this.transporter.sendMail(mailOptions);
            console.log('Email sent: ' + info.messageId);
            return true;
        } catch (error) {
            console.error('Error sending email:', error);
            return false;
        }
    }

    async sendWelcomeEmail(userEmail: string, username: string, temporaryPassword: string): Promise<boolean> {
        // This method is not needed in the provider as it's handled by the EmailService
        throw new Error('Use EmailService.sendWelcomeEmail instead');
    }

    async sendPasswordResetEmail(userEmail: string, username: string, newPassword: string): Promise<boolean> {
        // This method is not needed in the provider as it's handled by the EmailService
        throw new Error('Use EmailService.sendPasswordResetEmail instead');
    }
}