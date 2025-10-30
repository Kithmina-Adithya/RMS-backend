import { InterviewDataSource } from "../../../data/interfaces/interview-datasource";
import { Interview_User, InterviewCancellationInfo } from "../../../domain/models/interview";
import { InterviewFeedback } from "../../../domain/models/feedback";
import { interview_details_scheduled, ToggleStatusData } from "../../../domain/models/interview";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";
import { InterviewUserEntity } from "../../../infrastructure/entities/interview-user-entity";
import { In, Repository } from "typeorm";

export class InterviewRepositoryImpl implements InterviewDataSource {
    private interviewRepository: Repository<InterviewEntity>;
    private interviewUserRepository: Repository<InterviewUserEntity>;
    private applicationRepository: Repository<ApplicationEntity>;
    private interviewFeedbackRepository: Repository<InterviewUserEntity>;
    
    constructor() {
        this.interviewRepository = AppDataSource.getRepository(InterviewEntity);
        this.interviewUserRepository = AppDataSource.getRepository(InterviewUserEntity);
        this.applicationRepository = AppDataSource.getRepository(ApplicationEntity);
        this.interviewFeedbackRepository = AppDataSource.getRepository(InterviewUserEntity);
    }

    async getScheduledInterviewsByProcessIds(
        interviewProcessIds: number[]
    ): Promise<InterviewEntity[]> {
        if (!interviewProcessIds || interviewProcessIds.length === 0) {
        return [];
        }

    const interviews = await this.interviewRepository
        .createQueryBuilder('interview')
        .where('interview.interview_process_id IN (:...ids)', { ids: interviewProcessIds })
        .andWhere('interview.status = :status', { status: 'Scheduled' })
        .getMany();

        return interviews;
    }

    async getInterviewCancellationInfo(
        interviewId: number
    ): Promise<InterviewCancellationInfo | null> {
        // Get interview details with status
        const interview = await this.interviewRepository.findOne({
            where: { interview_id: interviewId },
            relations: ['application', 'application.candidate']
        });

        if (!interview) return null;

        // Check if interview is scheduled
        if (interview.status !== 'Scheduled') return null;

        if (!interview.application || !interview.application.candidate) return null;

        // Get interviewer information
        const interviewUsers = await this.interviewUserRepository.find({
            where: { interview_id: interviewId },
            relations: ['user']
        });

        const interviewerEmails = interviewUsers
            .filter(iu => iu.user && iu.user.email)
            .map(iu => iu.user.email);

        const interviewerNames = interviewUsers
            .filter(iu => iu.user && iu.user.name)
            .map(iu => iu.user.name);

        return {
            interview_id: interviewId,
            candidate_email: interview.application.candidate.email,
            candidate_name: interview.application.candidate.name,
            interviewer_emails: interviewerEmails,
            interviewer_names: interviewerNames,
            interview_date: interview.date,
            time_slot: interview.time_slot,
            meeting_URL: interview.meeting_URL
        };
    }

    async getBulkInterviewCancellationInfo(
        interviewIds: number[]
    ): Promise<InterviewCancellationInfo[]> {
        if (!interviewIds || interviewIds.length === 0) {
            return [];
        }

        const cancellationInfos: InterviewCancellationInfo[] = [];

        for (const interviewId of interviewIds) {
            const info = await this.getInterviewCancellationInfo(interviewId);
            if (info) {
                cancellationInfos.push(info);
            }
        }

        return cancellationInfos;
    }

    async cancelInterview(interviewId: number): Promise<void> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Update interview status
            await queryRunner.manager
                .createQueryBuilder()
                .update(InterviewEntity)
                .set({ status: 'Canceled' })
                .where('interview_id = :id', { id: interviewId })
                .andWhere('status = :status', { status: 'Scheduled' })
                .execute();
            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    async cancelInterviews(interviewIds: number[]): Promise<void> {
        if (!interviewIds || interviewIds.length === 0) {
            return;
        }

        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Update interview statuses
            await queryRunner.manager
                .createQueryBuilder()
                .update(InterviewEntity)
                .set({ status: 'Canceled' })
                .where('interview_id IN (:...ids)', { ids: interviewIds })
                .andWhere('status = :status', { status: 'Scheduled' })
                .execute();

            await queryRunner.commitTransaction();
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // Delete interviews by their process IDs
    async deleteInterviewsByProcessIds(interview_process_id: number[]): Promise<boolean> {
        if (!interview_process_id || interview_process_id.length === 0) {
            return false;
        }
        const deleteResult = await this.interviewRepository.delete({ interview_process_id: In(interview_process_id) });
        return (deleteResult.affected ?? 0) > 0;
    }

    // Get interviewers by vacancy ID
    async getInterviewersByVacancyId(vacancyId: number): Promise<Interview_User[]> {
        const interviewUsers = await this.interviewUserRepository
            .createQueryBuilder('interviewUser')
            .innerJoinAndSelect('interviewUser.user', 'user')
            .innerJoin('interviewUser.interview', 'interview')
            .innerJoin('interview.application', 'application')
            .where('application.vacancy_id = :vacancyId', { vacancyId })
            .getMany();
        return interviewUsers
            .filter(iu => iu.user && iu.user.name && iu.user.email)
            .map(iu => ({
                interview_id: iu.interview_id,
                interview_user_id: iu.userId,
                interview_user_name: iu.user.name,
                interview_user_email: iu.user.email
            }));
    }

    // Check whether there are any interviews with status "Scheduled", "Rescheduled" or "Done" for a given application_id
    async hasScheduledInterview(applicationId: number): Promise<boolean> {
        const count = await this.interviewRepository.count({
            where: {
                application_id: applicationId,
                status: In(['Scheduled', 'Rescheduled', 'Done'])
            }
        });
        return count > 0;
    }

    // Find scheduled interviews by application ID
    async findScheduledInterviewsByApplicationId(applicationId: number): Promise<interview_details_scheduled[]> {
        const scheduledInterviews = await this.interviewRepository.find({
            where: {
                application_id: applicationId,
                status: In(['Scheduled', 'Rescheduled', 'Done']),
            }, 
            relations: ['application', 'interviewUsers', 'interviewUsers.user', 'interviewProcess']
        });

        return scheduledInterviews.map(interview => ({
            interview_id: interview.interview_id,
            candidate_id: interview.application ? interview.application.candidate_id : 0,
            application_id: interview.application_id,
            vacancy_id: interview.vacancy_id,
            interview_status: interview.status,
            interview_date: interview.date,
            time_slot: interview.time_slot,
            meeting_URL: interview.meeting_URL,
            interview_user: interview.interviewUsers?.map(iu => ({
                interview_user_id: iu.userId,
                interview_user_email: iu.user ? iu.user.email : '',
                interview_user_name: iu.user ? iu.user.name : ''
            })) || [],
            interview_process_details: interview.interviewProcess ? [{
                interview_process_id: interview.interview_process_id,
                interview_process_name: interview.interviewProcess.name || '',
                is_process_active: true // Default to true since entity doesn't have this field
            }] : []
        }));
    }

    // Schedule interview
    async scheduleInterview(interviewData: interview_details_scheduled): Promise<interview_details_scheduled> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Get the application to retrieve vacancy_id
            const application = await this.applicationRepository.findOne({
                where: { application_id: interviewData.application_id }
            });

            if (!application) {
                throw new Error(`Application with ID ${interviewData.application_id} not found`);
            }

            if (!application.vacancy_id) {
                throw new Error(`Application with ID ${interviewData.application_id} does not have a vacancy_id assigned`);
            }

            // Extract interview_process_id from interview_process_details
            const interviewProcessId = interviewData.interview_process_details?.[0]?.interview_process_id;
            if (!interviewProcessId) {
                throw new Error('Interview process ID is required');
            }

            // Find the existing interview (Pending or Scheduled) by interview_id
            const existingInterview = await this.interviewRepository.findOne({
                where: {
                    interview_id: interviewData.interview_id,
                    status: In(['Pending', 'Scheduled', 'Rescheduled', 'Not_attended', 'Canceled'])
                }
            });

            if (!existingInterview) {
                throw new Error(`Interview with ID ${interviewData.interview_id} not found or not in Pending/Scheduled/Rescheduled/Not_attended/Canceled status`);
            }

            // Update the existing interview with new schedule details
            existingInterview.date = interviewData.interview_date;
            existingInterview.time_slot = interviewData.time_slot;
            existingInterview.meeting_URL = interviewData.meeting_URL;
            existingInterview.status = interviewData.interview_status || 'Scheduled';

            const savedInterview = await queryRunner.manager.save(InterviewEntity, existingInterview);

            // Delete existing interview users for this interview
            await queryRunner.manager.delete(InterviewUserEntity, {
                interview_id: savedInterview.interview_id
            });

            // Save interview users if provided
            if (interviewData.interview_user && interviewData.interview_user.length > 0) {
                const interviewUsers = interviewData.interview_user.map(user => 
                    this.interviewUserRepository.create({
                        interview_id: savedInterview.interview_id,
                        userId: user.interview_user_id,
                        status: 'pending'
                    })
                );
                await queryRunner.manager.save(InterviewUserEntity, interviewUsers);
            }

            // Update application status to Interview_processing
            await queryRunner.manager
                .createQueryBuilder()
                .update(ApplicationEntity)
                .set({ status: process.env.INTERVIEW_PROCESSING_STATUS })
                .where('application_id = :application_id', { application_id: interviewData.application_id })
                .execute();

            await queryRunner.commitTransaction();

            // Return the saved interview data in the expected format
            return {
                interview_id: savedInterview.interview_id,
                candidate_id: interviewData.candidate_id,
                application_id: savedInterview.application_id,
                interview_status: savedInterview.status,
                interview_user: interviewData.interview_user,
                interview_date: savedInterview.date,
                time_slot: savedInterview.time_slot,
                meeting_URL: savedInterview.meeting_URL,
                interview_process_details: interviewData.interview_process_details,
                performedByUserId: interviewData.performedByUserId
            };
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // Find interview by ID
    async findById(interviewId: number): Promise<interview_details_scheduled | null> {
        const interview = await this.interviewRepository.findOne({
            where: { interview_id: interviewId },
            relations: ['application', 'interviewUsers', 'interviewUsers.user']
        });
        if (!interview) {
            return null;
        }
        return {
            interview_id: interview.interview_id,
            candidate_id: interview.application ? interview.application.candidate_id : 0,
            application_id: interview.application_id,
            vacancy_id: interview.vacancy_id,
            interview_status: interview.status,
            interview_date: interview.date,
            time_slot: interview.time_slot,
            meeting_URL: interview.meeting_URL,
            interview_user: interview.interviewUsers.map(iu => ({
                interview_user_id: iu.userId,
                interview_user_email: iu.user ? iu.user.email : '',
                interview_user_name: iu.user ? iu.user.name : ''
            })),
        };
    }

    // Update interview status
    async updateStatus(toggleStatusData: ToggleStatusData): Promise<interview_details_scheduled | null> {
        const interview = await this.interviewRepository.findOne({
            where: { interview_id: toggleStatusData.interview_Id },
            relations: ['application', 'interviewUsers', 'interviewUsers.user']
        });
        if (!interview) {
            return null;
        }
        interview.status = toggleStatusData.status;
        const updatedInterview = await this.interviewRepository.save(interview);
        return {
            interview_id: updatedInterview.interview_id,
            candidate_id: updatedInterview.application ? updatedInterview.application.candidate_id : 0, 
            application_id: updatedInterview.application_id,
            vacancy_id: updatedInterview.vacancy_id,
            interview_status: updatedInterview.status,
            interview_date: updatedInterview.date,
            time_slot: updatedInterview.time_slot,
            meeting_URL: updatedInterview.meeting_URL,
            performedByUserId: toggleStatusData.performedByUserId
        };
    }
    
    // Add feedback to interview
    async addFeedback(feedbackData: InterviewFeedback): Promise<InterviewFeedback | null> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            // Find the interview to verify it exists
            const interview = await this.interviewRepository.findOne({
                where: { interview_id: feedbackData.interview_id },
                relations: ['application', 'interviewUsers']
            });

            if (!interview) {
                await queryRunner.rollbackTransaction();
                return null;
            }

            // Find the specific interview_user record for this interviewer
            const interviewUser = await this.interviewUserRepository.findOne({
                where: { 
                    interview_id: feedbackData.interview_id,
                    userId: feedbackData.user_id 
                }
            });

            if (!interviewUser) {
                await queryRunner.rollbackTransaction();
                throw new Error(`Interviewer with userId ${feedbackData.user_id} not assigned to interview ${feedbackData.interview_id}`);
            }

            // Update the interview_user record with feedback
            interviewUser.basic_qualifications_feedback = feedbackData.basic_qualifications_feedback;
            interviewUser.additional_qualifications_feedback = feedbackData.additional_qualifications_feedback;
            interviewUser.additional_experience_feedback = feedbackData.additional_experience_feedback;
            interviewUser.achievements_feedback = feedbackData.achievements_feedback;
            interviewUser.performance_feedback = feedbackData.performance_feedback;
            interviewUser.overall_feedback = feedbackData.overall_feedback;
            interviewUser.status = process.env.INTERVIEW_FEEDBACK_DONE_STATUS || 'Done'; 

            await queryRunner.manager.save(InterviewUserEntity, interviewUser);

            // Check if all interviewers have submitted feedback
            const allInterviewsForApplication = await this.interviewRepository.find({
                where: { application_id: interview.application_id },
                relations: ['interviewUsers']
            });

            console.log("All interviews for application:", allInterviewsForApplication);

            // Check if all interviewers across ALL interviews have completed feedback
            // Check if ALL interview_users have status 'Done'
            const allInterviewUsersDone = allInterviewsForApplication.every(interviewRecord => 
                interviewRecord.interviewUsers && 
                interviewRecord.interviewUsers.length > 0 &&
                interviewRecord.interviewUsers.every(iu => iu.status === (process.env.INTERVIEW_FEEDBACK_DONE_STATUS || 'Done'))
            );

            console.log("All feedback completed:", allInterviewUsersDone);

            if (allInterviewUsersDone) {
                // Update application status to Interview_done
                await queryRunner.manager
                    .createQueryBuilder()
                    .update(ApplicationEntity)
                    .set({ status: process.env.INTERVIEW_DONE_STATUS || 'Interview_done' })
                    .where('application_id = :application_id', { application_id: interview.application_id })
                    .execute();
            }

            await queryRunner.commitTransaction();

            // get the saved feedback record
            const savedFeedback = await this.interviewFeedbackRepository.findOne({
                where: {
                    interview_id: feedbackData.interview_id,
                    userId: feedbackData.user_id
                }
            });

            // Return the feedback data
            return {
                feedback_id: savedFeedback?.id,
                interview_id: feedbackData.interview_id,
                user_id: feedbackData.user_id,
                application_id: interview.application_id,
                basic_qualifications_feedback: interviewUser.basic_qualifications_feedback,
                additional_qualifications_feedback: interviewUser.additional_qualifications_feedback,
                additional_experience_feedback: interviewUser.additional_experience_feedback,
                achievements_feedback: interviewUser.achievements_feedback,
                performance_feedback: interviewUser.performance_feedback,
                overall_feedback: interviewUser.overall_feedback,
            };

        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }
}