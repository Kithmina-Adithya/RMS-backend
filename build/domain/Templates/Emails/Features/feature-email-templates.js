"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeatureEmailTemplates = void 0;
class FeatureEmailTemplates {
    static getFeatureAssignmentEmailTemplate(username, assignedFeatures) {
        const featureListHtml = assignedFeatures.map(feature => `
            <li style="margin: 8px 0; padding: 10px; background-color: #f8f9fa; border-left: 4px solid #007bff; border-radius: 3px;">
                <strong>${feature.feature_name || feature.feature_id}</strong>
            </li>
        `).join('');
        return `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>New Features Assigned - OREL RMS</title>
                </head>
                <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
                        <h1 style="color: #2c3e50; text-align: center;">New Features Assigned!</h1>
                        
                        <p>Hello <strong>${username}</strong>,</p>
                        
                        <p>Great news! New custom features have been assigned to your OREL RMS account:</p>
                        
                        <div style="margin: 20px 0;">
                            <h3 style="color: #2c3e50; margin-bottom: 15px;">Assigned Features:</h3>
                            <ul style="list-style: none; padding: 0; margin: 0;">
                                ${featureListHtml}
                            </ul>
                        </div>
                        
                        <div style="background-color: #d1ecf1; border: 1px solid #bee5eb; border-radius: 5px; padding: 15px; margin: 20px 0;">
                            <h4 style="margin-top: 0; color: #0c5460;">
                                Important: Sign Out & Sign In Required
                            </h4>
                            <p style="margin-bottom: 0;">
                                If you are currently logged into the system, please <strong>sign out and sign back in</strong> 
                                to activate these new features. This ensures that your session has the latest permissions and access rights.
                            </p>
                        </div>
                        
                        <div style="background-color: #d4edda; border: 1px solid #c3e6cb; border-radius: 5px; padding: 15px; margin: 20px 0;">
                            <p style="margin: 0;">
                                <strong>Tip:</strong> Once you sign back in, you'll find these new features available in your dashboard or navigation menu.
                            </p>
                        </div>
                        
                        <p>If you have any questions about these new features or need assistance accessing them, please contact your system administrator.</p>
                        
                        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                        
                        <p style="text-align: center; color: #666; font-size: 14px;">
                            Best regards,<br>
                            <strong>OREL RMS Team</strong>
                        </p>
                        
                        <p style="text-align: center; color: #999; font-size: 12px;">
                            This is an automated message. Please do not reply to this email.
                        </p>
                    </div>
                </body>
            </html>
        `;
    }
}
exports.FeatureEmailTemplates = FeatureEmailTemplates;
