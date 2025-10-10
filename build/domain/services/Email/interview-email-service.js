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
exports.InterviewEmailService = void 0;
const interview_email_templates_1 = require("../../Templates/Emails/interview/interview-email-templates");
class InterviewEmailService {
    constructor(emailProvider) {
        this.emailProvider = emailProvider;
    }
    // Send cancellation email to a candidate
    sendCandidateInterviewCancellationEmail(candidateEmail, candidateName, interviewDate, timeSlot, meetingURL) {
        return __awaiter(this, void 0, void 0, function* () {
            const emailData = {
                to: candidateEmail,
                subject: 'Interview Cancellation Notice',
                html: interview_email_templates_1.InterviewEmailTemplates.getCandidateCancellationEmailTemplate(candidateName, interviewDate, timeSlot, meetingURL),
                text: `Dear ${candidateName}, your scheduled interview on ${interviewDate.toLocaleDateString()} at ${timeSlot} has been canceled due to the vacancy being closed. We apologize for any inconvenience.`
            };
            return this.emailProvider.sendEmail(emailData);
        });
    }
    /**
     * Send cancellation email to an interviewer
     */
    sendInterviewerCancellationEmail(interviewerEmail, candidateName, interviewDate, timeSlot, meetingURL) {
        return __awaiter(this, void 0, void 0, function* () {
            const emailData = {
                to: interviewerEmail,
                subject: 'Interview Canceled - Vacancy Closed',
                html: interview_email_templates_1.InterviewEmailTemplates.getInterviewerCancellationEmailTemplate(candidateName, interviewDate, timeSlot, meetingURL),
                text: `The interview with ${candidateName} scheduled for ${interviewDate.toLocaleDateString()} at ${timeSlot} has been canceled as the vacancy has been closed.`
            };
            return this.emailProvider.sendEmail(emailData);
        });
    }
    /**
     * Send cancellation emails to all parties involved in interviews
     */
    sendBulkInterviewCancellationEmails(cancellationInfos) {
        return __awaiter(this, void 0, void 0, function* () {
            let successCount = 0;
            let failedCount = 0;
            for (const info of cancellationInfos) {
                // Send email to candidate
                try {
                    const candidateResult = yield this.sendCandidateInterviewCancellationEmail(info.candidate_email, info.candidate_name, info.interview_date, info.time_slot, info.meeting_URL);
                    if (candidateResult) {
                        successCount++;
                    }
                    else {
                        failedCount++;
                    }
                }
                catch (error) {
                    console.error(`Failed to send cancellation email to candidate ${info.candidate_email}:`, error);
                    failedCount++;
                }
                // Send emails to all interviewers
                for (const interviewerEmail of info.interviewer_emails) {
                    try {
                        const interviewerResult = yield this.sendInterviewerCancellationEmail(interviewerEmail, info.candidate_name, info.interview_date, info.time_slot, info.meeting_URL);
                        if (interviewerResult) {
                            successCount++;
                        }
                        else {
                            failedCount++;
                        }
                    }
                    catch (error) {
                        console.error(`Failed to send cancellation email to interviewer ${interviewerEmail}:`, error);
                        failedCount++;
                    }
                }
            }
            return { success: successCount, failed: failedCount };
        });
    }
}
exports.InterviewEmailService = InterviewEmailService;
