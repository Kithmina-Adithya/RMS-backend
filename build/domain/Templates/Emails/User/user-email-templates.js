"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserEmailTemplates = void 0;
class UserEmailTemplates {
    static getWelcomeEmailTemplate(username, temporaryPassword) {
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to OREL RMS</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
            <h1 style="color: #2c3e50; text-align: center;">Welcome to OREL RMS</h1>
            
            <p>Hello <strong>${username}</strong>,</p>
            
            <p>Your account has been successfully created. Here are your login credentials:</p>
            
            <div style="background-color: #e8f4fd; padding: 15px; border-radius: 3px; margin: 20px 0;">
              <p><strong>Username:</strong> ${username}</p>
              <p><strong>Temporary Password:</strong> <code style="background-color: #fff; padding: 2px 6px; border-radius: 3px;">${temporaryPassword}</code></p>
            </div>
            
            <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 3px; padding: 15px; margin: 20px 0;">
              <p><strong>Important:</strong> Please change your password after your first login for security purposes.</p>
            </div>
            
            <p>If you have any questions, please contact your system administrator.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="text-align: center; color: #666; font-size: 14px;">
              Best regards,<br>
              OREL RMS Team
            </p>
          </div>
        </body>
      </html>
    `;
    }
    static getUserUpdatedEmailTemplate(username, updatedFields) {
        const fieldsList = updatedFields.map(field => `<li style="margin: 5px 0;">${field}</li>`).join('');
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Account Updated - OREL RMS</title>
        </head>
        <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
          <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
            <h1 style="color: #2c3e50; text-align: center;">Account Updated - OREL RMS</h1>
            
            <p>Hello <strong>${username}</strong>,</p>
            
            <p>Your account information has been successfully updated by the system administrator.</p>
            
            <div style="background-color: #e8f4fd; padding: 15px; border-radius: 3px; margin: 20px 0;">
              <p><strong>Updated Fields:</strong></p>
              <ul style="margin: 10px 0; padding-left: 20px;">
                ${fieldsList}
              </ul>
            </div>
            
            ${updatedFields.includes('Password') ? `
            <div style="background-color: #fff3cd; border: 1px solid #ffeaa7; border-radius: 3px; padding: 15px; margin: 20px 0;">
              <p><strong>Important:</strong> Your password has been changed. Please use your new credentials to log in and consider changing your password for security purposes.</p>
            </div>
            ` : ''}
            
            ${updatedFields.includes('Account Status') ? `
            <div style="background-color: ${updatedFields.includes('Account Status: Deactivated') ? '#f8d7da' : '#d4edda'}; border: 1px solid ${updatedFields.includes('Account Status: Deactivated') ? '#f5c6cb' : '#c3e6cb'}; border-radius: 3px; padding: 15px; margin: 20px 0;">
              <p><strong>Notice:</strong> Your account status has been modified. Please contact your system administrator if you have any concerns.</p>
            </div>
            ` : ''}
            
            <p>If you have any questions about these changes or did not expect this update, please contact your system administrator immediately.</p>
            
            <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
            
            <p style="text-align: center; color: #666; font-size: 14px;">
              Best regards,<br>
              OREL RMS Team
            </p>
          </div>
        </body>
      </html>
    `;
    }
}
exports.UserEmailTemplates = UserEmailTemplates;
