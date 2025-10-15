import { Repository } from "typeorm";
import { CandidateDataSource } from "../../interfaces/candidate-datasource";
import { CandidateEntity } from "../../../infrastructure/entities/candidates-entity";
import { Candidate, CreateCandidateRequest } from "../../../domain/models/candidate";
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
}