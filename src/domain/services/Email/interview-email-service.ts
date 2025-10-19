import { EmailData } from "../../models/emails";
import { IEmailService } from "../../interfaces/repositories/email-repository";
import { InterviewEmailTemplates } from "../../Templates/Emails/interview/interview-email-templates";
import { InterviewCancellationInfo } from "../../models/interview";
import { info } from "console";

export class InterviewEmailService {
    constructor(private emailProvider: IEmailService) {}
    
    // Send cancellation email to a candidate
    async sendCandidateInterviewCancellationEmail(
        candidateEmail: string,
        candidateName: string,
        interviewDate: Date,
        timeSlot: string,
        meetingURL?: string
    ): Promise<boolean> {
        const emailData: EmailData = {
            to: candidateEmail,
            subject: 'Interview Cancellation Notice',
            html: InterviewEmailTemplates.getCandidateCancellationEmailTemplate(
                candidateName,
                interviewDate,
                timeSlot,
                meetingURL
            ),
            text: `Dear ${candidateName}, your scheduled interview on ${interviewDate.toLocaleDateString()} at ${timeSlot} has been canceled due to the vacancy being closed. We apologize for any inconvenience.`
        };
        return this.emailProvider.sendEmail(emailData);
    }

    /**
     * Send cancellation email to an interviewer
     */
    async sendInterviewerCancellationEmail(
        interviewerEmail: string,
        candidateName: string,
        interviewDate: Date,
        timeSlot: string,
        meetingURL?: string
    ): Promise<boolean> {
        const emailData: EmailData = {
            to: interviewerEmail,
            subject: 'Interview Canceled - Vacancy Closed',
            html: InterviewEmailTemplates.getInterviewerCancellationEmailTemplate(
                candidateName,
                interviewDate,
                timeSlot,
                meetingURL
            ),
            text: `The interview with ${candidateName} scheduled for ${interviewDate.toLocaleDateString()} at ${timeSlot} has been canceled as the vacancy has been closed.`
        };
        return this.emailProvider.sendEmail(emailData);
    }

    /**
     * Send cancellation emails to all parties involved in interviews
     */
    async sendBulkInterviewCancellationEmails(
        cancellationInfos: InterviewCancellationInfo[]
    ): Promise<{ success: number; failed: number }> {
        let successCount = 0;
        let failedCount = 0;

        for (const info of cancellationInfos) {
            // Send email to candidate
            try {
                const candidateResult = await this.sendCandidateInterviewCancellationEmail(
                    info.candidate_email,
                    info.candidate_name,
                    info.interview_date,
                    info.time_slot,
                    info.meeting_URL
                );
                if (candidateResult) {
                    successCount++;
                } else {
                    failedCount++;
                }
            } catch (error) {
                console.error(`Failed to send cancellation email to candidate ${info.candidate_email}:`, error);
                failedCount++;
            }

            // Send emails to all interviewers
            for (const interviewerEmail of info.interviewer_emails) {
                try {
                    const interviewerResult = await this.sendInterviewerCancellationEmail(
                        interviewerEmail,
                        info.candidate_name,
                        info.interview_date,
                        info.time_slot,
                        info.meeting_URL
                    );
                    if (interviewerResult) {
                        successCount++;
                    } else {
                        failedCount++;
                    }
                } catch (error) {
                    console.error(`Failed to send cancellation email to interviewer ${interviewerEmail}:`, error);
                    failedCount++;
                }
            }
        }

        return { success: successCount, failed: failedCount };
    }

    // Send interview scheduled email to candidate
    async sendInterviewScheduledEmail(
        candidateEmail: string,
        scheduledInterview: {
            interview_id: number;
            candidate_id: number;
            interview_date: Date;
            time_slot: string;
            meeting_URL?: string;
            interview_status?: string;
        }
    ): Promise<boolean> {
        // Determine if this is a reschedule or first-time schedule
        const isRescheduled = scheduledInterview.interview_status?.toLowerCase() === 'rescheduled';
        
        const subject = isRescheduled 
            ? 'Interview Rescheduled - Updated Details' 
            : 'Interview Scheduled Successfully';
        
        const htmlTemplate = isRescheduled
            ? InterviewEmailTemplates.getCandidateInterviewRescheduledEmailTemplate(
                scheduledInterview.interview_date,
                scheduledInterview.time_slot,
                scheduledInterview.meeting_URL
              )
            : InterviewEmailTemplates.getCandidateInterviewScheduledEmailTemplate(
                scheduledInterview.interview_date,
                scheduledInterview.time_slot,
                scheduledInterview.meeting_URL
              );
        
        const textMessage = isRescheduled
            ? `Your interview has been rescheduled for ${scheduledInterview.interview_date.toLocaleDateString()} at ${scheduledInterview.time_slot}. Please update your calendar accordingly.`
            : `Your interview has been scheduled successfully for ${scheduledInterview.interview_date.toLocaleDateString()} at ${scheduledInterview.time_slot}.`;

        const emailData: EmailData = {
            to: candidateEmail,
            subject: subject,
            html: htmlTemplate,
            text: textMessage
        };
        return this.emailProvider.sendEmail(emailData);
    }
}