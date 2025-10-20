import { CandidateRepository } from "../interfaces/repositories/candidate-repository";
import { CandidateDataSource } from "../../data/interfaces/candidate-datasource";
import { Candidate, CandidateDetailsResponse, CandidateDetailsResponseDPTUser, CreateCandidateRequest, GetFullCandidateDetails } from "../models/candidate";
import { InterviewProcess } from "../models/interview-process";
import { ApplicationData } from "../models/applications";

export class CandidateRepositoryImpl implements CandidateRepository {
    candidateDataSource: CandidateDataSource;

    constructor(candidateDataSource: CandidateDataSource) {
        this.candidateDataSource = candidateDataSource;
    }

    async create(candidate: CreateCandidateRequest): Promise<Candidate> {
        return await this.candidateDataSource.create(candidate);
    }

    async findById(candidateId: number): Promise<Candidate | null> {
        return await this.candidateDataSource.findById(candidateId);
    }

    async findByEmail(email: string): Promise<Candidate | null> {
        // This would need to be implemented in the data source
        // For now, we'll throw an error or return null
        throw new Error("findByEmail not implemented in candidate data source");
    }

    async findByPhoneNumber(phoneNumber: string): Promise<Candidate | null> {
        // This would need to be implemented in the data source
        throw new Error("findByPhoneNumber not implemented in candidate data source");
    }

    async findByName(name: string): Promise<Candidate | null> {
        // This would need to be implemented in the data source
        throw new Error("findByName not implemented in candidate data source");
    }

    async getInterviewProcess(vacancy_id: number): Promise<InterviewProcess | null> {
        // This would need to be implemented in the data source
        throw new Error("getInterviewProcess not implemented in candidate data source");
    }

    async getAllCandidatesForDepartmentHead(vacancy_id: number): Promise<CandidateDetailsResponse> {
        return await this.candidateDataSource.getAllCandidatesForDepartmentHead(vacancy_id);
    }

    async getAllCandidatesForDepartmentUser(vacancy_id: number, userId: number): Promise<CandidateDetailsResponseDPTUser> {
        return await this.candidateDataSource.getAllCandidatesForDepartmentUser(vacancy_id, userId);
    }

    async getCandidateDetails(application_id: number): Promise<ApplicationData | null> {
        return await this.candidateDataSource.getCandidateDetails(application_id);
    }

    async getInterviewProcessesForScheduling(vacancy_id: number, application_id: number): Promise<InterviewProcess[]> {
        // This would need to be implemented in the data source
        throw new Error("getInterviewProcessesForScheduling not implemented in candidate data source");
    }

    async getFullCandidateDetails(application_id: number): Promise<GetFullCandidateDetails> {
        return await this.candidateDataSource.getFullCandidateDetails(application_id);
    }
}
