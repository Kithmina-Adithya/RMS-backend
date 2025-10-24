import { InterviewDataSource } from "../../../data/interfaces/interview-datasource";
import { Interview_User, InterviewCancellationInfo } from "../../../domain/models/interview";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";
import { InterviewUserEntity } from "../../../infrastructure/entities/interview-user-entity";
import { In, Repository } from "typeorm";


export class InterviewRepositoryImpl implements InterviewDataSource {
    private interviewRepository: Repository<InterviewEntity>;
    private interviewUserRepository: Repository<InterviewUserEntity>;
    private applicationRepository: Repository<ApplicationEntity>;
    
    constructor() {
        this.interviewRepository = AppDataSource.getRepository(InterviewEntity);
        this.interviewUserRepository = AppDataSource.getRepository(InterviewUserEntity);
        this.applicationRepository = AppDataSource.getRepository(ApplicationEntity);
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
}