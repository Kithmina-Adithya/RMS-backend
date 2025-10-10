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
exports.DeleteUpcomingVacancy = void 0;
const activity_log_actions_1 = require("../../constants/activity-log-actions");
const Errors_1 = require("../../../utils/Errors");
const error_codes_1 = require("../../../config/error.codes");
const error_messages_1 = require("../../../config/error.messages");
const error_types_1 = require("../../../config/error.types");
class DeleteUpcomingVacancy {
    constructor(vacancyRepository, userRepository, interviewRepository, selectorRepository, interviewProcessRepository, emailService, activityLogService) {
        this.vacancyRepository = vacancyRepository;
        this.userRepository = userRepository;
        this.interviewRepository = interviewRepository;
        this.selectorRepository = selectorRepository;
        this.interviewProcessRepository = interviewProcessRepository;
        this.emailService = emailService;
        this.activityLogService = activityLogService;
    }
    execute(vacancyData) {
        return __awaiter(this, void 0, void 0, function* () {
            // Basic validation
            if (!vacancyData.vacancy_id || !vacancyData.performedByUserId) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E13, error_messages_1.ErrorMessages.E13, true, error_types_1.ErrorTypes.DATA);
            }
            // check if vacancy exists
            const existingVacancy = yield this.vacancyRepository.getVacancyById(vacancyData.vacancy_id);
            if (!existingVacancy) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E8, error_messages_1.ErrorMessages.E8, // Data not found
                true, error_types_1.ErrorTypes.DATA);
            }
            // check if user exists
            const performingUser = yield this.userRepository.findById(vacancyData.performedByUserId);
            if (!performingUser) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E11, error_messages_1.ErrorMessages.E11, // User not found
                true, error_types_1.ErrorTypes.DATA);
            }
            // Only upcoming vacancies can be deleted
            const currentDate = new Date();
            if (existingVacancy.start_date < currentDate) {
                throw new Errors_1.BadRequestError(error_codes_1.ErrorCodes.E14, error_messages_1.ErrorMessages.E14, // Cannot delete past vacancies
                true, error_types_1.ErrorTypes.DATA);
            }
            // Get associated interview processes
            const interviewProcesses = yield this.vacancyRepository.getInterviewProcessById(vacancyData.vacancy_id);
            console.log("Associated Interview Processes:", interviewProcesses);
            // Get all scheduled interviews for these interview processes
            if (interviewProcesses && interviewProcesses.length > 0) {
                const processIds = interviewProcesses.map(ip => ip.interview_process_id);
                // Get scheduled interviews
                const scheduledInterviews = yield this.interviewRepository.getScheduledInterviewsByProcessIds(processIds);
                console.log(`Found ${scheduledInterviews.length} scheduled upcoming interviews to delete`);
                if (scheduledInterviews.length > 0) {
                    const interviewIds = scheduledInterviews.map(i => i.interview_id);
                    // Get cancellation info for emails
                    const cancellationInfos = yield this.interviewRepository.getBulkInterviewCancellationInfo(interviewIds);
                    console.log(`Retrieved cancellation info for ${cancellationInfos.length} interviews`);
                    // Cancel the interviews (update status to "Canceled")
                    yield this.interviewRepository.cancelInterviews(interviewIds);
                    console.log("Interviews canceled successfully");
                    // Send cancellation emails
                    try {
                        const emailResults = yield this.emailService.sendBulkInterviewCancellationEmails(cancellationInfos);
                        console.log(`Email results - Success: ${emailResults.success}, Failed: ${emailResults.failed}`);
                        // Log email results
                        if (emailResults.success > 0) {
                            yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, vacancyData.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DELETE_VACANCY, `Sent ${emailResults.success} cancellation emails successfully for Vacancy ID ${vacancyData.vacancy_id}`);
                        }
                        if (emailResults.failed > 0) {
                            yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, vacancyData.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DATABASE_ERROR, `Failed to send ${emailResults.failed} cancellation emails for Vacancy ID ${vacancyData.vacancy_id}`);
                        }
                    }
                    catch (emailError) {
                        console.error("Error sending cancellation emails:", emailError);
                        // Log the error but don't fail the entire operation
                        yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, vacancyData.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DATABASE_ERROR, `Failed to send cancellation emails for Vacancy ID ${vacancyData.vacancy_id}: ${emailError}`);
                    }
                    finally {
                        // Delete all the interviews associated with these interview processes
                        yield this.interviewRepository.deleteInterviewsByProcessIds(processIds);
                        console.log("Deleted associated interviews");
                        // Log the interview deletions
                        yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, vacancyData.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DELETE_INTERVIEWS, `Deleted interviews for Vacancy ID ${vacancyData.vacancy_id}`);
                        // Delete all the interview processes associated with the vacancy
                        yield this.interviewProcessRepository.deleteInterviewProcessesByVacancyId(vacancyData.vacancy_id);
                        console.log("Deleted associated interview processes");
                        // Log the interview cancellations
                        yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, vacancyData.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DELETE_INTERVIEW_PROCESS, `Deleted interview processes for Vacancy ID ${vacancyData.vacancy_id}`);
                    }
                }
            }
            // If there are associated selectors, delete them
            if (existingVacancy.cv_selectors && existingVacancy.cv_selectors.length > 0) {
                // Delete all the selectors associated with the vacancy
                yield this.selectorRepository.deleteSelectorsByVacancyId(vacancyData.vacancy_id);
                console.log("Deleted associated selectors");
            }
            // Log actions
            yield this.activityLogService.logVacancyAction(vacancyData.performedByUserId, vacancyData.vacancy_id, activity_log_actions_1.ACTIVITY_LOG_ACTIONS.DELETE_VACANCY, `User ID ${vacancyData.performedByUserId} initiated deletion of Vacancy ID ${vacancyData.vacancy_id}`);
            // Proceed with deletion
            return yield this.vacancyRepository.deleteVacancy(vacancyData.vacancy_id);
        });
    }
}
exports.DeleteUpcomingVacancy = DeleteUpcomingVacancy;
