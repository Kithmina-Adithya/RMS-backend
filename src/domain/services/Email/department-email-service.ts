import { EmailData } from "../../models/emails";
import { IEmailService } from "../../interfaces/repositories/email-repository";
import { DepartmentEmailTemplates } from "../../Templates/Emails/Departments/department-email-templates";

export class DepartmentEmailService {
    constructor(private emailProvider: IEmailService) {}

    async sendDepartmentHeadRemovalEmail(email: string, departmentName: string): Promise<boolean> {
        const emailData: EmailData = {
            to: email,
            subject: `You have been removed as head of ${departmentName}`,
            html: DepartmentEmailTemplates.getDepartmentHeadRemovalEmailTemplate(departmentName),
            text: `You have been removed as the head of the ${departmentName} department. Please contact admin for more details.`
        };
        return this.emailProvider.sendEmail(emailData);
    }

    async sendDepartmentHeadAssignmentEmail(email: string, departmentName: string): Promise<boolean> {
        const emailData: EmailData = {
            to: email,
            subject: `You have been assigned as head of ${departmentName}`,
            html: DepartmentEmailTemplates.getDepartmentHeadAssignmentEmailTemplate(departmentName),
            text: `You have been assigned as the head of the ${departmentName} department. Congratulations!`
        };
        return this.emailProvider.sendEmail(emailData);
    }

    async sendDepartmentDeactivationEmail(email: string, departmentName: string): Promise<boolean> {
        const emailData: EmailData = {
            to: email,
            subject: `Your department ${departmentName} has been deactivated`,
            html: DepartmentEmailTemplates.getDepartmentDeactivationEmailTemplate(departmentName),
            text: `The ${departmentName} department you head has been deactivated. Please contact admin for more details.`
        };
        return this.emailProvider.sendEmail(emailData);
    }
}