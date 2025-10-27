export class CandidateEmailTemplates {
    static getRecruitmentEmailTemplate(
            candidateName: string,
            position: string,
            department: string,
            joinDate: string,
            salaryPackage: string
        ): string {
            return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to OREL</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background-color: #2c3e50;
                color: white;
                padding: 20px;
                text-align: center;
                border-radius: 5px 5px 0 0;
            }
            .content {
                background-color: #f9f9f9;
                padding: 30px;
                border: 1px solid #ddd;
                border-radius: 0 0 5px 5px;
            }
            .details-box {
                background-color: white;
                border-left: 4px solid #3498db;
                padding: 15px;
                margin: 20px 0;
            }
            .detail-row {
                margin: 10px 0;
                padding: 8px 0;
                border-bottom: 1px solid #eee;
            }
            .detail-label {
                font-weight: bold;
                color: #2c3e50;
                display: inline-block;
                min-width: 150px;
            }
            .detail-value {
                color: #555;
            }
            .highlight {
                background-color: #3498db;
                color: white;
                padding: 15px;
                border-radius: 5px;
                margin: 20px 0;
                text-align: center;
                font-size: 18px;
                font-weight: bold;
            }
            .footer {
                margin-top: 30px;
                padding-top: 20px;
                border-top: 2px solid #ddd;
                font-size: 14px;
                color: #666;
            }
            .cta-button {
                display: inline-block;
                padding: 12px 30px;
                background-color: #27ae60;
                color: white;
                text-decoration: none;
                border-radius: 5px;
                margin: 20px 0;
                font-weight: bold;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🎉 Congratulations!</h1>
        </div>
        <div class="content">
            <p>Dear ${candidateName},</p>
            
            <p>We are delighted to inform you that you have been selected to join OREL Corporation! On behalf of the entire team, I would like to extend our warmest welcome to you.</p>
            
            <div class="highlight">
                Welcome to the OREL Family!
            </div>
            
            <p>Your skills, experience, and passion impressed us throughout the recruitment process, and we are excited to have you as part of our growing team.</p>
            
            <div class="details-box">
                <h3 style="margin-top: 0; color: #2c3e50;">📋 Your Employment Details</h3>
                <div class="detail-row">
                    <span class="detail-label">Position:</span>
                    <span class="detail-value">${position}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Department:</span>
                    <span class="detail-value">${department}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Join Date:</span>
                    <span class="detail-value">${joinDate}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Salary Package:</span>
                    <span class="detail-value">${salaryPackage}</span>
                </div>
            </div>
            
            <h3>📅 What to Expect on Your First Day:</h3>
            <ul>
                <li>Please report to the HR Department at 9:00 AM</li>
                <li>Bring original documents for verification (NIC, Educational Certificates, etc.)</li>
                <li>Business casual attire is recommended</li>
                <li>You will receive your employee ID and access cards</li>
                <li>Orientation and onboarding sessions will be conducted</li>
            </ul>
            
            <h3>📄 Documents Required:</h3>
            <ul>
                <li>National Identity Card (Original & Copy)</li>
                <li>Educational Certificates (Original & Copies)</li>
                <li>Professional Certifications (if applicable)</li>
                <li>Two passport-size photographs</li>
                <li>Bank account details for salary processing</li>
            </ul>
            
            <p>Should you have any questions or need clarification on anything, please do not hesitate to contact our HR Department.</p>
            
            <p>We look forward to seeing you on <strong>${joinDate}</strong> and embarking on this exciting journey together!</p>
            
            <div class="footer">
                <p><strong>Best regards,</strong><br>
                Human Resources Department<br>
                OREL Corporation<br>
                Email: hr@orel.com<br>
                Phone: +94 XX XXX XXXX</p>
                
                <p style="font-size: 12px; color: #999; margin-top: 20px;">
                    This is an automated email from OREL RMS. Please do not reply directly to this email.
                </p>
            </div>
        </div>
    </body>
    </html>
            `;
        }

        static getCustomRecruitmentEmailTemplate(
            candidateName: string,
            emailBody: string
        ): string {
            return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to OREL</title>
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background-color: #2c3e50;
                color: white;
                padding: 20px;
                text-align: center;
                border-radius: 5px 5px 0 0;
            }
            .content {
                background-color: #f9f9f9;
                padding: 30px;
                border: 1px solid #ddd;
                border-radius: 0 0 5px 5px;
            }
            .footer {
                margin-top: 30px;
                padding-top: 20px;
                border-top: 2px solid #ddd;
                font-size: 14px;
                color: #666;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🎉 Congratulations!</h1>
        </div>
        <div class="content">
            <p>Dear ${candidateName},</p>
            
            ${emailBody}
            
            <div class="footer">
                <p><strong>Best regards,</strong><br>
                Human Resources Department<br>
                OREL Corporation<br>
                Email: hr@orel.com<br>
                Phone: +94 XX XXX XXXX</p>
                
                <p style="font-size: 12px; color: #999; margin-top: 20px;">
                    This is an automated email from OREL RMS. Please do not reply directly to this email.
                </p>
            </div>
        </div>
    </body>
    </html>
        `;
    }
}