import { Repository } from "typeorm";
import { CandidateDataSource } from "../../interfaces/candidate-datasource";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { Candidate, CreateCandidateRequest, GetCandidateAll } from "../../../domain/models/candidate";
import { InterviewProcess } from "../../../domain/models/interview-process";

export class CandidateDataSourceImpl implements CandidateDataSource{
    private candidateRepository: Repository<CandidateEntity>;
    private interviewProcessRepository: Repository<InterviewProcess>;

    constructor(candidateRepository: Repository<CandidateEntity>, interviewProcessRepository: Repository<InterviewProcess>) {
        this.candidateRepository = candidateRepository;
        this.interviewProcessRepository = interviewProcessRepository;
    }

    async create(candidate: CreateCandidateRequest): Promise<Candidate> {
        // check if user candidate email, phone number, name already exists
        const existingCandidate = await this.candidateRepository.findOne({ where: { email: candidate.email } });
        if (existingCandidate) {
            throw new Error(`Candidate with email ${candidate.email} already exists`);
        }
        const existingPhone = candidate.phone_number ? await this.candidateRepository.findOne({ where: { phone_number: candidate.phone_number } }) : null;
        if (existingPhone) {
            throw new Error(`Candidate with phone number ${candidate.phone_number} already exists`);
        }
        const existingName = await this.candidateRepository.findOne({ where: { name: candidate.name } });
        if (existingName) {
            throw new Error(`Candidate with name ${candidate.name} already exists`);
        }

        // create candidate 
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

    async getAllCandidates(vacancy_id: number): Promise<GetCandidateAll[]> {
        const candidates = await this.candidateRepository
            .createQueryBuilder('candidate')
            .leftJoinAndSelect('candidate.applications', 'application')
            .leftJoinAndSelect('application.vacancy', 'vacancy')
            .leftJoinAndSelect('application.jobProfile', 'job_profile')
            .leftJoinAndSelect('application.selector', 'selector')
            .leftJoinAndSelect('selector.user', 'selector_user')
            .leftJoinAndSelect('application.interviews', 'interview')
            .leftJoinAndSelect('interview.interviewProcess', 'interview_process')
            .leftJoinAndSelect('interview.interviewUsers', 'interview_user')
            .leftJoinAndSelect('interview_user.user', 'interviewer')
            .where('vacancy.vacancy_id = :vacancy_id', { vacancy_id })
            .getMany();

        return candidates.flatMap(candidate =>
            candidate.applications?.map(application => {
                // Calculate AI score from individual scores
                const scores = [
                    application.knowledge_score,
                    application.skill_score,
                    application.value_score,
                    application.experience_score,
                    application.certification_score
                ].filter(score => score !== null && score !== undefined) as number[];

                let ai_score = scores.length > 0 
                    ? Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 100) / 100
                    : undefined;
                if (ai_score !== undefined) {
                    // Round to 2 decimal places
                    ai_score = Math.round(ai_score * 100) / 100;
                }

                return {
                    application_id: application.application_id,
                    candidate_id: candidate.candidate_id,
                    vacancy_id: application.vacancy?.vacancy_id,
                    job_profile_id: application.jobProfile?.job_profile_id,
                    candidate_name: candidate.name,
                    candidate_email: candidate.email,
                    candidate_phone_number: candidate.phone_number,
                    selector_details: application.selector ? [{
                        selector_id: application.selector.id,
                        selector_name: application.selector.name,
                        selector_email: application.selector.email
                    }] : null,
                    interview_process_details: application.interviews?.length > 0
                        ? Array.from(new Map(
                            application.interviews
                                .filter(interview => interview.interviewProcess)
                                .map(interview => [
                                    interview.interviewProcess.interview_process_id,
                                    {
                                        interview_process_id: interview.interviewProcess.interview_process_id,
                                        interview_process_name: interview.interviewProcess.name
                                    }
                                ])
                        ).values())
                        : null,
                    interview_details: application.interviews?.map(interview => ({
                        interview_id: interview.interview_id,
                        interview_date: interview.date,
                        interview_status: interview.status,
                        meeting_link: interview.meeting_URL,
                        interviewer_details: interview.interviewUsers?.map(interviewUser => ({
                            interviewer_id: interviewUser.user.id,
                            interviewer_name: interviewUser.user.name,
                            interviewer_email: interviewUser.user.email
                        })) || []
                    })) || null,
                    AI_score: ai_score,
                    status: application.status || candidate.status,
                    created_at: application.created_at,
                    updated_at: application.updated_at
                };
            }) || []
        );
    }
}