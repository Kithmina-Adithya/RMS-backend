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
exports.FeatureEmailService = void 0;
const feature_email_templates_1 = require("../../Templates/Emails/Features/feature-email-templates");
class FeatureEmailService {
    constructor(emailProvider) {
        this.emailProvider = emailProvider;
    }
    sendFeatureAssignmentEmail(userEmail, username, assignedFeatures) {
        return __awaiter(this, void 0, void 0, function* () {
            const featureNames = assignedFeatures.map(feature => feature.feature_name || feature.feature_id).join(', ');
            const emailData = {
                to: userEmail,
                subject: 'OREL RMS - New Features Assigned to Your Account',
                html: feature_email_templates_1.FeatureEmailTemplates.getFeatureAssignmentEmailTemplate(username, assignedFeatures),
                text: `Hello ${username}, new features have been assigned to your account: ${featureNames}. Please sign out and sign back in to access these features.`
            };
            return yield this.emailProvider.sendEmail(emailData);
        });
    }
}
exports.FeatureEmailService = FeatureEmailService;
