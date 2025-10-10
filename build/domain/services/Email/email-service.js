"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEmailService = void 0;
const user_email_templates_1 = require("../../Templates/Emails/User/user-email-templates");
class UserEmailService {
    constructor(emailProvider, jobProfileDataSource, roleDataSource) {
        this.emailProvider = emailProvider;
        this.jobProfileDataSource = jobProfileDataSource;
        this.roleDataSource = roleDataSource;
    }
    sendWelcomeEmail(userEmail, username, temporaryPassword) {
        return __awaiter(this, void 0, void 0, function* () {
            const emailData = {
                to: userEmail,
                subject: 'Welcome to OREL RMS - Your Account Details',
                html: user_email_templates_1.UserEmailTemplates.getWelcomeEmailTemplate(username, temporaryPassword),
                text: `Welcome ${username}! Your temporary password is: ${temporaryPassword}. Please change it after first login.`
            };
            return yield this.emailProvider.sendEmail(emailData);
        });
    }
    sendUserUpdatedEmail(userEmail, username, userData) {
        return __awaiter(this, void 0, void 0, function* () {
            const updatedFields = [];
            if (userData.name)
                updatedFields.push(`Name: ${userData.name}`);
            if (userData.password)
                updatedFields.push(`Password: ${userData.password}`);
            // get the job profile title for the ID
            if (userData.job_profile_id) {
                updatedFields.push(`Job Profile ID: ${userData.job_profile_id}`);
                // get the job profile name for this id
                const jobProfile = yield this.jobProfileDataSource.findById(userData.job_profile_id);
                if (jobProfile)
                    updatedFields.push(`Job Profile Name: ${jobProfile.job_profile_title}`);
            }
            // get the user role for the ID
            if (userData.role_id) {
                const userRole = yield this.roleDataSource.getById(userData.role_id);
                if (userRole)
                    updatedFields.push(`Role Name: ${userRole.role_name}`);
            }
            // get the user active status for the ID
            if (userData.is_active !== undefined)
                updatedFields.push(`Active Status: ${userData.is_active ? process.env.ACTIVE_STATUS : process.env.INACTIVE_STATUS}`);
            if (userData.profile_picture_url)
                updatedFields.push(`Profile Picture URL: ${userData.profile_picture_url}`);
            const emailData = {
                to: userEmail,
                subject: 'OREL RMS - Your Account Has Been Updated',
                html: user_email_templates_1.UserEmailTemplates.getUserUpdatedEmailTemplate(username, updatedFields),
                text: `Hello ${username}! Your account details have been updated.`
            };
            return yield this.emailProvider.sendEmail(emailData);
        });
    }
    sendEmail(emailData) {
        return __awaiter(this, void 0, void 0, function* () {
            return yield this.emailProvider.sendEmail(emailData);
        });
    }
}
exports.UserEmailService = UserEmailService;
