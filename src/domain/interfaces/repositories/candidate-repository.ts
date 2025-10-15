import exp from "constants";
import { Candidate, CreateCandidateRequest, GetCandidateAll } from "../../models/candidate";
import { InterviewProcess } from "../../models/interview-process";

export interface CandidateRepository {
    create(candidate: CreateCandidateRequest): Promise<Candidate>;
    findByEmail(email: string): Promise<Candidate | null>;
    findByPhoneNumber(phoneNumber: string): Promise<Candidate | null>;
    findByName(name: string): Promise<Candidate | null>;
    getInterviewProcess(vacancy_id: number): Promise<InterviewProcess | null>;
    getAllCandidates(vacancy_id: number): Promise<GetCandidateAll[]>;
}