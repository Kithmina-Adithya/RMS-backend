import { UserEntity } from "../../../infrastructure/entities/user-entity";
import { VacancyEntity } from "../../../infrastructure/entities/vacancy-entity";
import { GetAnalysisDataSource } from "../../interfaces/reports-and-analysis";
import { In, Repository } from "typeorm";
import { GetAnalysisData, AllUsersReportData, HRUsersReportData, DepartmentHeadsReportData, UserActivityReportData } from "../../../domain/models/reports-and-analysis";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { JobProfileEntity } from "../../../infrastructure/entities/job-profile-entity";
import { DepartmentEntity } from "../../../infrastructure/entities/department-entity";
import { ActivityLogEntity } from "../../../infrastructure/entities/activity-log-entity";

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
}