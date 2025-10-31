import { HRDashboardDataSource } from "../../interfaces/HR-dashboard-datasource";
import { HRDashboardData, InterviewCalendar, QuickStats, RecruitmentStage, ActiveVacancyDetail } from "../../../domain/models/HR-dashboard";
import { Repository } from "typeorm";
import { UserEntity } from "../../../infrastructure/entities/user-entity";
import { VacancyEntity } from "../../../infrastructure/entities/vacancy-entity";
import { JobProfileEntity } from "../../../infrastructure/entities/job-profile-entity";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";  

export class HRDashboardImpl implements HRDashboardDataSource {
    private userRepository: Repository<UserEntity>;
    private vacancyRepository: Repository<VacancyEntity>;
    private jobProfileRepository: Repository<JobProfileEntity>;
    private candidateRepository: Repository<CandidateEntity>;
    private applicationRepository: Repository<ApplicationEntity>;
    private interviewRepository: Repository<InterviewEntity>;

    constructor(
        userRepository: Repository<UserEntity>,
        vacancyRepository: Repository<VacancyEntity>,
        jobProfileRepository: Repository<JobProfileEntity>,
        candidateRepository: Repository<CandidateEntity>,
        applicationRepository: Repository<ApplicationEntity>,
        interviewRepository: Repository<InterviewEntity>
    ) {
        this.userRepository = userRepository;
        this.vacancyRepository = vacancyRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.candidateRepository = candidateRepository;
        this.applicationRepository = applicationRepository;
        this.interviewRepository = interviewRepository;
    }

    async getDashboardData(userId?: number): Promise<HRDashboardData> {
        // Determine if user is Department Head and get their department
        let departmentId: number | null = null;
        
        if (userId) {
            const user = await this.userRepository.findOne({
                where: { id: userId },
                relations: ['jobProfile', 'jobProfile.department']
            });
            
            if (user?.role_id === parseInt(process.env.DEPARTMENT_HEAD_ID || '3')) {
                departmentId = user.jobProfile.department.department_id;
            }
        }

        const [
            quick_stats,
            active_vacancies_count,
            job_profiles_count,
            total_candidates_count,
            active_users_count,
            interview_calendar,
            recruitment_stages,
            active_vacancy_details
        ] = await Promise.all([
            this.getQuickStats(departmentId),
            this.getActiveVacanciesCount(departmentId),
            this.getJobProfilesCount(departmentId),
            this.getTotalCandidatesCount(departmentId),
            this.getActiveUsersCount(departmentId),
            this.getInterviewCalendar(departmentId),
            this.getRecruitmentStages(departmentId),
            this.getActiveVacancyDetails(departmentId)
        ]);

        return {
            quick_stats,
            active_vacancies_count,
            job_profiles_count,
            total_candidates_count,
            active_users_count,
            interview_calendar,
            recruitment_stages,
            active_vacancy_details
        };
    }

    async getQuickStats(departmentId: number | null = null): Promise<QuickStats> {
        const queryBuilder = this.vacancyRepository
            .createQueryBuilder("vacancy")
            .leftJoin("vacancy.jobProfile", "jobProfile");

        if (departmentId) {
            queryBuilder.where("jobProfile.department_id = :departmentId", { departmentId });
        }

        // Number of positions opened
        const positions_opened = await queryBuilder
            .andWhere("vacancy.status = :status", { status: "Active" })
            .select("SUM(vacancy.count)", "total")
            .getRawOne()
            .then(result => parseInt(result?.total || "0"));

        // Total applicants
        const applicantQueryBuilder = this.applicationRepository
            .createQueryBuilder("application")
            .leftJoin("application.jobProfile", "jobProfile");

        if (departmentId) {
            applicantQueryBuilder.where("jobProfile.department_id = :departmentId", { departmentId });
        }

        const total_applicants = await applicantQueryBuilder.getCount();

        // Active job profiles
        const jobProfileQueryBuilder = this.jobProfileRepository
            .createQueryBuilder("jobProfile")
            .where("jobProfile.status = :status", { status: "Active" });

        if (departmentId) {
            jobProfileQueryBuilder.andWhere("jobProfile.department_id = :departmentId", { departmentId });
        }

        const active_job_profiles = await jobProfileQueryBuilder.getCount();

        return {
            positions_opened,
            total_applicants,
            active_job_profiles
        };
    }

    async getActiveVacanciesCount(departmentId: number | null = null): Promise<number> {
        const queryBuilder = this.vacancyRepository
            .createQueryBuilder("vacancy")
            .leftJoin("vacancy.jobProfile", "jobProfile")
            .where("vacancy.status = :status", { status: "Active" });

        if (departmentId) {
            queryBuilder.andWhere("jobProfile.department_id = :departmentId", { departmentId });
        }

        return await queryBuilder.getCount();
    }

    async getJobProfilesCount(departmentId: number | null = null): Promise<number> {
        const queryBuilder = this.jobProfileRepository.createQueryBuilder("jobProfile");

        if (departmentId) {
            queryBuilder.where("jobProfile.department_id = :departmentId", { departmentId });
        }

        return await queryBuilder.getCount();
    }

    async getTotalCandidatesCount(departmentId: number | null = null): Promise<number> {
        if (departmentId) {
            // Count candidates who have applied to positions in this department
            return await this.applicationRepository
                .createQueryBuilder("application")
                .leftJoin("application.jobProfile", "jobProfile")
                .leftJoin("application.candidate", "candidate")
                .where("jobProfile.department_id = :departmentId", { departmentId })
                .select("COUNT(DISTINCT application.candidate_id)", "count")
                .getRawOne()
                .then(result => parseInt(result?.count || "0"));
        }

        return await this.candidateRepository.count();
    }

    async getActiveUsersCount(departmentId: number | null = null): Promise<number> {
        const queryBuilder = this.userRepository
            .createQueryBuilder("user")
            .where("user.is_active = :isActive", { isActive: true });

        if (departmentId) {
            queryBuilder
                .leftJoin("user.jobProfile", "jobProfile")
                .andWhere("jobProfile.department_id = :departmentId", { departmentId });
        }

        return await queryBuilder.getCount();
    }

    async getInterviewCalendar(departmentId: number | null = null): Promise<InterviewCalendar[]> {
        const queryBuilder = this.interviewRepository
            .createQueryBuilder("interview")
            .select("jobProfile.job_profile_id", "job_profile_id")
            .addSelect("jobProfile.job_profile_title", "job_profile_title")
            .addSelect("interview.date", "interview_date")
            .addSelect("interview.time_slot", "interview_time_slot")
            .addSelect("interview.meeting_URL", "interview_link")
            .addSelect("interview.interview_id", "interview_id")
            .leftJoin("interview.vacancy", "vacancy")
            .leftJoin("vacancy.jobProfile", "jobProfile")
            .where("interview.status = :status", { status: "Scheduled" })
            .andWhere("interview.date IS NOT NULL")
            .orderBy("interview.date", "ASC")
            .addOrderBy("interview.time_slot", "ASC");

        if (departmentId) {
            queryBuilder.andWhere("jobProfile.department_id = :departmentId", { departmentId });
        }

        const interviews = await queryBuilder.getRawMany();

        // Get interviewers for each interview
        const interviewCalendar: InterviewCalendar[] = await Promise.all(
            interviews.map(async (interview) => {
                const interviewers = await this.interviewRepository
                    .createQueryBuilder("interview")
                    .select("user.id", "interviewer_id")
                    .addSelect("user.name", "interviewer_name")
                    .leftJoin("interview.interviewUsers", "interviewUser")
                    .leftJoin("interviewUser.user", "user")
                    .where("interview.interview_id = :interviewId", { interviewId: interview.interview_id })
                    .getRawMany();

                return {
                    job_profile_id: parseInt(interview.job_profile_id),
                    job_profile_title: interview.job_profile_title || "Unknown Job Profile",
                    interview_date: interview.interview_date,
                    interview_time_slot: interview.interview_time_slot || "TBD",
                    interview_link: interview.interview_link || "",
                    interviewers: interviewers.map(i => ({
                        interviewer_id: parseInt(i.interviewer_id),
                        interviewer_name: i.interviewer_name || "Unknown"
                    }))
                };
            })
        );

        return interviewCalendar;
    }

    async getRecruitmentStages(departmentId: number | null = null): Promise<RecruitmentStage[]> {
        const statuses = [
            process.env.PENDING_STATUS || 'Pending',
            process.env.SELECTED_STATUS || 'Selected',
            process.env.INTERVIEW_PROCESSING_STATUS || 'Interview_processing',
            process.env.INTERVIEW_DONE_STATUS || 'Interview_done',
            process.env.APPROVED_STATUS || 'Approved',
            process.env.RECRUITED_STATUS || 'Recruited',
            process.env.SELECTION_REJECTED_STATUS || 'Selection_rejected',
            process.env.NOT_APPROVED_STATUS || 'Not_approved',
            process.env.DROPPED_STATUS || 'Dropped',
            process.env.REJECTED_STATUS || 'Rejected'
        ];

        const queryBuilder = this.applicationRepository
            .createQueryBuilder("application")
            .select("jobProfile.job_profile_title", "job_profile_title")
            .addSelect("application.status", "status")
            .addSelect("COUNT(application.application_id)", "application_count")
            .leftJoin("application.jobProfile", "jobProfile")
            .groupBy("jobProfile.job_profile_title")
            .addGroupBy("application.status");

        if (departmentId) {
            queryBuilder.where("jobProfile.department_id = :departmentId", { departmentId });
        }

        const results = await queryBuilder.getRawMany();

        // Group by job profile and create a complete status breakdown
        const groupedResults: { [key: string]: RecruitmentStage } = {};

        results.forEach(result => {
            const title = result.job_profile_title || "Unknown Job Profile";
            if (!groupedResults[title]) {
                groupedResults[title] = {
                    job_profile_title: title,
                    stages: {}
                };
                
                // Initialize all statuses with 0
                statuses.forEach(status => {
                    groupedResults[title].stages[status] = 0;
                });
            }
            
            groupedResults[title].stages[result.status] = parseInt(result.application_count);
        });

        return Object.values(groupedResults);
    }

    async getActiveVacancyDetails(departmentId: number | null = null): Promise<ActiveVacancyDetail[]> {
        const queryBuilder = this.vacancyRepository
            .createQueryBuilder("vacancy")
            .select("vacancy.vacancy_id", "vacancy_id")
            .addSelect("jobProfile.job_profile_title", "job_profile_title")
            .addSelect("department.department_name", "department_name")
            .addSelect("vacancy.count", "vacancy_count")
            .leftJoin("vacancy.jobProfile", "jobProfile")
            .leftJoin("jobProfile.department", "department")
            .where("vacancy.status = :status", { status: "Active" })
            .orderBy("department.department_name", "ASC")
            .addOrderBy("jobProfile.job_profile_title", "ASC");

        if (departmentId) {
            queryBuilder.andWhere("jobProfile.department_id = :departmentId", { departmentId });
        }

        const results = await queryBuilder.getRawMany();

        return results.map(result => ({
            vacancy_id: parseInt(result.vacancy_id),
            job_profile_title: result.job_profile_title || "Unknown Job Profile",
            department_name: result.department_name || "Unknown Department",
            vacancy_count: parseInt(result.vacancy_count) || 0
        }));
    }
}