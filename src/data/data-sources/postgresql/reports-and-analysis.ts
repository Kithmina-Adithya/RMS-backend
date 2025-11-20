import { UserEntity } from "../../../infrastructure/entities/user-entity";
import { VacancyEntity } from "../../../infrastructure/entities/vacancy-entity";
import { GetAnalysisDataSource } from "../../interfaces/reports-and-analysis";
import { In, Repository } from "typeorm";
import { GetAnalysisData, AllUsersReportData, HRUsersReportData, DepartmentHeadsReportData, UserActivityReportData, AllCandidatesReportData, CandidateApplicationDetail, FeedbackReportData, InterviewerFeedback, AllJobProfilesReportData, ActiveVacanciesReportData, ClosedVacanciesReportData, VacancyWiseApplicationsReportData, RecruitmentSummaryReportData, DepartmentRecruitmentStats, JobProfileRecruitmentStats } from "../../../domain/models/reports-and-analysis";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { JobProfileEntity } from "../../../infrastructure/entities/job-profile-entity";
import { DepartmentEntity } from "../../../infrastructure/entities/department-entity";
import { ActivityLogEntity } from "../../../infrastructure/entities/activity-log-entity";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";

export class GetAnalysisDataSourceImpl implements GetAnalysisDataSource {

    private userRepository: Repository<UserEntity>;
    private applicationRepository: Repository<ApplicationEntity>;
    private candidateRepository: Repository<CandidateEntity>;
    private jobProfileRepository: Repository<JobProfileEntity>;
    private vacancyRepository: Repository<VacancyEntity>;
    private departmentRepository: Repository<DepartmentEntity>;
    private activityLogRepository: Repository<ActivityLogEntity>;

    constructor(
        userRepository: Repository<UserEntity>,
        applicationRepository: Repository<ApplicationEntity>,
        candidateRepository: Repository<CandidateEntity>,
        jobProfileRepository: Repository<JobProfileEntity>,
        vacancyRepository: Repository<VacancyEntity>,
        departmentRepository: Repository<DepartmentEntity>,
        activityLogRepository: Repository<ActivityLogEntity>
    ) {
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.candidateRepository = candidateRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.vacancyRepository = vacancyRepository;
        this.departmentRepository = departmentRepository;
        this.activityLogRepository = activityLogRepository;
    }

    async getSummaryData(): Promise<GetAnalysisData> {
        const totalUsers = await this.userRepository.count({
            where: { is_active: true }
        });

        const totalCandidates = await this.candidateRepository.count();

        const totalJobProfiles = await this.jobProfileRepository.count();

        const activeVacancies = await this.vacancyRepository.count({
            where: { status: "Active" }
        });

        const totalApplications = await this.applicationRepository.count({
            where: { 
                status: In(["Pending", "Selected", "Interview_processing", "Interview_done", "Approved", "Recruited", "Selection_rejected", "Not_approved", "Dropped", "Rejected", "Interview_Moved"]) 
            }
        });

        const totalRecruitments = await this.applicationRepository.count({
            where: { status: process.env.RECRUITED_STATUS }
        });

        return {
            totalUsers,
            totalCandidates,
            totalJobProfiles,
            activeVacancies,
            totalApplications,
            totalRecruitments
        };
    }

    // All Users Report
    async getAllUsersReport(): Promise<AllUsersReportData[]> {
        const users = await this.userRepository.find({
        relations: ['role', 'jobProfile', 'jobProfile.department'],
        order: { name: 'ASC' }
        });

        return users.map(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role?.role_name || 'N/A',
            department: user.jobProfile?.department?.department_name || 'N/A',
            jobProfile: user.jobProfile?.job_profile_title || 'N/A',
            isActive: user.is_active,
            createdAt: user.createdAt
        }));
    }

    async getHRUsersReport(): Promise<HRUsersReportData[]> {
        const hrUsers = await this.userRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.role', 'role')
        .leftJoinAndSelect('user.jobProfile', 'jobProfile')
        .leftJoinAndSelect('jobProfile.department', 'department')
        .where('department.department_name = :deptName', { deptName: 'HR' })
        .orWhere('role.role_name LIKE :roleName', { roleName: '%HR%' })
        .orderBy('user.name', 'ASC')
        .getMany();

        return hrUsers.map(user => ({
        id: user.id,
        name: user.name,
        email: user.email,
        accessLevel: user.role?.role_name || 'N/A',
        isActive: user.is_active,
        createdAt: user.createdAt
        }));
    }

    async getDepartmentHeadsReport(): Promise<DepartmentHeadsReportData[]> {
        const departments = await this.departmentRepository.find({
        relations: ['departmentHead', 'departmentHead.jobProfile'],
        where: { is_active: true },
        order: { department_name: 'ASC' }
        });

        return departments
        .filter(dept => dept.departmentHead)
        .map(dept => ({
            id: dept.departmentHead!.id,
            name: dept.departmentHead!.name,
            email: dept.departmentHead!.email,
            department: dept.department_name,
            jobProfile: dept.departmentHead!.jobProfile?.job_profile_title || 'N/A',
            createdAt: dept.departmentHead!.createdAt
        }));
    }

    async getUserActivityReport(): Promise<UserActivityReportData[]> {
        const users = await this.userRepository.find({
        where: { is_active: true },
        order: { name: 'ASC' }
        });

        const activityData = await Promise.all(
            users.map(async (user) => {
                const activities = await this.activityLogRepository.find({
                where: { userId: user.id },
                order: { timestamp: 'DESC' },
                take: 10
                });

                const lastLoginLog = activities.find(log => 
                log.action.toLowerCase().includes('login')
                );

                return {
                    userId: user.id,
                    userName: user.name,
                    email: user.email,
                    lastLogin: lastLoginLog?.timestamp || null,
                    totalActions: activities.length,
                    recentActions: activities.slice(0, 5).map(log => 
                        `${log.action} (${log.timestamp.toISOString()})`
                    )
                };
            })
        );
        return activityData;
    }

    async getAllCandidatesReport(): Promise<AllCandidatesReportData[]> {
        const candidates = await this.candidateRepository.find({
            relations: ['applications', 'applications.jobProfile', 'applications.jobProfile.department', 'applications.interviews'],
            order: { name: 'ASC' }
        });

        return candidates.map(candidate => {
            const applications: CandidateApplicationDetail[] = candidate.applications.map(app => {
                // Get interview details
                const interviews = app.interviews || [];
                const lastInterview = interviews.length > 0 
                    ? interviews.sort((a, b) => b.created_at.getTime() - a.created_at.getTime())[0]
                    : null;

                return {
                    applicationId: app.application_id,
                    jobProfileTitle: app.jobProfile?.job_profile_title || 'N/A',
                    department: app.jobProfile?.department?.department_name || 'N/A',
                    vacancyId: app.vacancy_id,
                    applicationStatus: app.status,
                    appliedDate: app.created_at,
                    interviewStatus: lastInterview?.status,
                    interviewCount: interviews.length,
                    lastInterviewDate: lastInterview?.date
                };
            });

            return {
                candidateId: candidate.candidate_id,
                name: candidate.name,
                email: candidate.email,
                phoneNumber: candidate.phone_number || null,
                linkedIn: candidate.linkedIn_link || null,
                github: candidate.github_link || null,
                portfolio: candidate.portfolio_link || null,
                status: candidate.status,
                joinDate: candidate.join_date || null,
                totalApplications: applications.length,
                applications: applications,
                createdAt: candidate.created_at
            };
        });
    }

    // get all feedback for candidates
    async getFeedbackReport(): Promise<FeedbackReportData[]> {
        // Fetch all interviews with complete relations
        const interviews = await this.activityLogRepository.manager
            .getRepository(InterviewEntity)
            .createQueryBuilder('interview')
            .leftJoinAndSelect('interview.application', 'application')
            .leftJoinAndSelect('application.candidate', 'candidate')
            .leftJoinAndSelect('application.jobProfile', 'jobProfile')
            .leftJoinAndSelect('jobProfile.department', 'department')
            .leftJoinAndSelect('interview.interviewProcess', 'interviewProcess')
            .leftJoinAndSelect('interview.interviewUsers', 'interviewUsers')
            .leftJoinAndSelect('interviewUsers.user', 'user')
            .leftJoinAndSelect('user.jobProfile', 'userJobProfile')
            .leftJoinAndSelect('userJobProfile.department', 'userDepartment')
            .where('interviewUsers.id IS NOT NULL') // Only interviews with feedback
            .orderBy('interview.date', 'DESC')
            .addOrderBy('candidate.name', 'ASC')
            .getMany();

        return interviews.map(interview => {
            const candidate = interview.application.candidate;
            const application = interview.application;
            const jobProfile = application.jobProfile;
            
            // Process each interviewer's feedback
            const interviewers: InterviewerFeedback[] = interview.interviewUsers.map(iu => {
                const scores = [
                    iu.basic_qualifications_feedback,
                    iu.additional_qualifications_feedback,
                    iu.additional_experience_feedback,
                    iu.achievements_feedback,
                    iu.performance_feedback
                ].filter(score => score !== null && score !== undefined) as number[];
                
                const averageScore = scores.length > 0
                    ? scores.reduce((sum, score) => sum + score, 0) / scores.length
                    : null;

                return {
                    interviewerUserId: iu.userId,
                    interviewerName: iu.user.name,
                    interviewerEmail: iu.user.email,
                    interviewerJobProfile: iu.user.jobProfile?.job_profile_title || 'N/A',
                    interviewerDepartment: iu.user.jobProfile?.department?.department_name || 'N/A',
                    feedbackStatus: iu.status,
                    feedbackSubmittedDate: iu.created_at,
                    basicQualificationsFeedback: iu.basic_qualifications_feedback ?? null,
                    additionalQualificationsFeedback: iu.additional_qualifications_feedback ?? null,
                    additionalExperienceFeedback: iu.additional_experience_feedback ?? null,
                    achievementsFeedback: iu.achievements_feedback ?? null,
                    performanceFeedback: iu.performance_feedback ?? null,
                    overallFeedback: iu.overall_feedback ?? null,
                    averageScore
                };
            });

            // Calculate overall averages across all interviewers
            const allBasicScores = interviewers
                .map(i => i.basicQualificationsFeedback)
                .filter(s => s !== null) as number[];
            const allAdditionalQualScores = interviewers
                .map(i => i.additionalQualificationsFeedback)
                .filter(s => s !== null) as number[];
            const allAdditionalExpScores = interviewers
                .map(i => i.additionalExperienceFeedback)
                .filter(s => s !== null) as number[];
            const allAchievementsScores = interviewers
                .map(i => i.achievementsFeedback)
                .filter(s => s !== null) as number[];
            const allPerformanceScores = interviewers
                .map(i => i.performanceFeedback)
                .filter(s => s !== null) as number[];

            const avgBasic = allBasicScores.length > 0
                ? allBasicScores.reduce((sum, s) => sum + s, 0) / allBasicScores.length
                : null;
            const avgAdditionalQual = allAdditionalQualScores.length > 0
                ? allAdditionalQualScores.reduce((sum, s) => sum + s, 0) / allAdditionalQualScores.length
                : null;
            const avgAdditionalExp = allAdditionalExpScores.length > 0
                ? allAdditionalExpScores.reduce((sum, s) => sum + s, 0) / allAdditionalExpScores.length
                : null;
            const avgAchievements = allAchievementsScores.length > 0
                ? allAchievementsScores.reduce((sum, s) => sum + s, 0) / allAchievementsScores.length
                : null;
            const avgPerformance = allPerformanceScores.length > 0
                ? allPerformanceScores.reduce((sum, s) => sum + s, 0) / allPerformanceScores.length
                : null;

            const allAverages = [avgBasic, avgAdditionalQual, avgAdditionalExp, avgAchievements, avgPerformance]
                .filter(avg => avg !== null) as number[];
            const overallAverage = allAverages.length > 0
                ? allAverages.reduce((sum, avg) => sum + avg, 0) / allAverages.length
                : null;

            return {
                // Candidate Details
                candidateId: candidate.candidate_id,
                candidateName: candidate.name,
                candidateEmail: candidate.email,
                candidatePhone: candidate.phone_number ?? null,
                candidateLinkedIn: candidate.linkedIn_link ?? null,
                
                // Application Details
                applicationId: application.application_id,
                applicationStatus: application.status,
                appliedDate: application.created_at,
                
                // Job Profile Details
                jobProfileTitle: jobProfile.job_profile_title,
                department: jobProfile.department?.department_name || 'N/A',
                vacancyId: interview.vacancy_id,
                
                // Interview Details
                interviewId: interview.interview_id,
                interviewProcessName: interview.interviewProcess.name,
                interviewDate: interview.date,
                interviewTimeSlot: interview.time_slot,
                meetingURL: interview.meeting_URL ?? null,
                interviewDetails: interview.details ?? null,
                interviewStatus: interview.status,
                
                // Interview Feedbacks
                interviewers,
                
                // Summary
                totalInterviewers: interviewers.length,
                averageBasicQualifications: avgBasic,
                averageAdditionalQualifications: avgAdditionalQual,
                averageAdditionalExperience: avgAdditionalExp,
                averageAchievements: avgAchievements,
                averagePerformance: avgPerformance,
                overallAverage
            };
        });
    }

    // All Job Profiles Report
    async getAllJobProfilesReport(): Promise<AllJobProfilesReportData[]> {
        const jobProfiles = await this.jobProfileRepository.find({
            relations: ['department', 'users', 'vacancies', 'applications'],
            order: { job_profile_title: 'ASC' }
        });

        return jobProfiles.map(jp => {
            const activeVacancies = jp.vacancies.filter(v => v.status === 'Active').length;
            
            return {
                jobProfileId: jp.job_profile_id,
                jobProfileTitle: jp.job_profile_title,
                department: jp.department?.department_name || 'N/A',
                carderAmount: jp.carder_amount ?? null,
                status: jp.status,
                totalUsers: jp.users?.length || 0,
                totalVacancies: jp.vacancies?.length || 0,
                activeVacancies: activeVacancies,
                totalApplications: jp.applications?.length || 0,
                createdAt: jp.created_at
            };
        });
    }

    // Active Vacancies Report
    async getActiveVacanciesReport(): Promise<ActiveVacanciesReportData[]> {
        const vacancies = await this.vacancyRepository.find({
            where: { status: 'Active' },
            relations: ['jobProfile', 'jobProfile.department', 'applications'],
            order: { created_at: 'DESC' }
        });

        return vacancies.map(v => ({
            vacancyId: v.vacancy_id,
            jobProfileTitle: v.jobProfile?.job_profile_title || 'N/A',
            department: v.jobProfile?.department?.department_name || 'N/A',
            startDate: v.start_date,
            endDate: v.end_date,
            count: v.count,
            jobType: v.job_type,
            workLocationType: v.work_location_type,
            totalApplications: v.applications?.length || 0,
            createdAt: v.created_at
        }));
    }

    // Closed Vacancies Report
    async getClosedVacanciesReport(): Promise<ClosedVacanciesReportData[]> {
        const vacancies = await this.vacancyRepository.find({
            where: { status: 'Closed' },
            relations: ['jobProfile', 'jobProfile.department', 'applications'],
            order: { updated_at: 'DESC' }
        });

        return vacancies.map(v => ({
            vacancyId: v.vacancy_id,
            jobProfileTitle: v.jobProfile?.job_profile_title || 'N/A',
            department: v.jobProfile?.department?.department_name || 'N/A',
            startDate: v.start_date,
            endDate: v.end_date,
            count: v.count,
            jobType: v.job_type,
            workLocationType: v.work_location_type,
            totalApplications: v.applications?.length || 0,
            closedDate: v.updated_at
        }));
    }

    // Vacancy-wise Applications Report
    async getVacancyWiseApplicationsReport(): Promise<VacancyWiseApplicationsReportData[]> {
        const vacancies = await this.vacancyRepository.find({
            relations: ['jobProfile', 'jobProfile.department', 'applications'],
            order: { created_at: 'DESC' }
        });

        return vacancies.map(v => {
            const applications = v.applications || [];
            
            return {
                vacancyId: v.vacancy_id,
                jobProfileTitle: v.jobProfile?.job_profile_title || 'N/A',
                department: v.jobProfile?.department?.department_name || 'N/A',
                vacancyStatus: v.status,
                startDate: v.start_date,
                endDate: v.end_date,
                totalApplications: applications.length,
                pendingApplications: applications.filter(a => a.status === 'Pending').length,
                selectedApplications: applications.filter(a => a.status === 'Selected').length,
                interviewProcessingApplications: applications.filter(a => a.status === 'Interview_processing').length,
                interviewDoneApplications: applications.filter(a => a.status === 'Interview_done').length,
                approvedApplications: applications.filter(a => a.status === 'Approved').length,
                recruitedApplications: applications.filter(a => a.status === process.env.RECRUITED_STATUS).length,
                rejectedApplications: applications.filter(a => 
                    a.status === 'Rejected' || a.status === 'Selection_rejected' || a.status === 'Not_approved'
                ).length,
                droppedApplications: applications.filter(a => a.status === 'Dropped').length
            };
        });
    }

    // Recruitment Summary Report
    async getRecruitmentSummaryReport(): Promise<RecruitmentSummaryReportData> {
        // Overall metrics
        const totalVacancies = await this.vacancyRepository.count();
        const activeVacancies = await this.vacancyRepository.count({ where: { status: 'Active' } });
        const closedVacancies = await this.vacancyRepository.count({ where: { status: 'Closed' } });
        
        const totalApplications = await this.applicationRepository.count({
            where: { 
                status: In(['Pending', 'Selected', 'Interview_processing', 'Interview_done', 'Approved', 'Recruited', 'Selection_rejected', 'Not_approved', 'Dropped', 'Rejected', 'Interview_Moved']) 
            }
        });
        
        const totalCandidates = await this.candidateRepository.count();
        const totalRecruitments = await this.applicationRepository.count({
            where: { status: process.env.RECRUITED_STATUS }
        });

        // Status breakdown
        const pendingApplications = await this.applicationRepository.count({ where: { status: 'Pending' } });
        const selectedApplications = await this.applicationRepository.count({ where: { status: 'Selected' } });
        const interviewProcessingApplications = await this.applicationRepository.count({ where: { status: 'Interview_processing' } });
        const interviewDoneApplications = await this.applicationRepository.count({ where: { status: 'Interview_done' } });
        const approvedApplications = await this.applicationRepository.count({ where: { status: 'Approved' } });
        const recruitedApplications = await this.applicationRepository.count({ where: { status: process.env.RECRUITED_STATUS } });
        const rejectedApplications = await this.applicationRepository.count({ 
            where: { status: In(['Rejected', 'Selection_rejected', 'Not_approved']) } 
        });

        // Calculate average time to hire
        const recruitedApps = await this.applicationRepository.find({
            where: { status: process.env.RECRUITED_STATUS },
            select: ['created_at', 'updated_at']
        });
        
        let averageTimeToHire: number | null = null;
        if (recruitedApps.length > 0) {
            const totalDays = recruitedApps.reduce((sum, app) => {
                const days = Math.floor((app.updated_at.getTime() - app.created_at.getTime()) / (1000 * 60 * 60 * 24));
                return sum + days;
            }, 0);
            averageTimeToHire = Math.round(totalDays / recruitedApps.length);
        }

        // Department-wise stats
        const departments = await this.departmentRepository.find({
            relations: ['jobProfiles', 'jobProfiles.vacancies', 'jobProfiles.applications'],
            where: { is_active: true }
        });

        const departmentStats: DepartmentRecruitmentStats[] = departments.map(dept => {
            const jobProfiles = dept.jobProfiles || [];
            const totalVacancies = jobProfiles.reduce((sum, jp) => sum + (jp.vacancies?.length || 0), 0);
            const totalApplications = jobProfiles.reduce((sum, jp) => sum + (jp.applications?.length || 0), 0);
            const totalRecruitments = jobProfiles.reduce((sum, jp) => 
                sum + (jp.applications?.filter(a => a.status === process.env.RECRUITED_STATUS).length || 0), 0
            );

            return {
                departmentId: dept.department_id,
                departmentName: dept.department_name,
                totalVacancies,
                totalApplications,
                totalRecruitments
            };
        });

        // Job Profile-wise stats
        const jobProfiles = await this.jobProfileRepository.find({
            relations: ['department', 'vacancies', 'applications'],
            order: { job_profile_title: 'ASC' }
        });

        const jobProfileStats: JobProfileRecruitmentStats[] = jobProfiles.map(jp => ({
            jobProfileId: jp.job_profile_id,
            jobProfileTitle: jp.job_profile_title,
            department: jp.department?.department_name || 'N/A',
            totalVacancies: jp.vacancies?.length || 0,
            totalApplications: jp.applications?.length || 0,
            totalRecruitments: jp.applications?.filter(a => a.status === process.env.RECRUITED_STATUS).length || 0
        }));

        return {
            totalVacancies,
            activeVacancies,
            closedVacancies,
            totalApplications,
            totalCandidates,
            totalRecruitments,
            averageTimeToHire,
            pendingApplications,
            selectedApplications,
            interviewProcessingApplications,
            interviewDoneApplications,
            approvedApplications,
            recruitedApplications,
            rejectedApplications,
            departmentStats,
            jobProfileStats
        };
    }
}