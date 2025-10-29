import { Repository } from "typeorm";
import { CandidateDataSource } from "../../interfaces/candidate-datasource";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { Approved, Candidate, CandidateDetailsResponse, CandidateDetailsResponseDPTUser, CreateCandidateRequest, DropCandidateDetails, GetCandidateAll, Interview_Done, Interview_processing, MoveCandidateDetails, Pending, RecruitCandidateDetails, Recruited, Rejected, Selected, SigUpCandidateRequest } from "../../../domain/models/candidate";
import { InterviewProcess } from "../../../domain/models/interview-process";
import { ApplicationData } from "../../../domain/models/applications";
import { ApplicationEntity } from "../../../infrastructure/entities/application-entity";
import { InterviewEntity } from "../../../infrastructure/entities/interview-entity";
import { InterviewProcessEntity } from "../../../infrastructure/entities/interview-process-entity";
import { AppDataSource } from "../../../infrastructure/connection/datasource";

export class CandidateDataSourceImpl implements CandidateDataSource{
    private candidateRepository: Repository<CandidateEntity>;
    private interviewProcessRepository: Repository<InterviewProcessEntity>;
    private interviewRepository: Repository<InterviewEntity>;
    private applicationRepository: Repository<ApplicationEntity>;

    constructor(
        candidateRepository: Repository<CandidateEntity>, 
        interviewProcessRepository: Repository<InterviewProcessEntity>,
        interviewRepository: Repository<InterviewEntity>,
        applicationRepository: Repository<ApplicationEntity>
    ) {
        this.candidateRepository = candidateRepository;
        this.interviewProcessRepository = interviewProcessRepository;
        this.interviewRepository = interviewRepository;
        this.applicationRepository = applicationRepository;
    }

    async create(candidate: CreateCandidateRequest): Promise<Candidate> {
        // check if candidate with email already exists
        const existingCandidate = await this.candidateRepository.findOne({ where: { email: candidate.email } });
        if (existingCandidate) {
            return existingCandidate;
        }
        
        // check if candidate with phone number already exists
        const existingPhone = candidate.phone_number 
            ? await this.candidateRepository.findOne({ where: { phone_number: candidate.phone_number } }) 
            : null;
        if (existingPhone) {
            return existingPhone;
        }
        
        // check if candidate with name already exists
        const existingName = await this.candidateRepository.findOne({ where: { name: candidate.name } });
        if (existingName) {
            return existingName;
        }

        // create new candidate if no duplicates found
        const candidateEntity = this.candidateRepository.create({
            name: candidate.name,
            email: candidate.email,
            phone_number: candidate.phone_number,
            join_date: candidate.join_date,
            status: candidate.status || process.env.DEFAULT_CANDIDATE_STATUS || "Active",
        });
        await this.candidateRepository.save(candidateEntity);
        return candidateEntity;
    }

    async findByEmail(email: string): Promise<Candidate | null> {
        const candidate = await this.candidateRepository.findOne({ where: { email } });
        return candidate || null;
    }

    async findById(candidateId: number): Promise<Candidate | null> {
        const candidate = await this.candidateRepository.findOne({ where: { candidate_id: candidateId } });
        return candidate || null;
    }

    async findByPhoneNumber(phoneNumber: string): Promise<Candidate | null> {
        const candidate = await this.candidateRepository.findOne({ where: { phone_number: phoneNumber } });
        return candidate || null;
    }

    async findByName(name: string): Promise<Candidate | null> {
        const candidate = await this.candidateRepository.findOne({ where: { name } });
        return candidate || null;
    }

    async getInterviewProcess(vacancy_id: number): Promise<InterviewProcess | null> {
        const interviewProcess = await this.interviewProcessRepository.findOne({ where: { vacancy_id } });
        return interviewProcess || null;
    }

    // Drop candidate
    async dropCandidate(dropCandidateData: DropCandidateDetails): Promise<Candidate> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const DROPPED_STATUS = process.env.DROPPED_STATUS || "Dropped";
            // Update application status to "Dropped"
            const application = await queryRunner.manager.findOne(ApplicationEntity, { where: { application_id: dropCandidateData.application_id }, relations: ["candidate"] });
            if (!application) {
                throw new Error(`Application with ID ${dropCandidateData.application_id} not found`);
            }
            application.status = DROPPED_STATUS;
            await queryRunner.manager.save(application);
            await queryRunner.commitTransaction();
            return application.candidate;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // move candidate to interview done
    async moveCandidateToInterviewDone(moveCandidateData: MoveCandidateDetails): Promise<Candidate> {
        const queryRunner = AppDataSource.createQueryRunner();
        await queryRunner.connect();
        await queryRunner.startTransaction();

        try {
            const application = await queryRunner.manager.findOne(ApplicationEntity, { where: { application_id: moveCandidateData.application_id }, relations: ["candidate"] });
            if (!application) {
                throw new Error(`Application with ID ${moveCandidateData.application_id} not found`);
            }

            application.status = process.env.INTERVIEW_MOVED_STATUS || "Interview_Moved";
            await queryRunner.manager.save(application);
            await queryRunner.commitTransaction();
            return application.candidate;
        } catch (error) {
            await queryRunner.rollbackTransaction();
            throw error;
        } finally {
            await queryRunner.release();
        }
    }

    // Get interview processes for scheduling interviews 
    // Check the interview table for this given application_id and check the status ("Scheduled" / "Rescheduled" / "Done")
    // If any of these statuses are available, set selectable_status to False, else True
    async getInterviewProcessesForScheduling(vacancy_id: number, application_id: number): Promise<InterviewProcess[]> {
        // Fetch all interview processes for this vacancy
        const interviewProcesses = await this.interviewProcessRepository.find({ where: { vacancy_id } });

        console.log('Fetched interview processes:', interviewProcesses);
        
        if (!interviewProcesses || interviewProcesses.length === 0) {
            return [];
        }

        // Check if there are any interviews for this application with status "Scheduled", "Rescheduled", or "Done"
        const interviews = await this.interviewRepository.find({
            where: {
                application_id,
                vacancy_id
            }
        });

        console.log('Fetched interviews for application:', interviews);

        // Check if there are any non-pending interviews
        const hasNonPendingInterview = interviews.some(interview => 
            interview.status !== process.env.INTERVIEW_PENDING_STATUS
        );

        // Map each interview process and set selectable_status based on whether it's already scheduled
        return interviewProcesses.map(interviewProcess => {
            // Check if this specific interview process has been scheduled for this application
            const hasScheduledInterview = interviews.some(interview => 
                interview.interview_process_id === interviewProcess.interview_process_id &&
                (interview.status === process.env.INTERVIEW_SCHEDULED_STATUS ||
                 interview.status === process.env.INTERVIEW_RESCHEDULED_STATUS ||
                 interview.status === process.env.INTERVIEW_COMPLETED_STATUS)
            );

            return {
                ...interviewProcess,
                selectable_status: !hasScheduledInterview, // True if not scheduled, False if already scheduled
                schedulable: !hasNonPendingInterview, // True if no non-pending interviews exist
                interview_details: interviews
                    .filter(interview => interview.interview_process_id === interviewProcess.interview_process_id)
                    .map(interview => ({
                        interview_id: interview.interview_id,
                        interview_status: interview.status,
                        interview_process_name: interviewProcess.name,
                        interview_date: interview.date,
                        meeting_link: interview.meeting_URL,
                        time_slot: interview.time_slot
                    })) || null
            };
        });
    }

    // For Department Head 
    async getAllCandidatesForDepartmentHead(vacancy_id: number): Promise<CandidateDetailsResponse> {
        // Fetch all applications for the vacancy with related data
        const candidates = await this.candidateRepository
            .createQueryBuilder('candidate')
            .leftJoinAndSelect('candidate.applications', 'application')
            .leftJoinAndSelect('application.vacancy', 'vacancy')
            .leftJoinAndSelect('vacancy.interviewProcesses', 'vacancy_interview_process')
            .leftJoinAndSelect('application.selector', 'selector')
            .leftJoinAndSelect('application.interviews', 'interview')
            .leftJoinAndSelect('interview.interviewProcess', 'interview_process')
            .leftJoinAndSelect('interview.interviewUsers', 'interview_user')
            .leftJoinAndSelect('interview_user.user', 'interviewer')
            .leftJoinAndSelect('application.departmentHeadApproval', 'deptHeadApproval')
            .leftJoinAndSelect('application.hrApproval', 'hrApproval')
            .where('vacancy.vacancy_id = :vacancy_id', { vacancy_id })
            .andWhere('application.vacancy_id = :vacancy_id', { vacancy_id })
            .getMany();

        const result: CandidateDetailsResponse = {
            Pending: [],
            Selected: [],
            Interview_processing: [],
            Interview_Done: [],
            Approved: [],
            Rejected: [],
            Recruited: []
        };

            candidates.forEach(candidate => {
            candidate.applications?.forEach(application => {
                const status = application.status;
                console.log(`Processing application ID ${application.application_id} with status: ${status}`);
                
                switch (status) {
                    case process.env.PENDING_STATUS:
                        result.Pending.push(this.mapToPending(candidate, application));
                        break;
                    case process.env.SELECTED_STATUS:
                        result.Selected.push(this.mapToSelected(candidate, application));
                        break;
                    case process.env.INTERVIEW_PROCESSING_STATUS:
                        result.Interview_processing.push(this.mapToInterviewProcessing(candidate, application));
                        break;
                    case process.env.INTERVIEW_DONE_STATUS:
                        result.Interview_Done.push(this.mapToInterviewDone(candidate, application));
                        break;
                    case process.env.INTERVIEW_MOVED_STATUS:
                        result.Interview_Done.push(this.mapToInterviewDone(candidate, application));
                        break;
                    case process.env.APPROVED_STATUS:
                        result.Approved.push(this.mapToApproved(candidate, application));
                        break;
                    case process.env.SELECTION_REJECTED_STATUS:
                    case process.env.NOT_APPROVED_STATUS:
                    case process.env.DROPPED_STATUS:
                    case process.env.REJECTED_STATUS:
                        result.Rejected.push(this.mapToRejected(candidate, application));
                        break;
                    case process.env.RECRUITED_STATUS:
                        result.Recruited.push(this.mapToRecruited(candidate, application));
                        break;
                }
            });
        });
        console.log("Mapped result:", result);

        return result;
    }

    // For Department User
    async getAllCandidatesForDepartmentUser(vacancy_id: number, userId: number): Promise<CandidateDetailsResponseDPTUser> {
        const result: CandidateDetailsResponseDPTUser = {
            Pending: [],
            Interview_processing: []
        };

        // Check if user is a selector for this vacancy
        const candidates = await this.candidateRepository
                .createQueryBuilder('candidate')
                .leftJoinAndSelect('candidate.applications', 'application')
                .leftJoinAndSelect('application.vacancy', 'vacancy')
                .leftJoinAndSelect('vacancy.interviewProcesses', 'vacancy_interview_process')
                .leftJoinAndSelect('application.selector', 'selector')
                .leftJoinAndSelect('application.interviews', 'interview')
                .leftJoinAndSelect('interview.interviewProcess', 'interview_process')
                .leftJoinAndSelect('interview.interviewUsers', 'interview_user')
                .leftJoinAndSelect('interview_user.user', 'interviewer')
                .where('vacancy.vacancy_id = :vacancy_id', { vacancy_id })
                .andWhere('application.vacancy_id = :vacancy_id', { vacancy_id })
                .andWhere('(selector.id = :userId OR interview_user.userId = :userId)', { userId })
                .getMany();

        candidates.forEach(candidate => {
            candidate.applications?.forEach(application => {
                const status = application.status;
                
                // For Pending status - check if user is the selector for this application
                if (status === process.env.PENDING_STATUS && application.selector?.id === userId) {
                    result.Pending.push(this.mapToPending(candidate, application));
                }
                
                // For Interview Processing - check if user is assigned as interviewer
                if (status === process.env.INTERVIEW_PROCESSING_STATUS) {
                    const userInterviews = application.interviews?.filter((interview: any) => 
                        interview.interviewUsers?.some((iu: any) => iu.userId === userId) &&
                        [process.env.INTERVIEW_SCHEDULED_STATUS, process.env.INTERVIEW_RESCHEDULED_STATUS, process.env.INTERVIEW_COMPLETED_STATUS].includes(interview.status)
                    );
                    
                    if (userInterviews && userInterviews.length > 0) {
                        // Filter to only show interviews assigned to this user
                        const filteredApplication = {
                            ...application,
                            interviews: userInterviews
                        };
                        result.Interview_processing.push(this.mapToInterviewProcessing(candidate, filteredApplication));
                    } else if (application.selector?.id === userId) {
                        // If user is selector but no interviews assigned, still show with empty interview details
                        result.Interview_processing.push(this.mapToInterviewProcessing(candidate, application));
                    }
                }
            });
        });

        return result;
    }

    private mapToPending(candidate: CandidateEntity, application: any): Pending {
        const scores = [
            application.knowledge_score,
            application.skill_score,
            application.value_score,
            application.experience_score,
            application.certification_score
        ]
            .filter(score => score !== null && score !== undefined)
            .map(score => parseFloat(score as string)) as number[];

        console.log("scores array:", scores);

        let ai_score = scores.length > 0 
            ? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length))
            : 0;

        return {
            application_id: application.application_id,
            candidate_id: candidate.candidate_id,
            candidate_name: candidate.name,
            candidate_email: candidate.email,
            candidate_phone_number: candidate.phone_number,
            application_status: application.status,
            selector_details: application.selector ? [{
                selector_id: application.selector.id,
                selector_name: application.selector.name,
                selector_email: application.selector.email
            }] : null,
            AI_score: ai_score
        };
    }

    private mapToSelected(candidate: CandidateEntity, application: any): Selected {
        return {
            application_id: application.application_id,
            candidate_id: candidate.candidate_id,
            candidate_name: candidate.name,
            candidate_email: candidate.email,
            candidate_phone_number: candidate.phone_number,
            application_status: application.status
        };
    }

    private mapToInterviewProcessing(candidate: CandidateEntity, application: ApplicationEntity): Interview_processing {
        // Filter for scheduled/rescheduled/Completed interviews (exclude done interviews)
        const activeInterviews = application.interviews?.filter((interview: InterviewEntity) => 
            [
            process.env.INTERVIEW_SCHEDULED_STATUS, 
            process.env.INTERVIEW_RESCHEDULED_STATUS, 
            process.env.INTERVIEW_COMPLETED_STATUS,
            process.env.INTERVIEW_PENDING_STATUS
            ].includes(interview.status)
        ) || [];
        
        console.log('Active interviews after filtering:', activeInterviews);

        // Get interview processes from the vacancy
        const interviewProcessDetails = application.vacancy?.interviewProcesses?.length > 0
            ? application.vacancy.interviewProcesses.map((process: any) => ({
                interview_process_id: process.interview_process_id,
                interview_process_name: process.name
            }))
            : null;

        return {
            application_id: application.application_id,
            candidate_id: candidate.candidate_id,
            candidate_name: candidate.name,
            candidate_email: candidate.email,
            candidate_phone_number: candidate.phone_number,
            application_status: application.status,
            interview_process_details: interviewProcessDetails,
            interview_details: activeInterviews.map((interview: any) => ({
                interview_id: interview.interview_id,
                interview_status: interview.status,
                interview_process_name: interview.interviewProcess?.name || '',
                interview_date: interview.date,
                meeting_link: interview.meeting_URL,
                interviewer_details: activeInterviews.flatMap((interview: any) => 
                interview.interviewUsers?.map((iu: any) => ({
                    interviewer_id: iu.user?.id,
                    interviewer_name: iu.user?.name,
                    interviewer_email: iu.user?.email,
                    interview_user_comments: iu.overall_feedback,
                    feedback_status: iu.status,
                })) || []),
            })),
        };
    }

    private mapToInterviewDone(candidate: CandidateEntity, application: any): Interview_Done {
        return {
            application_id: application.application_id,
            candidate_id: candidate.candidate_id,
            candidate_name: candidate.name,
            candidate_email: candidate.email,
            candidate_phone_number: candidate.phone_number,
            application_status: application.status,
            HR_Approval_status: application.hrApproval?.status,
            DPT_head_Approval_status: application.departmentHeadApproval?.status
        };
    }

    private mapToApproved(candidate: CandidateEntity, application: any): Approved {
        return {
            application_id: application.application_id,
            candidate_id: candidate.candidate_id,
            candidate_name: candidate.name,
            candidate_email: candidate.email,
            candidate_phone_number: candidate.phone_number,
            application_status: application.status
        };
    }

    private mapToRejected(candidate: CandidateEntity, application: any): Rejected {
        return {
            application_id: application.application_id,
            candidate_id: candidate.candidate_id,
            candidate_name: candidate.name,
            candidate_email: candidate.email,
            candidate_phone_number: candidate.phone_number,
            application_status: application.status
        };
    }

    private mapToRecruited(candidate: CandidateEntity, application: any): Recruited {
        return {
            application_id: application.application_id,
            candidate_id: candidate.candidate_id,
            candidate_name: candidate.name,
            candidate_email: candidate.email,
            candidate_phone_number: candidate.phone_number,
            application_status: application.status
        };
    }
    
    // Get candidate details by application ID
    async getCandidateDetails(application_id: number): Promise<ApplicationData | null> {
        const result = await this.candidateRepository
            .createQueryBuilder('candidate')
            .leftJoinAndSelect('candidate.applications', 'application')
            .leftJoinAndSelect('application.vacancy', 'vacancy')
            .leftJoinAndSelect('application.selector', 'selector')
            .leftJoinAndSelect('vacancy.jobProfile', 'job_profile')
            .where('application.application_id = :application_id', { application_id })
            .getOne();

        if (!result || !result.applications || result.applications.length === 0) {
            return null;
        }

        const application = result.applications[0];
        
        return {
            application_id: application.application_id,
            job_profile_id: application.vacancy?.jobProfile?.job_profile_id || 0,
            job_profile_title: application.vacancy?.jobProfile?.job_profile_title || '',
            vacancy_id: application.vacancy?.vacancy_id,
            candidate_id: result.candidate_id,
            name: result.name,
            email: result.email,
            phone_number: result.phone_number,
            selector_id: application.selector?.id,
            selector_name: application.selector?.name,
            skills_score: application.skill_score,
            values_score: application.value_score,
            knowledge_score: application.knowledge_score,
            experience_score: application.experience_score,
            certifications_score: application.certification_score,
            AI_report_link: application.AI_report_link,
            CV_PDF_link: application.CV_PDF_link,
            status: application.status,
            created_at: application.created_at,
            updated_at: application.updated_at,
            job_profile_details: application.vacancy?.jobProfile ? {
                job_profile_id: application.vacancy.jobProfile.job_profile_id,
                skills: application.vacancy.jobProfile.skills,
                values: application.vacancy.jobProfile.values,
                knowledge: application.vacancy.jobProfile.knowledge,
                experience: application.vacancy.jobProfile.experience,
                certifications: application.vacancy.jobProfile.certifications
            } : undefined
        };
    }

    // Get full candidate details by application ID
    async getFullCandidateDetails(application_id: number): Promise<any> {
        // Fetch the application with all related data
        const application = await this.candidateRepository
            .createQueryBuilder('candidate')
            .leftJoinAndSelect('candidate.applications', 'application')
            .leftJoinAndSelect('application.vacancy', 'vacancy')
            .leftJoinAndSelect('vacancy.jobProfile', 'jobProfile')
            .leftJoinAndSelect('vacancy.interviewProcesses', 'vacancyInterviewProcesses')
            .leftJoinAndSelect('application.selector', 'selector')
            .leftJoinAndSelect('application.interviews', 'interview')
            .leftJoinAndSelect('interview.interviewProcess', 'interviewProcess')
            .leftJoinAndSelect('interview.interviewUsers', 'interviewUser')
            .leftJoinAndSelect('interviewUser.user', 'interviewer')
            .leftJoinAndSelect('application.departmentHeadApproval', 'deptHeadApproval')
            .leftJoinAndSelect('application.hrApproval', 'hrApproval')
            .where('application.application_id = :application_id', { application_id })
            .getOne();

        if (!application || !application.applications || application.applications.length === 0) {
            throw new Error(`Application with ID ${application_id} not found`);
        }

        const app = application.applications[0];
        const candidate = application;

        // Build the basic response
        const response: any = {
            application_id: app.application_id,
            candidate_id: candidate.candidate_id,
            candidate_name: candidate.name,
            candidate_email: candidate.email,
            candidate_phone_number: candidate.phone_number,
            main_status: app.status,
            AI_score: this.calculateAIScore(app),
            AI_report_link: app.AI_report_link,
            CV_PDF_link: app.CV_PDF_link
        };

        // Add job description details
        if (app.vacancy && app.vacancy.jobProfile) {
            response.job_description_details = {
                job_profile_id: app.vacancy.jobProfile.job_profile_id,
                job_profile_title: app.vacancy.jobProfile.job_profile_title,
                vacancy_id: app.vacancy.vacancy_id,
                skills: app.vacancy.jobProfile.skills,
                values: app.vacancy.jobProfile.values,
                knowledge: app.vacancy.jobProfile.knowledge,
                experience: app.vacancy.jobProfile.experience,
                certifications: app.vacancy.jobProfile.certifications
            };
        }

        // Add candidate scores
        response.candidateScores = {
            skills_score: app.skill_score,
            values_score: app.value_score,
            knowledge_score: app.knowledge_score,
            experience_score: app.experience_score,
            certifications_score: app.certification_score
        };

        // Conditional data based on status
        const status = app.status.toLowerCase();

        // If status is "Pending", include selector details
        if (status === 'pending') {
            if (app.selector) {
                response.selector_details = [{
                    selector_id: app.selector.id,
                    selector_name: app.selector.name,
                    selector_email: app.selector.email
                }];
            }
        }

        // If status is "Selected" or interview-related, include interview details
        if (status === 'selected' || status === 'scheduled' || status === 'interview_processing' || 
            status === 'interview_done') {
            
            // Add selector details if available
            if (app.selector) {
                response.selector_details = [{
                    selector_id: app.selector.id,
                    selector_name: app.selector.name,
                    selector_email: app.selector.email
                }];
            }

            // Get all interview processes for this vacancy
            if (app.vacancy?.interviewProcesses && app.vacancy.interviewProcesses.length > 0) {
                response.interview_process_details = app.vacancy.interviewProcesses.map((interviewProcess: any) => ({
                    interview_process_id: interviewProcess.interview_process_id,
                    interview_process_name: interviewProcess.name
                }));
            }

            // Get interview details with nested interview user details
            if (app.interviews && app.interviews.length > 0) {
                response.interview_details = app.interviews.map((interview: any) => {
                    // Build interview user details for this specific interview
                    const interviewUserDetails = interview.interviewUsers && interview.interviewUsers.length > 0
                        ? interview.interviewUsers.map((interviewUser: any) => ({
                            interviewer_id: interviewUser.user?.id,
                            interviewer_name: interviewUser.user?.name,
                            interviewer_email: interviewUser.user?.email,
                            interview_user_comments: interviewUser.overall_feedback,
                            feedback_status: interviewUser.status,
                            feedback_scores: {
                                basic_qualifications_feedback: interviewUser.basic_qualifications_feedback,
                                additional_qualifications_feedback: interviewUser.additional_qualifications_feedback,
                                additional_experience_feedback: interviewUser.additional_experience_feedback,
                                achievements_feedback: interviewUser.achievements_feedback,
                                performance_feedback: interviewUser.performance_feedback
                            }
                        }))
                        : [];

                    return {
                        interview_id: interview.interview_id,
                        interview_status: interview.status,
                        interview_process_name: interview.interviewProcess?.name,
                        interview_date: interview.date,
                        meeting_link: interview.meeting_URL,
                        time_slot: interview.time_slot,
                        interview_user_details: interviewUserDetails.length > 0 ? interviewUserDetails : null
                    };
                });
            }
        }

        // If status is "Interview_Done", include approval details
        if (status === 'interview_done' || status === 'interview done') {
            // Include all the interview-related details
            if (app.selector) {
                response.selector_details = [{
                    selector_id: app.selector.id,
                    selector_name: app.selector.name,
                    selector_email: app.selector.email
                }];
            }

            // Add interview process information
            if (app.vacancy?.interviewProcesses && app.vacancy.interviewProcesses.length > 0) {
                response.interview_process_details = app.vacancy.interviewProcesses.map((interviewProcess: any) => ({
                    interview_process_id: interviewProcess.interview_process_id,
                    interview_process_name: interviewProcess.name
                }));
            }

            // Get interview details with nested interview user details
            if (app.interviews && app.interviews.length > 0) {
                response.interview_details = app.interviews.map((interview: any) => {
                    // Build interview user details for this specific interview
                    const interviewUserDetails = interview.interviewUsers && interview.interviewUsers.length > 0
                        ? interview.interviewUsers.map((interviewUser: any) => ({
                            interviewer_id: interviewUser.user?.id,
                            interviewer_name: interviewUser.user?.name,
                            interviewer_email: interviewUser.user?.email,
                            interview_user_comments: interviewUser.overall_feedback,
                            feedback_status: interviewUser.status,
                            feedback_scores: {
                                basic_qualifications_feedback: interviewUser.basic_qualifications_feedback,
                                additional_qualifications_feedback: interviewUser.additional_qualifications_feedback,
                                additional_experience_feedback: interviewUser.additional_experience_feedback,
                                achievements_feedback: interviewUser.achievements_feedback,
                                performance_feedback: interviewUser.performance_feedback
                            }
                        }))
                        : [];

                    return {
                        interview_id: interview.interview_id,
                        interview_status: interview.status,
                        interview_process_name: interview.interviewProcess?.name,
                        interview_date: interview.date,
                        meeting_link: interview.meeting_URL,
                        time_slot: interview.time_slot,
                        interview_user_details: interviewUserDetails.length > 0 ? interviewUserDetails : null
                    };
                });
            }

            // Add HR approval details
            if (app.hrApproval) {
                response.HR_Approval_details = {
                    HR_approval_status: app.hrApproval.status,
                    comments: app.hrApproval.comments
                };
            }

            // Add Department Head approval details
            if (app.departmentHeadApproval) {
                response.DPT_head_Approval_details = {
                    DPT_head_approval_status: app.departmentHeadApproval.status,
                    comments: app.departmentHeadApproval.comments
                };
            }
        }

        // If status is "Approved", include approval and recruitment details
        if (status === 'approved') {
            // Include all previous details
            if (app.selector) {
                response.selector_details = [{
                    selector_id: app.selector.id,
                    selector_name: app.selector.name,
                    selector_email: app.selector.email
                }];
            }

            // Add interview process information
            if (app.vacancy?.interviewProcesses && app.vacancy.interviewProcesses.length > 0) {
                response.interview_process_details = app.vacancy.interviewProcesses.map((interviewProcess: any) => ({
                    interview_process_id: interviewProcess.interview_process_id,
                    interview_process_name: interviewProcess.name
                }));
            }

            // Get interview details with nested interview user details
            if (app.interviews && app.interviews.length > 0) {
                response.interview_details = app.interviews.map((interview: any) => {
                    // Build interview user details for this specific interview
                    const interviewUserDetails = interview.interviewUsers && interview.interviewUsers.length > 0
                        ? interview.interviewUsers.map((interviewUser: any) => ({
                            interviewer_id: interviewUser.user?.id,
                            interviewer_name: interviewUser.user?.name,
                            interviewer_email: interviewUser.user?.email,
                            interview_user_comments: interviewUser.overall_feedback,
                            feedback_status: interviewUser.status,
                            feedback_scores: {
                                basic_qualifications_feedback: interviewUser.basic_qualifications_feedback,
                                additional_qualifications_feedback: interviewUser.additional_qualifications_feedback,
                                additional_experience_feedback: interviewUser.additional_experience_feedback,
                                achievements_feedback: interviewUser.achievements_feedback,
                                performance_feedback: interviewUser.performance_feedback
                            }
                        }))
                        : [];

                    return {
                        interview_id: interview.interview_id,
                        interview_status: interview.status,
                        interview_process_name: interview.interviewProcess?.name,
                        interview_date: interview.date,
                        meeting_link: interview.meeting_URL,
                        time_slot: interview.time_slot,
                        interview_user_details: interviewUserDetails.length > 0 ? interviewUserDetails : null
                    };
                });
            }

            // Add HR approval details
            if (app.hrApproval) {
                response.HR_Approval_details = {
                    HR_approval_status: app.hrApproval.status,
                    comments: app.hrApproval.comments
                };
            }

            // Add Department Head approval details
            if (app.departmentHeadApproval) {
                response.DPT_head_Approval_details = {
                    DPT_head_approval_status: app.departmentHeadApproval.status,
                    comments: app.departmentHeadApproval.comments
                };
            }

            // Add joined date if available
            response.joined_date = candidate.join_date;
        }

        // If status is "Recruited", include all details including joined date
        if (status === 'recruited') {
            // Include all previous details
            if (app.selector) {
                response.selector_details = [{
                    selector_id: app.selector.id,
                    selector_name: app.selector.name,
                    selector_email: app.selector.email
                }];
            }

            // Add interview process information
            if (app.vacancy?.interviewProcesses && app.vacancy.interviewProcesses.length > 0) {
                response.interview_process_details = app.vacancy.interviewProcesses.map((interviewProcess: any) => ({
                    interview_process_id: interviewProcess.interview_process_id,
                    interview_process_name: interviewProcess.name
                }));
            }

            // Get interview details with nested interview user details
            if (app.interviews && app.interviews.length > 0) {
                response.interview_details = app.interviews.map((interview: any) => {
                    // Build interview user details for this specific interview
                    const interviewUserDetails = interview.interviewUsers && interview.interviewUsers.length > 0
                        ? interview.interviewUsers.map((interviewUser: any) => ({
                            interviewer_id: interviewUser.user?.id,
                            interviewer_name: interviewUser.user?.name,
                            interviewer_email: interviewUser.user?.email,
                            interview_user_comments: interviewUser.overall_feedback,
                            feedback_status: interviewUser.status,
                            feedback_scores: {
                                basic_qualifications_feedback: interviewUser.basic_qualifications_feedback,
                                additional_qualifications_feedback: interviewUser.additional_qualifications_feedback,
                                additional_experience_feedback: interviewUser.additional_experience_feedback,
                                achievements_feedback: interviewUser.achievements_feedback,
                                performance_feedback: interviewUser.performance_feedback
                            }
                        }))
                        : [];

                    return {
                        interview_id: interview.interview_id,
                        interview_status: interview.status,
                        interview_process_name: interview.interviewProcess?.name,
                        interview_date: interview.date,
                        meeting_link: interview.meeting_URL,    
                        time_slot: interview.time_slot,
                        interview_user_details: interviewUserDetails.length > 0 ? interviewUserDetails : null
                    };
                });
            }

            // Add HR approval details
            if (app.hrApproval) {
                response.HR_Approval_details = {
                    HR_approval_status: app.hrApproval.status,
                    comments: app.hrApproval.comments
                };
            }

            // Add Department Head approval details
            if (app.departmentHeadApproval) {
                response.DPT_head_Approval_details = {
                    DPT_head_approval_status: app.departmentHeadApproval.status,
                    comments: app.departmentHeadApproval.comments
                };
            }

            // Add joined date
            response.joined_date = candidate.join_date;
        }

        return response;
    }

    // Helper method to calculate AI score
    private calculateAIScore(application: any): number | undefined {
        const scores = [
            application.knowledge_score,
            application.skill_score,
            application.value_score,
            application.experience_score,
            application.certification_score
        ].filter(score => score !== null && score !== undefined);

        if (scores.length === 0) return undefined;

        const sum = scores.reduce((acc, score) => acc + parseFloat(score.toString()), 0);
        return Math.round((sum / scores.length) * 100) / 100;
    }

    // Update candidate join date
    async update(data: RecruitCandidateDetails): Promise<Candidate> {
        // Find the candidate associated with the application
        const application = await this.applicationRepository.findOne({
            where: { application_id: data.application_id },
            relations: ['candidate']
        });
        
        if (!application) {
            throw new Error("Application not found");
        }

        // Update the candidate with join_date
        const updateResult = await this.candidateRepository.update(
            { candidate_id: application.candidate_id },
            { 
                join_date: data.joinDate,
                updated_at: new Date()
            }
        );

        if (!updateResult.affected || updateResult.affected === 0) {
            throw new Error("Failed to update candidate");
        }

        // Fetch and return the updated candidate
        const updatedCandidate = await this.candidateRepository.findOne({
            where: { candidate_id: application.candidate_id }
        });

        if (!updatedCandidate) {
            throw new Error("Failed to retrieve updated candidate");
        }

        const recruited_candidate_details: RecruitCandidateDetails = {
            application_id: data.application_id,
            joinDate: updatedCandidate.join_date!,
            performedByUserId: data.performedByUserId
        };

        return {
            candidate_id: updatedCandidate.candidate_id,
            name: updatedCandidate.name,
            email: updatedCandidate.email,
            phone_number: updatedCandidate.phone_number,
            join_date: updatedCandidate.join_date,
            status: updatedCandidate.status,
            created_at: updatedCandidate.created_at,
            updated_at: updatedCandidate.updated_at,
            recruited_candidate_details: recruited_candidate_details
        };
    }
}