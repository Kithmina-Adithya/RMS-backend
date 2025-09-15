import { EmailData } from "../../models/emails";
import { IEmailService } from "../../interfaces/repositories/email-repository";
import { FeatureEmailTemplates } from "../../Templates/Emails/Features/feature-email-templates";
import { Feature } from "../../models/feature";

export class FeatureEmailService {
    constructor(private emailProvider: IEmailService) {}   
    
    async sendFeatureAssignmentEmail(userEmail: string, username: string, assignedFeatures: Feature[]): Promise<boolean> {
        const featureNames = assignedFeatures.map(feature => feature.feature_name || feature.feature_id).join(', ');
        
        const emailData: EmailData = {
            to: userEmail,
            subject: 'OREL RMS - New Features Assigned to Your Account',
            html: FeatureEmailTemplates.getFeatureAssignmentEmailTemplate(username, assignedFeatures),
            text: `Hello ${username}, new features have been assigned to your account: ${featureNames}. Please sign out and sign back in to access these features.`
        };

        return await this.emailProvider.sendEmail(emailData);
    }
}