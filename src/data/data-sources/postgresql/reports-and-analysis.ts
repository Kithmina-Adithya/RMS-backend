import { UserEntity } from "../../../infrastructure/entities/user-entity";
import { VacancyEntity } from "../../../infrastructure/entities/vacancy-entity";
import { GetAnalysisDataSource } from "../../interfaces/reports-and-analysis";
import { In, Repository } from "typeorm";
import { GetAnalysisData, AllUsersReportData } from "../../../domain/models/reports-and-analysis";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { JobProfileEntity } from "../../../infrastructure/entities/job-profile-entity";

export class GetAnalysisDataSourceImpl implements GetAnalysisDataSource {

    private userRepository: Repository<UserEntity>;
    private applicationRepository: Repository<ApplicationEntity>;
    private candidateRepository: Repository<CandidateEntity>;
    private jobProfileRepository: Repository<JobProfileEntity>;
    private vacancyRepository: Repository<VacancyEntity>;

    constructor(
        userRepository: Repository<UserEntity>,
        applicationRepository: Repository<ApplicationEntity>,
        candidateRepository: Repository<CandidateEntity>,
        jobProfileRepository: Repository<JobProfileEntity>,
        vacancyRepository: Repository<VacancyEntity>,
    ) {
        this.userRepository = userRepository;
        this.applicationRepository = applicationRepository;
        this.candidateRepository = candidateRepository;
        this.jobProfileRepository = jobProfileRepository;
        this.vacancyRepository = vacancyRepository;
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
}