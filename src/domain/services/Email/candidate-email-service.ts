import { EmailData } from "../../models/emails";
import { IEmailService } from "../../interfaces/repositories/email-repository";
import { CandidateEmailTemplates } from "../../Templates/Emails/Candidate/candidate-email-templates";

export class CandidateEmailService {
    constructor(private emailProvider: IEmailService) {}

    async sendRecruitmentEmail(
        candidateEmail: string,
        candidateName: string,
        position: string,
        department: string,
        joinDate: Date,
        salaryPackage: string,
        customSubject?: string,
        customBody?: string
    ): Promise<boolean> {
        // Format the join date
        const formattedJoinDate = new Date(joinDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        let emailHtml: string;
        let emailSubject: string;

        // If custom email body is provided, use it; otherwise use the default template
        if (customBody) {
            emailHtml = CandidateEmailTemplates.getRecruitmentEmailTemplate(
                candidateName,
                position,
                department,
                formattedJoinDate,
                salaryPackage,
                customBody
            );
            emailSubject = customSubject || 'Congratulations! You Have Been Selected to Join OREL Corporation';
        } else {
            emailHtml = CandidateEmailTemplates.getRecruitmentEmailTemplate(
                candidateName,
                position,
                department,
                formattedJoinDate,
                salaryPackage,
                `We are delighted to inform you that you have been selected to join OREL Corporation! On behalf of the entire team, I would like to extend our warmest welcome to you.`
            );
            emailSubject = customSubject || 'Congratulations! You Have Been Selected to Join OREL Corporation';
        }

        const emailData: EmailData = {
            to: candidateEmail,
            subject: emailSubject,
            html: emailHtml,
            text: `Congratulations ${candidateName}! You have been selected to join OREL Corporation as ${position}. Your joining date is ${formattedJoinDate}.`
        };

        return await this.emailProvider.sendEmail(emailData);
    }

    async sendEmail(emailData: EmailData): Promise<boolean> {
        return await this.emailProvider.sendEmail(emailData);
    }
}