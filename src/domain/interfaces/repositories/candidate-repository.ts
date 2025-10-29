import exp from "constants";
import { Candidate, CandidateDetailsResponse, CandidateDetailsResponseDPTUser, CreateCandidateRequest, DropCandidateDetails, GetFullCandidateDetails, MoveCandidateDetails, RecruitCandidateDetails } from "../../models/candidate";
import { InterviewProcess } from "../../models/interview-process";
import { ApplicationData } from "../../models/applications";

export interface CandidateRepository {
    create(candidate: CreateCandidateRequest): Promise<Candidate>;
    update(updateData: Partial<RecruitCandidateDetails>): Promise<Candidate>;
    findById(candidateId: number): Promise<Candidate | null>;
    findByEmail(email: string): Promise<Candidate | null>;
    findByPhoneNumber(phoneNumber: string): Promise<Candidate | null>;
    findByName(name: string): Promise<Candidate | null>;
    getInterviewProcess(vacancy_id: number): Promise<InterviewProcess | null>;
    getAllCandidatesForDepartmentHead(vacancy_id: number): Promise<CandidateDetailsResponse>;
    getAllCandidatesForDepartmentUser(vacancy_id: number, userId: number): Promise<CandidateDetailsResponseDPTUser>;
    getCandidateDetails(application_id: number): Promise<ApplicationData | null>;
    getInterviewProcessesForScheduling(vacancy_id: number, application_id: number): Promise<InterviewProcess[]>;
    getFullCandidateDetails(application_id: number): Promise<GetFullCandidateDetails>;
    dropCandidate(dropCandidateData: DropCandidateDetails): Promise<Candidate>;
    moveCandidateToInterviewDone(moveCandidateData: MoveCandidateDetails): Promise<Candidate>;
}