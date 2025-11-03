import { Repository } from "typeorm";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";
import { InterviewUserEntity } from "../../../infrastructure/entities/interview-user-entity";
import { DepartmentUserDashboardDataSource } from "../../interfaces/department-user-datasource";
import { DepartmentUserDashboardData, QuickStats, AssignedApplication, MyInterview, SelectionHistory, InterviewCalendarEvent, PendingFeedback } from "../../../domain/models/department-user-dashboard";

export class DepartmentUserDashboardImpl implements DepartmentUserDashboardDataSource {
    private applicationRepository: Repository<ApplicationEntity>;
    private interviewRepository: Repository<InterviewEntity>;
    private interviewUserRepository: Repository<InterviewUserEntity>;

    constructor(
        applicationRepository: Repository<ApplicationEntity>,
        interviewRepository: Repository<InterviewEntity>,
        interviewUserRepository: Repository<InterviewUserEntity>
    ) {
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
        this.interviewUserRepository = interviewUserRepository;
    }

    async getDashboardData(userId: number): Promise<DepartmentUserDashboardData> {
        const [
            quick_stats,
            assigned_applications,
            my_interviews,
            selection_history,
            pending_feedback
        ] = await Promise.all([
            this.getQuickStats(userId),
            this.getAssignedApplications(userId),
            this.getMyInterviews(userId),
            this.getSelectionHistory(userId, 10),
            this.getPendingFeedback(userId)
        ]);

        console.log("Department User Dashboard Data:", {
            quick_stats,
            assigned_applications,
            my_interviews,
            selection_history,
            pending_feedback
        });

        return {
            quick_stats,
            assigned_applications,
            my_interviews,
            selection_history,
            pending_feedback
        };
    }

    async getQuickStats(userId: number): Promise<QuickStats> {
        const [
            pending_applications,
            scheduled_interviews,
            candidates_selected,
            interviews_completed
        ] = await Promise.all([
            // Pending applications assigned to user
            this.applicationRepository.count({
                where: {
                    selector_id: userId,
                    status: process.env.PENDING_STATUS || 'Pending'
                }
            }),
            
            // Scheduled interviews for user
            this.interviewUserRepository
                .createQueryBuilder("iu")
                .leftJoin("iu.interview", "interview")
                .where("iu.userId = :userId", { userId })
                .andWhere("interview.status = :status", { status: "Scheduled" })
                .getCount(),
            
            // Candidates selected by this user
            this.applicationRepository.count({
                where: {
                    selector_id: userId,
                    status: process.env.SELECTED_STATUS || 'Selected'
                }
            }),
            
            // Completed interviews by user
            this.interviewUserRepository
                .createQueryBuilder("iu")
                .leftJoin("iu.interview", "interview")
                .where("iu.userId = :userId", { userId })
                .andWhere("interview.status = :status", { status: "Completed" })
                .getCount()
        ]);

        return {
            pending_applications,
            scheduled_interviews,
            candidates_selected,
            interviews_completed
        };
    }

    async getAssignedApplications(userId: number): Promise<AssignedApplication[]> {
        const applications = await this.applicationRepository
            .createQueryBuilder("application")
            .select([
                "application.application_id",
                "application.candidate_id",
                "application.job_profile_id",
                "application.created_at",
                "application.status",
                "application.AI_report_link",
                "application.knowledge_score",
                "application.skill_score",
                "application.value_score",
                "application.experience_score",
                "application.certification_score",
                "candidate.name",
                "candidate.email",
                "jobProfile.job_profile_title",
                "application.vacancy_id"
            ])
            .leftJoin("application.candidate", "candidate")
            .leftJoin("application.jobProfile", "jobProfile")
            .where("application.selector_id = :userId", { userId })
            .andWhere("application.status IN (:...statuses)", {
                statuses: [
                    process.env.PENDING_STATUS || 'Pending',
                    process.env.SELECTED_STATUS || 'Selected'
                ]
            })
            .orderBy("application.created_at", "DESC")
            .getMany();

        return applications.map(app => ({
            application_id: app.application_id,
            candidate_id: app.candidate_id,
            candidate_name: app.candidate?.name || "Unknown",
            candidate_email: app.candidate?.email || "",
            vacancy_id: app.vacancy_id,
            job_profile_id: app.job_profile_id,
            job_profile_title: app.jobProfile?.job_profile_title || "Unknown Position",
            application_date: app.created_at,
            status: app.status,
            ai_report_link: app.AI_report_link,
            knowledge_score: app.knowledge_score ? parseFloat(app.knowledge_score.toString()) : undefined,
            skill_score: app.skill_score ? parseFloat(app.skill_score.toString()) : undefined,
            value_score: app.value_score ? parseFloat(app.value_score.toString()) : undefined,
            experience_score: app.experience_score ? parseFloat(app.experience_score.toString()) : undefined,
            certification_score: app.certification_score ? parseFloat(app.certification_score.toString()) : undefined
        }));
    }

    async getMyInterviews(userId: number): Promise<MyInterview[]> {
        const interviewUsers = await this.interviewUserRepository
            .createQueryBuilder("iu")
            .select([
                "interview.interview_id",
                "interview.date",
                "interview.time_slot",
                "interview.meeting_URL",
                "interview.status",
                "interview.application_id",
                "candidate.name",
                "candidate.email",
                "jobProfile.job_profile_title",
                "interviewProcess.name"
            ])
            .leftJoin("iu.interview", "interview")
            .leftJoin("interview.application", "application")
            .leftJoin("application.candidate", "candidate")
            .leftJoin("interview.vacancy", "vacancy")
            .leftJoin("vacancy.jobProfile", "jobProfile")
            .leftJoin("interview.interviewProcess", "interviewProcess")
            .where('iu."userId" = :userId', { userId })
            .andWhere("interview.status IN (:...statuses)", {
                statuses: [
                process.env.INTERVIEW_SCHEDULED_STATUS,
                process.env.INTERVIEW_RESCHEDULED_STATUS,
                ],
            })
            .orderBy("interview.date", "ASC")
            .addOrderBy("interview.time_slot", "ASC")
            .getRawMany();

        return interviewUsers.map(iu => ({
            interview_id: iu.interview_interview_id,
            interview_date: iu.interview_date,
            interview_time_slot: iu.interview_time_slot || "TBD",
            candidate_name: iu.candidate_name || "Unknown",
            candidate_email: iu.candidate_email || "",
            job_profile_title: iu.jobProfile_job_profile_title || "Unknown Position",
            interview_process_name: iu.interviewProcess_name || "Interview",
            meeting_url: iu.interview_meeting_URL,
            status: iu.interview_status,
            application_id: iu.interview_application_id
        }));
    }

    async getSelectionHistory(userId: number, limit: number = 10): Promise<SelectionHistory[]> {
        const applications = await this.applicationRepository
            .createQueryBuilder("application")
            .select([
                "application.application_id",
                "application.updated_at",
                "application.status",
                "candidate.name",
                "jobProfile.job_profile_title"
            ])
            .leftJoin("application.candidate", "candidate")
            .leftJoin("application.jobProfile", "jobProfile")
            .where("application.selector_id = :userId", { userId })
            .andWhere("application.status != :pending", {
                pending: process.env.PENDING_STATUS || 'Pending'
            })
            .orderBy("application.updated_at", "DESC")
            .limit(limit)
            .getMany();

        return applications.map(app => {
            let interviewProgress = "Not Started";
            
            if (app.status === (process.env.INTERVIEW_PROCESSING_STATUS || 'Interview_processing')) {
                interviewProgress = "In Progress";
            } else if (app.status === (process.env.INTERVIEW_DONE_STATUS || 'Interview_done')) {
                interviewProgress = "Completed";
            } else if ([
                process.env.APPROVED_STATUS || 'Approved',
                process.env.RECRUITED_STATUS || 'Recruited'
            ].includes(app.status)) {
                interviewProgress = "Completed";
            }

            return {
                application_id: app.application_id,
                candidate_name: app.candidate?.name || "Unknown",
                job_profile_title: app.jobProfile?.job_profile_title || "Unknown Position",
                selection_date: app.updated_at,
                current_status: app.status,
                interview_progress: interviewProgress
            };
        });
    }

    async getInterviewCalendar(userId: number): Promise<InterviewCalendarEvent[]> {
        const interviewUsers = await this.interviewUserRepository
            .createQueryBuilder("iu")
            .select([
                "interview.interview_id",
                "interview.date",
                "interview.time_slot",
                "interview.status",
                "candidate.name",
                "jobProfile.job_profile_title"
            ])
            .leftJoin("iu.interview", "interview")
            .leftJoin("interview.application", "application")
            .leftJoin("application.candidate", "candidate")
            .leftJoin("interview.vacancy", "vacancy")
            .leftJoin("vacancy.jobProfile", "jobProfile")
            .where("iu.userId = :userId", { userId })
            .andWhere("interview.date IS NOT NULL")
            .orderBy("interview.date", "ASC")
            .getMany();

        return interviewUsers.map(iu => ({
            interview_id: iu.interview.interview_id,
            date: iu.interview.date,
            time_slot: iu.interview.time_slot || "TBD",
            candidate_name: iu.interview.application?.candidate?.name || "Unknown",
            job_profile_title: iu.interview.vacancy?.jobProfile?.job_profile_title || "Unknown Position",
            status: iu.interview.status
        }));
    }

    async getPendingFeedback(userId: number): Promise<PendingFeedback[]> {
        const interviewUsers = await this.interviewUserRepository
            .createQueryBuilder("iu")
            .select([
                "interview.interview_id",
                "interview.date",
                "interview.time_slot",
                "interview.application_id",
                "candidate.name",
                "jobProfile.job_profile_title",
                "vacancy.vacancy_id"
            ])
            .leftJoin("iu.interview", "interview")
            .leftJoin("interview.application", "application")
            .leftJoin("application.candidate", "candidate")
            .leftJoin("interview.vacancy", "vacancy")
            .leftJoin("vacancy.jobProfile", "jobProfile")
            .where('iu."userId" = :userId', { userId })
            .andWhere("interview.status = :status", { status: "Done" })
            .andWhere("iu.status != :doneStatus", { doneStatus: "Pending"})
            .orderBy("interview.date", "DESC")
            .getRawMany();

        console.log("Pending Feedback Interviews Data:", interviewUsers);

        return interviewUsers.map(iu => ({
            interview_id: iu.interview_interview_id,
            candidate_name: iu.candidate_name || "Unknown",
            vacancy_id: iu.vacancy_vacancy_id || 0,
            job_profile_title: iu.jobProfile_job_profile_title || "Unknown Position",
            interview_date: iu.interview_date,
            interview_time_slot: iu.interview_time_slot || "TBD",
            application_id: iu.interview_application_id
        }));
    }
}