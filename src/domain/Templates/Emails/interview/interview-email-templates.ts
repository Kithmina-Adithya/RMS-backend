export class InterviewEmailTemplates {
    
    static getCandidateCancellationEmailTemplate(
        candidateName: string,
        interviewDate: Date,
        timeSlot: string,
        meetingURL?: string
    ): string {
        const formattedDate = new Date(interviewDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background-color: #d32f2f; padding: 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: bold;">
                                            Interview Cancellation Notice
                                        </h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            Dear <strong>${candidateName}</strong>,
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            We regret to inform you that your scheduled interview has been <strong style="color: #d32f2f;">canceled</strong> due to the vacancy being closed.
                                        </p>
                                        
                                        <!-- Interview Details Box -->
                                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; border-radius: 6px; margin: 30px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">
                                                        Interview Details:
                                                    </h3>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Date:</strong> ${formattedDate}
                                                    </p>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Time:</strong> ${timeSlot}
                                                    </p>
                                                    ${meetingURL ? `
                                                        <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                            <strong>Meeting URL:</strong> <span style="color: #999999; text-decoration: line-through;">${meetingURL}</span>
                                                        </p>
                                                    ` : ''}
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            We apologize for any inconvenience this may cause. We will keep your application on file and reach out if similar opportunities become available in the future.
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            If you have any questions, please don't hesitate to contact us.
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 30px 0 0 0;">
                                            Best regards,<br>
                                            <strong>HR Department</strong>
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9f9f9; padding: 20px 30px; text-align: center; border-top: 1px solid #eeeeee;">
                                        <p style="color: #999999; font-size: 12px; margin: 0; line-height: 1.4;">
                                            This is an automated message. Please do not reply to this email.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `;
    }

    /**
     * Email template for interviewer notification
     */
    static getInterviewerCancellationEmailTemplate(
        candidateName: string,
        interviewDate: Date,
        timeSlot: string,
        meetingURL?: string
    ): string {
        const formattedDate = new Date(interviewDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background-color: #ff6f00; padding: 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: bold;">
                                            Interview Canceled
                                        </h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            Dear Team Member,
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            The following interview has been <strong style="color: #ff6f00;">canceled</strong> as the associated vacancy has been closed.
                                        </p>
                                        
                                        <!-- Interview Details Box -->
                                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fff8e1; border-left: 4px solid #ff6f00; margin: 30px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">
                                                        Interview Details:
                                                    </h3>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Candidate:</strong> ${candidateName}
                                                    </p>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Date:</strong> ${formattedDate}
                                                    </p>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Time:</strong> ${timeSlot}
                                                    </p>
                                                    ${meetingURL ? `
                                                        <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                            <strong>Meeting URL:</strong> <span style="color: #999999; text-decoration: line-through;">${meetingURL}</span>
                                                        </p>
                                                    ` : ''}
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            The candidate has been notified of this cancellation. Please update your calendar accordingly.
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 30px 0 0 0;">
                                            Best regards,<br>
                                            <strong>HR Department</strong>
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9f9f9; padding: 20px 30px; text-align: center; border-top: 1px solid #eeeeee;">
                                        <p style="color: #999999; font-size: 12px; margin: 0; line-height: 1.4;">
                                            This is an automated message. Please do not reply to this email.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `;
    }

    /**
     * Email template for candidate interview scheduled notification
     */
    static getCandidateInterviewScheduledEmailTemplate(
        interviewDate: Date,
        timeSlot: string,
        meetingURL?: string
    ): string {
        const formattedDate = new Date(interviewDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background-color: #4CAF50; padding: 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: bold;">
                                            🎉 Interview Scheduled Successfully!
                                        </h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            Dear Candidate,
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            Congratulations! Your interview has been <strong style="color: #4CAF50;">successfully scheduled</strong>. We look forward to meeting you!
                                        </p>
                                        
                                        <!-- Interview Details Box -->
                                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #e8f5e9; border-left: 4px solid #4CAF50; margin: 30px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">
                                                        📅 Interview Details:
                                                    </h3>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Date:</strong> ${formattedDate}
                                                    </p>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Time:</strong> ${timeSlot}
                                                    </p>
                                                    ${meetingURL ? `
                                                        <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                            <strong>Meeting URL:</strong> <a href="${meetingURL}" style="color: #1976D2; text-decoration: none;">${meetingURL}</a>
                                                        </p>
                                                    ` : ''}
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Preparation Tips -->
                                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 16px;">
                                                        💡 Preparation Tips:
                                                    </h3>
                                                    <ul style="color: #555555; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
                                                        <li>Review the job description and requirements</li>
                                                        <li>Prepare examples of your relevant experience</li>
                                                        <li>Test your internet connection and audio/video (if virtual)</li>
                                                        <li>Join the meeting 5 minutes early</li>
                                                        <li>Have a copy of your resume handy</li>
                                                    </ul>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        ${meetingURL ? `
                                            <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                                <tr>
                                                    <td align="center">
                                                        <a href="${meetingURL}" style="display: inline-block; background-color: #4CAF50; color: #ffffff; padding: 14px 30px; text-decoration: none; border-radius: 4px; font-size: 16px; font-weight: bold;">
                                                            Join Interview
                                                        </a>
                                                    </td>
                                                </tr>
                                            </table>
                                        ` : ''}
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            If you need to reschedule or have any questions, please contact us as soon as possible.
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 30px 0 0 0;">
                                            Best of luck!<br>
                                            <strong>HR Department</strong>
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9f9f9; padding: 20px 30px; text-align: center; border-top: 1px solid #eeeeee;">
                                        <p style="color: #999999; font-size: 12px; margin: 0; line-height: 1.4;">
                                            This is an automated message. Please do not reply to this email.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `;
    }

    /**
     * Email template for candidate interview rescheduled notification
     */
    static getCandidateInterviewRescheduledEmailTemplate(
        interviewDate: Date,
        timeSlot: string,
        meetingURL?: string
    ): string {
        const formattedDate = new Date(interviewDate).toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        return `
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="utf-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin: 0; padding: 0; font-family: Arial, sans-serif; background-color: #f4f4f4;">
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f4f4f4; padding: 20px;">
                    <tr>
                        <td align="center">
                            <table width="600" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                                <!-- Header -->
                                <tr>
                                    <td style="background-color: #FF9800; padding: 30px; text-align: center;">
                                        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: bold;">
                                            🔄 Interview Rescheduled
                                        </h1>
                                    </td>
                                </tr>
                                
                                <!-- Content -->
                                <tr>
                                    <td style="padding: 40px 30px;">
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            Dear Candidate,
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            Your interview has been <strong style="color: #FF9800;">rescheduled</strong>. Please find the updated details below.
                                        </p>
                                        
                                        <!-- Interview Details Box -->
                                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fff3e0; border-left: 4px solid #FF9800; margin: 30px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 18px;">
                                                        📅 New Interview Details:
                                                    </h3>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Date:</strong> ${formattedDate}
                                                    </p>
                                                    <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                        <strong>Time:</strong> ${timeSlot}
                                                    </p>
                                                    ${meetingURL ? `
                                                        <p style="color: #555555; margin: 8px 0; font-size: 14px;">
                                                            <strong>Meeting URL:</strong> <a href="${meetingURL}" style="color: #1976D2; text-decoration: none;">${meetingURL}</a>
                                                        </p>
                                                    ` : ''}
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Important Notice -->
                                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fff9e6; border-radius: 6px; margin: 20px 0; border: 1px solid #ffe082;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <p style="color: #f57c00; margin: 0; font-size: 14px; line-height: 1.6;">
                                                        ⚠️ <strong>Important:</strong> Please note the new date and time for your interview. Make sure to update your calendar accordingly.
                                                    </p>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        <!-- Preparation Tips -->
                                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f5f5f5; border-radius: 6px; margin: 20px 0;">
                                            <tr>
                                                <td style="padding: 20px;">
                                                    <h3 style="color: #333333; margin: 0 0 15px 0; font-size: 16px;">
                                                        💡 Preparation Tips:
                                                    </h3>
                                                    <ul style="color: #555555; margin: 0; padding-left: 20px; font-size: 14px; line-height: 1.8;">
                                                        <li>Review the job description and requirements</li>
                                                        <li>Prepare examples of your relevant experience</li>
                                                        <li>Test your internet connection and audio/video (if virtual)</li>
                                                        <li>Join the meeting 5 minutes early</li>
                                                        <li>Have a copy of your resume handy</li>
                                                    </ul>
                                                </td>
                                            </tr>
                                        </table>
                                        
                                        ${meetingURL ? `
                                            <table width="100%" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                                <tr>
                                                    <td align="center">
                                                        <a href="${meetingURL}" style="display: inline-block; background-color: #FF9800; color: #ffffff; padding: 14px 30px; text-decoration: none; border-radius: 4px; font-size: 16px; font-weight: bold;">
                                                            Join Interview
                                                        </a>
                                                    </td>
                                                </tr>
                                            </table>
                                        ` : ''}
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
                                            If you have any questions or concerns about this change, please contact us as soon as possible.
                                        </p>
                                        
                                        <p style="color: #333333; font-size: 16px; line-height: 1.6; margin: 30px 0 0 0;">
                                            We look forward to speaking with you!<br>
                                            <strong>HR Department</strong>
                                        </p>
                                    </td>
                                </tr>
                                
                                <!-- Footer -->
                                <tr>
                                    <td style="background-color: #f9f9f9; padding: 20px 30px; text-align: center; border-top: 1px solid #eeeeee;">
                                        <p style="color: #999999; font-size: 12px; margin: 0; line-height: 1.4;">
                                            This is an automated message. Please do not reply to this email.
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
            </body>
            </html>
        `;
    }
}