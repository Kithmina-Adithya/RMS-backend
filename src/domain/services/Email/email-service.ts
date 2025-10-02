import { EmailData } from "../../models/emails";
import { IEmailService } from "../../interfaces/repositories/email-repository";
import { UserEmailTemplates } from "../../Templates/Emails/User/user-email-templates";
import { UpdateUserRequest } from "../../models/user";
import { JobProfileDataSource } from "../../../data/interfaces/job-profile-datasource";
import { RoleDataSource } from "../../../data/data-sources/postgresql/role-data-source";

export class UserEmailService {
    constructor(
        private emailProvider: IEmailService,
        private jobProfileDataSource: JobProfileDataSource,
        private roleDataSource: RoleDataSource
    ) {}

    async sendWelcomeEmail(userEmail: string, username: string, temporaryPassword: string): Promise<boolean> {
        const emailData: EmailData = {
            to: userEmail,
            subject: 'Welcome to OREL RMS - Your Account Details',
            html: UserEmailTemplates.getWelcomeEmailTemplate(username, temporaryPassword),
            text: `Welcome ${username}! Your temporary password is: ${temporaryPassword}. Please change it after first login.`
        };

        return await this.emailProvider.sendEmail(emailData);
    }

    async sendUserUpdatedEmail(userEmail: string, username: string, userData: UpdateUserRequest): Promise<boolean> {

        const updatedFields: string[] = [];

        if (userData.name) updatedFields.push(`Name: ${userData.name}`);
        if (userData.password) updatedFields.push(`Password: ${userData.password}`);

        // get the job profile title for the ID
        if (userData.job_profile_id) {
            updatedFields.push(`Job Profile ID: ${userData.job_profile_id}`);
            // get the job profile name for this id
            const jobProfile = await this.jobProfileDataSource.findById(userData.job_profile_id);
            if (jobProfile) updatedFields.push(`Job Profile Name: ${jobProfile.job_profile_title}`);
        }

        // get the user role for the ID
        if (userData.role_id) {
            const userRole = await this.roleDataSource.getById(userData.role_id);
            if (userRole) updatedFields.push(`Role Name: ${userRole.role_name}`);
        }

        // get the user active status for the ID
        if (userData.is_active !== undefined) updatedFields.push(`Active Status: ${userData.is_active ? process.env.ACTIVE_STATUS : process.env.INACTIVE_STATUS}`);
        if (userData.profile_picture_url) updatedFields.push(`Profile Picture URL: ${userData.profile_picture_url}`);

        const emailData: EmailData = {
            to: userEmail,
            subject: 'OREL RMS - Your Account Has Been Updated',
            html: UserEmailTemplates.getUserUpdatedEmailTemplate(username, updatedFields),
            text: `Hello ${username}! Your account details have been updated.`
        };

        return await this.emailProvider.sendEmail(emailData);
    }

    async sendEmail(emailData: EmailData): Promise<boolean> {
        return await this.emailProvider.sendEmail(emailData);
    }
}