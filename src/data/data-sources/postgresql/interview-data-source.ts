import { InterviewDataSource } from "../../../data/interfaces/interview-datasource";
import { InterviewCancellationInfo } from "../../../domain/models/interview";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";
import { InterviewStatusEntity } from "../../../infrastructure/entities/interview-status-entity";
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
        .leftJoinAndSelect('interview.interviewStatuses', 'status')
        .where('interview.interview_process_id IN (:...ids)', { ids: interviewProcessIds })
        .andWhere('status.status = :status', { status: 'Scheduled' })
        .getMany();

        return interviews;
    }

    async getInterviewCancellationInfo(
        interviewId: number
    ): Promise<InterviewCancellationInfo | null> {
        // Get interview details with status
        const interview = await this.interviewRepository.findOne({
            where: { interview_id: interviewId },
            relations: ['interviewStatuses', 'interviewStatuses.application']
        });

        if (!interview) return null;

        // Get candidate information from application
        const scheduledStatus = interview.interviewStatuses.find(
            status => status.status === 'Scheduled'
        );

        if (!scheduledStatus) return null;

        const application = await this.applicationRepository.findOne({
            where: { application_id: scheduledStatus.application_id },
            relations: ['candidate']
        });

        if (!application || !application.candidate) return null;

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
            candidate_email: application.candidate.email,
            candidate_name: application.candidate.name,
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
            // Update all interview statuses for this interview
            await queryRunner.manager
                .createQueryBuilder()
                .update(InterviewStatusEntity)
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
            // Update all interview statuses for these interviews
            await queryRunner.manager
                .createQueryBuilder()
                .update(InterviewStatusEntity)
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
}