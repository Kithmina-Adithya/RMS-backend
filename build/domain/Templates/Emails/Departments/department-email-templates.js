"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepartmentEmailTemplates = void 0;
class DepartmentEmailTemplates {
    static getDepartmentHeadRemovalEmailTemplate(departmentName) {
        return `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Department Head Removal - OREL RMS</title>
                </head>
                <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
                        <h1 style="color: #c0392b; text-align: center;">Department Head Role Update</h1>
                        <p>Hello,</p>
                        <p>
                            This is to inform you that you have been <strong>removed</strong> as the head of the 
                            <strong>${departmentName}</strong> department.
                        </p>
                        <div style="background-color: #f8d7da; border: 1px solid #f5c6cb; border-radius: 5px; padding: 15px; margin: 20px 0;">
                            <p style="margin: 0;">
                                If you have any questions regarding this change, please contact your system administrator.
                            </p>
                        </div>
                        <div style="background-color: #d1ecf1; border: 1px solid #bee5eb; border-radius: 5px; padding: 15px; margin: 20px 0;">
                            <h4 style="margin-top: 0; color: #0c5460;">
                                Important: Sign Out & Sign In Required
                            </h4>
                            <p style="margin-bottom: 0;">
                                If you are currently logged into the system, please <strong>sign out and sign back in</strong> with the same credentials to ensure your account reflects the latest changes.
                            </p>
                        </div>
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
    static getDepartmentHeadAssignmentEmailTemplate(departmentName) {
        return `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Department Head Assignment - OREL RMS</title>
                </head>
                <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
                        <h1 style="color: #2c3e50; text-align: center;">Congratulations!</h1>
                        <p>Hello,</p>
                        <p>
                            You have been <strong>assigned</strong> as the new head of the 
                            <strong>${departmentName}</strong> department.
                        </p>
                        <div style="background-color: #d4edda; border: 1px solid #c3e6cb; border-radius: 5px; padding: 15px; margin: 20px 0;">
                            <p style="margin: 0;">
                                Please log in to your account to review your new responsibilities and department details.
                            </p>
                        </div>
                        <div style="background-color: #d1ecf1; border: 1px solid #bee5eb; border-radius: 5px; padding: 15px; margin: 20px 0;">
                            <h4 style="margin-top: 0; color: #0c5460;">
                                Important: Sign Out & Sign In Required
                            </h4>
                            <p style="margin-bottom: 0;">
                                If you are currently logged into the system, please <strong>sign out and sign back in</strong> with the same credentials to activate your new role and permissions.
                            </p>
                        </div>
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
    static getDepartmentDeactivationEmailTemplate(departmentName) {
        return `
            <!DOCTYPE html>
            <html>
                <head>
                    <meta charset="utf-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Department Deactivation - OREL RMS</title>
                </head>
                <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
                    <div style="background-color: #f8f9fa; padding: 20px; border-radius: 5px;">
                        <h1 style="color: #c0392b; text-align: center;">Department Deactivation Notice</h1>
                        <p>Hello,</p>
                        <p>
                            This is to inform you that the <strong>${departmentName}</strong> department has been <strong>deactivated</strong>.
                        </p>
                        <div style="background-color: #f8d7da; border: 1px solid #f5c6cb; border-radius: 5px; padding: 15px; margin: 20px 0;">
                            <p style="margin: 0;">
                                As the department head, you will no longer have access to manage this department. If you have any questions regarding this change, please contact your system administrator.
                            </p>
                        </div>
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
exports.DepartmentEmailTemplates = DepartmentEmailTemplates;
