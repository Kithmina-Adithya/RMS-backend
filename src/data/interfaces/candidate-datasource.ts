import { ApplicationData } from "../../domain/models/applications";
import { Candidate, CandidateDetailsResponse, CandidateDetailsResponseDPTUser, CreateCandidateRequest, DropCandidateDetails, GetCandidateAll, GetFullCandidateDetails, RecruitCandidateDetails } from "../../domain/models/candidate";

export interface CandidateDataSource {
    create(candidate: CreateCandidateRequest): Promise<Candidate>;
    update(updateData: RecruitCandidateDetails): Promise<Candidate>;
    findById(candidateId: number): Promise<Candidate | null>;
    getAllCandidatesForDepartmentHead(vacancy_id: number): Promise<CandidateDetailsResponse>;
    getAllCandidatesForDepartmentUser(vacancy_id: number, userId: number): Promise<CandidateDetailsResponseDPTUser>;
    getCandidateDetails(application_id: number): Promise<ApplicationData | null>;
    getFullCandidateDetails(application_id: number): Promise<GetFullCandidateDetails>;
    dropCandidate(dropCandidateData: DropCandidateDetails): Promise<Candidate>;
}