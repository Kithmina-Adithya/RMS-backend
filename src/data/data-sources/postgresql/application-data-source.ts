import { In, Repository } from "typeorm";
import { AppDataSource } from "../../../infrastructure/connection/datasource";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { ApplicationData, ApplicationInfo, CreateApplicationRequest } from "../../../domain/models/applications";
import { ApplicationDataSource } from "../../interfaces/application-datasource";
import { ApproveCandidateDetails, Candidate, CreateCandidateRequest, interview_details } from "../../../domain/models/candidate";
import { interview_details_scheduled } from "../../../domain/models/interview";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";
import { InterviewProcessEntity } from "../../../infrastructure/entities/interview-process-entity";
import { DepartmentHeadApprovalEntity } from "../../../infrastructure/entities/department-head-approval-entity";
import { HrApprovalEntity } from "../../../infrastructure/entities/hr-approval-entity";
import { VacancyEntity } from "../../../infrastructure/entities/vacancy-entity";

export class ApplicationRepositoryImpl implements ApplicationDataSource {
        private applicationRepository: Repository<ApplicationEntity>;
        private interviewRepository: Repository<InterviewEntity>;
        private interviewProcessRepository: Repository<InterviewProcessEntity>;
        private departmentHeadApprovalRepository: Repository<DepartmentHeadApprovalEntity>;
        private hrApprovalRepository: Repository<HrApprovalEntity>;
        private vacancyRepository: Repository<VacancyEntity>;

        constructor() {
            this.applicationRepository = AppDataSource.getRepository(ApplicationEntity);
            this.interviewRepository = AppDataSource.getRepository(InterviewEntity);
            this.interviewProcessRepository = AppDataSource.getRepository(InterviewProcessEntity);
            this.departmentHeadApprovalRepository = AppDataSource.getRepository(DepartmentHeadApprovalEntity);
            this.hrApprovalRepository = AppDataSource.getRepository(HrApprovalEntity);
            this.vacancyRepository = AppDataSource.getRepository(VacancyEntity);
        }

        async getApplicationDetailsByJobProfileId(jobProfileId: number): Promise<ApplicationInfo[]> {
            const applications = await this.applicationRepository
                .createQueryBuilder("application")
                .leftJoinAndSelect("application.candidates", "candidates")
                .leftJoinAndSelect("application.selector", "selector")
                .where("application.job_profile_id = :jobProfileId", { jobProfileId })
                .andWhere("application.status = :status", { status: "Pending" })
                .getMany();

            // Map the results to match ApplicationInfo interface
            return applications.map(app => ({
                application_id: app.application_id,
                candidate_id: app.candidate_id,
                candidate_name: app.candidate.name,
                selector_id: app.selector_id ?? 0, // or handle null as needed
                selector_name: app.selector?.name ?? "", // handle case where selector might be null
            }));
        }

        async countApplicationsBySelector(selectorId: number): Promise<number> {
            return this.applicationRepository.count({ where: { selector_id: selectorId } });    
        }

        async assignApplicationToSelector(applicationId: number, selectorId: number): Promise<boolean> {
            return this.applicationRepository.update({ application_id: applicationId }, { selector_id: selectorId })
                .then(result => result.affected !== undefined && result.affected > 0);
        }
        
        async countBySelector(selectorId: number): Promise<number> {
            return this.applicationRepository.count({ where: { selector_id: selectorId } });
        }

        async getShortlistCountsForVacancies(job_profile_id: number): Promise<number> {
            const count = await this.applicationRepository
                .createQueryBuilder("application")
                .where("application.job_profile_id = :jobProfileId", { jobProfileId: job_profile_id })
                .andWhere("application.status = :status", { status: "Pending" })
                .getCount();

            return count;
        }

        // Find the application by candidate email for the given job profile
        async findByCandidateEmail(email: string, job_profile_id: number): Promise<ApplicationInfo | null> {
            const application = await this.applicationRepository
                .createQueryBuilder("application")
                .leftJoinAndSelect("application.candidates", "candidates")
                .where("candidate.email = :email", { email })
                .andWhere("application.job_profile_id = :jobProfileId", { jobProfileId: job_profile_id })
                .getOne();
            if (!application) {
                return null;
            }
            console.log('Found application by email:', application);
            return {
                application_id: application.application_id,
                candidate_id: application.candidate_id,
                candidate_name: application.candidate.name,
                selector_id: application.selector_id ?? 0,  
                selector_name: application.selector?.name ?? "",
            };
        }

        // Find the application by candidate phone number for the given job profile
        async findByCandidatePhoneNumber(phone_number: string, job_profile_id: number): Promise<ApplicationInfo | null> {
            const application = await this.applicationRepository
                .createQueryBuilder("application")
                .leftJoinAndSelect("application.candidates", "candidates")
                .where("candidate.phone_number = :phone_number", { phone_number })
                .andWhere("application.job_profile_id = :jobProfileId", { jobProfileId: job_profile_id })
                .getOne();
            if (!application) {
                return null;
            }
            return {
                application_id: application.application_id,
                candidate_id: application.candidate_id,
                candidate_name: application.candidate.name,
                selector_id: application.selector_id ?? 0,  
                selector_name: application.selector?.name ?? "",
            };
        }

        // Create a new application using the candidate data
        async create(candidateData: Candidate, applicationData: CreateApplicationRequest): Promise<ApplicationData> {
            // add the row to the application table
            const newApplication = this.applicationRepository.create({
                candidate_id: candidateData.candidate_id,
                job_profile_id: applicationData.job_profile_id,
                status: applicationData.status || process.env.DEFAULT_APPLICATION_STATUS,
                vacancy_id: applicationData.vacancy_id,
                created_at: new Date(),
                updated_at: new Date(),
            });

            const savedApplication = await this.applicationRepository.save(newApplication);
            const applicationRecord = await this.applicationRepository.findOne({
                where: { application_id: savedApplication.application_id },
                relations: ["candidate", "selector"]
            });

            if (!applicationRecord) {
                throw new Error("Failed to retrieve the created application");
            }

            // add sample data to the application data

            return {
                application_id: applicationRecord.application_id,
                candidate_id: applicationRecord.candidate_id,
                job_profile_id: applicationRecord.job_profile_id,
                status: applicationRecord.status,
                vacancy_id: applicationRecord.vacancy_id,
                selector_id: applicationRecord.selector_id,
                name: applicationRecord.candidate.name,
                email: applicationRecord.candidate.email,
                created_at: applicationRecord.created_at,
                updated_at: applicationRecord.updated_at,
            };
        }
                
        async findById(applicationId: number): Promise<ApplicationInfo | null> {
            const application = await this.applicationRepository.findOne({
                where: { application_id: applicationId },
                relations: ["candidate", "selector", "jobProfile"]
            });
            if (!application) {
                return null;
            }
            return {
                application_id: application.application_id,
                candidate_id: application.candidate_id,
                candidate_name: application.candidate.name,
                selector_id: application.selector_id ?? 0,  
                selector_name: application.selector?.name ?? "",
                application_status: application.status,
            };
        } 
        
        // Get interview details for a specific application
        async getInterviewDetails(application_id: number): Promise<interview_details_scheduled[]> {
            const application = await this.applicationRepository.findOne({
                where: { application_id },
                relations: ["interviews", "interviews.interviewUsers", "interviews.interviewUsers.user", "interviews.interviewProcess"]
            });
            if (!application) {
                return [];
            }
            return application.interviews.map(interview => {
                const isScheduledStatus = ['Scheduled', 'Rescheduled', 'Done'].includes(interview.status);
                
                return {
                    interview_id: interview.interview_id,
                    candidate_id: application.candidate_id,
                    application_id: interview.application_id,
                    interview_status: interview.status || '',
                    interview_user: interview.interviewUsers && interview.interviewUsers.length > 0 
                        ? interview.interviewUsers.map(iu => ({
                            interview_user_id: iu.user.id,
                            interview_user_email: iu.user.email,
                            interview_user_name: iu.user.name,
                            interview_user_comments: iu.overall_feedback,
                            feedback_status: iu.status,
                        }))
                        : null,
                    interview_date: interview.date,
                    time_slot: interview.time_slot,
                    meeting_URL: interview.meeting_URL,
                    interview_process_details: interview.interviewProcess ? [{
                        interview_process_id: interview.interviewProcess.interview_process_id,
                        interview_process_name: interview.interviewProcess.name,
                        is_process_active: isScheduledStatus
                    }] : null,
                };
            });
        }

        async updateStatus(applicationId: number, status: string): Promise<boolean> {
            const queryRunner = AppDataSource.createQueryRunner();
            await queryRunner.connect();
            await queryRunner.startTransaction();

            try {
                // Update the application status
                const result = await queryRunner.manager.update(
                    ApplicationEntity, 
                    { application_id: applicationId }, 
                    { status }
                );

                if (!result.affected || result.affected === 0) {
                    await queryRunner.rollbackTransaction();
                    return false;
                }

                // If status is "Selected", create pending interviews for each interview process
                if (status === 'Selected') {
                    // Get the application with vacancy_id
                    const application = await queryRunner.manager.findOne(ApplicationEntity, {
                        where: { application_id: applicationId }
                    });

                    if (application && application.vacancy_id) {
                        // Get all interview processes for this vacancy
                        const interviewProcesses = await queryRunner.manager.find(InterviewProcessEntity, {
                            where: { vacancy_id: application.vacancy_id }
                        });

                        // Create a pending interview for each interview process
                        if (interviewProcesses && interviewProcesses.length > 0) {
                            const pendingInterviews = interviewProcesses.map(process => 
                                queryRunner.manager.create(InterviewEntity, {
                                    interview_process_id: process.interview_process_id,
                                    vacancy_id: application.vacancy_id!,
                                    application_id: applicationId,
                                    status: 'Pending'
                                })
                            );

                            await queryRunner.manager.save(InterviewEntity, pendingInterviews);
                        }
                    }
                }

                await queryRunner.commitTransaction();
                return true;
            } catch (error) {
                await queryRunner.rollbackTransaction();
                throw error;
            } finally {
                await queryRunner.release();
            }
        }
                
        // Update Department Head Approval Status
        async updateDepartmentHeadApprovalStatus(approveData: ApproveCandidateDetails): Promise<boolean> {
            const queryRunner = AppDataSource.createQueryRunner();
            await queryRunner.connect();
            await queryRunner.startTransaction();

            try {
                // Create the department head approval record
                const approvalRecord = new DepartmentHeadApprovalEntity();
                approvalRecord.approver_id = approveData.userId;
                approvalRecord.status = approveData.Status;
                approvalRecord.comments = approveData.rejectReason || undefined;
                approvalRecord.approved_at = new Date();

                const savedApproval = await queryRunner.manager.save(DepartmentHeadApprovalEntity, approvalRecord);

                // Update the application with the department head approval ID
                await queryRunner.manager.update(
                    ApplicationEntity,
                    { application_id: approveData.application_id },
                    { department_head_approval_id: savedApproval.approval_id }
                );

                // If the approval status is "Approved", check if both approvals exist
                if (approveData.Status === 'Approved') {
                    // Fetch the application with both approval relations
                    const application = await queryRunner.manager.findOne(ApplicationEntity, {
                        where: { application_id: approveData.application_id },
                        relations: ['departmentHeadApproval', 'hrApproval']
                    });

                    if (!application) {
                        await queryRunner.rollbackTransaction();
                        return false;
                    }

                    // Check if both approvals exist and are approved
                    const hasDeptApproval = application.departmentHeadApproval?.status === process.env.APPROVED_STATUS;
                    const hasHrApproval = application.hrApproval?.status === process.env.APPROVED_STATUS;

                    // If both approvals are approved, update application status to "Approved"
                    if (hasDeptApproval && hasHrApproval) {
                        await queryRunner.manager.update(
                            ApplicationEntity,
                            { application_id: approveData.application_id },
                            { status: process.env.APPROVED_STATUS }
                        );
                    }
                } else if (approveData.Status === process.env.NOT_APPROVED_STATUS) {
                    // Fetch the application with both approval relations
                    const application = await queryRunner.manager.findOne(ApplicationEntity, {
                        where: { application_id: approveData.application_id },
                        relations: ['departmentHeadApproval', 'hrApproval']
                    });

                    if (!application) {
                        await queryRunner.rollbackTransaction();
                        return false;
                    }

                    // // Check if both Not_approved exist and are Not_approved
                    const hasDeptApproval = application.departmentHeadApproval?.status === process.env.NOT_APPROVED_STATUS;
                    const hasHrApproval = application.hrApproval?.status === process.env.NOT_APPROVED_STATUS;

                    // If both approvals are Not_approved, update application status to Not_approved
                    if (hasDeptApproval && hasHrApproval) {
                        await queryRunner.manager.update(
                            ApplicationEntity,
                            { application_id: approveData.application_id },
                            { status: process.env.NOT_APPROVED_STATUS }
                        );
                    }
                }

                await queryRunner.commitTransaction();
                return true;
            } catch (error) {
                await queryRunner.rollbackTransaction();
                throw error;
            } finally {
                await queryRunner.release();
            }
        }

        // Update HR Approval Status
        async updateHrApprovalStatus(approveData: ApproveCandidateDetails): Promise<boolean> {
            const queryRunner = AppDataSource.createQueryRunner();
            await queryRunner.connect();
            await queryRunner.startTransaction();

            try {
                // Create the HR approval record
                const approvalRecord = new HrApprovalEntity();
                approvalRecord.approver_id = approveData.userId;
                approvalRecord.status = approveData.Status;
                approvalRecord.comments = approveData.rejectReason || undefined;
                approvalRecord.approved_at = new Date();

                const savedApproval = await queryRunner.manager.save(HrApprovalEntity, approvalRecord);

                // Update the application with the HR approval ID
                await queryRunner.manager.update(
                    ApplicationEntity,
                    { application_id: approveData.application_id },
                    { hr_approval_id: savedApproval.approval_id }
                );

                // If the approval status is "Approved", check if both approvals exist
                if (approveData.Status === process.env.APPROVED_STATUS) {
                    // Fetch the application with both approval relations
                    const application = await queryRunner.manager.findOne(ApplicationEntity, {
                        where: { application_id: approveData.application_id },
                        relations: ['departmentHeadApproval', 'hrApproval']
                    });

                    if (!application) {
                        await queryRunner.rollbackTransaction();
                        return false;
                    }

                    // Check if both approvals exist and are approved
                    const hasDeptApproval = application.departmentHeadApproval?.status === process.env.APPROVED_STATUS;
                    const hasHrApproval = application.hrApproval?.status === process.env.APPROVED_STATUS;

                    // If both approvals are approved, update application status to "Approved"
                    if (hasDeptApproval && hasHrApproval) {
                        await queryRunner.manager.update(
                            ApplicationEntity,
                            { application_id: approveData.application_id },
                            { status: process.env.APPROVED_STATUS }
                        );
                    }
                } else if (approveData.Status === process.env.NOT_APPROVED_STATUS) {
                    // Fetch the application with both approval relations
                    const application = await queryRunner.manager.findOne(ApplicationEntity, {
                        where: { application_id: approveData.application_id },
                        relations: ['departmentHeadApproval', 'hrApproval']
                    });

                    if (!application) {
                        await queryRunner.rollbackTransaction();
                        return false;
                    }

                    // Check if both Not_approved exist and are Not_approved
                    const hasDeptApproval = application.departmentHeadApproval?.status === process.env.NOT_APPROVED_STATUS;
                    const hasHrApproval = application.hrApproval?.status === process.env.NOT_APPROVED_STATUS;

                    // If both approvals are Not_approved, update application status to Not_approved
                    if (hasDeptApproval && hasHrApproval) {
                        await queryRunner.manager.update(
                            ApplicationEntity,
                            { application_id: approveData.application_id },
                            { status: process.env.NOT_APPROVED_STATUS }
                        );
                    }
                }

                await queryRunner.commitTransaction();
                return true;
            } catch (error) {
                await queryRunner.rollbackTransaction();
                throw error;
            } finally {
                await queryRunner.release();
            }
        }

        // update applications by job profile id with new vacancy id where status is Pending, Selected, Interview_processing, Interview_done, Approved, Not_approved, Interview_moved
        async updateByJobProfileId(job_profile_id: number, vacancy_id: number): Promise<void> {
            await this.applicationRepository.update(
                { 
                    job_profile_id, 
                    status: In([
                        process.env.PENDING_STATUS, 
                        process.env.SELECTED_STATUS, 
                        process.env.INTERVIEW_PROCESSING_STATUS, 
                        process.env.INTERVIEW_DONE_STATUS, 
                        process.env.APPROVED_STATUS, 
                        process.env.NOT_APPROVED_STATUS
                    ]) 
                },
                { vacancy_id }
            );
        }

        async updateVacancyCount(applicationId: number, change: number): Promise<boolean> {
            const application = await this.applicationRepository.findOne({ where: { application_id: applicationId } });
            if (!application) {
                return false;
            }

            const vacancy = await this.vacancyRepository.findOne({ where: { vacancy_id: application.vacancy_id } });
            if (!vacancy) {
                return false;
            }

            // update the vacancy count
            vacancy.count += change;

            await this.vacancyRepository.save(vacancy);
            return true;
        }
}