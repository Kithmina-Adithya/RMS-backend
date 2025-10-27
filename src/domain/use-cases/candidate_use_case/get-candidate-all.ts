import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { InterviewRepository } from "../../interfaces/repositories/interview-repository";
import { SelectorRepository } from "../../interfaces/repositories/selector-repository";
import { UserRepository } from "../../interfaces/repositories/user-repository";
import { GetCandidateAllUseCase } from "../../interfaces/use-cases/candidate/get-all-candidate-use-case";
import { CandidateDetailsResponse, CandidateDetailsResponseDPTUser, GetCandidateAll } from "../../models/candidate";

export class GetCandidateAllImpl implements GetCandidateAllUseCase {
    candidateRepository: CandidateRepository;
    userRepository: UserRepository;
    selectorRepository: SelectorRepository;
    interviewRepository: InterviewRepository;

    constructor(candidateRepository: CandidateRepository, userRepository: UserRepository, selectorRepository: SelectorRepository, interviewRepository: InterviewRepository) {
        this.candidateRepository = candidateRepository;
        this.userRepository = userRepository;
        this.selectorRepository = selectorRepository;
        this.interviewRepository = interviewRepository;
    }

    async execute(vacancy_id: number, userId: number): Promise<CandidateDetailsResponse | CandidateDetailsResponseDPTUser> {
        // basic validation
        if (!vacancy_id || !userId) {
            throw new BadRequestError(
                ErrorCodes.E13,
                "Vacancy ID and User ID are required",
                true,
                ErrorTypes.DATA
            );
        }
        
        // Check the user Id exists
        const userExists = await this.userRepository.findById(userId);
        if (!userExists) {
            throw new BadRequestError(
                ErrorCodes.E8,
                "User does not exist",
                true,
                ErrorTypes.DATA
            );
        }
        let candidates2: CandidateDetailsResponse;
        let candidates: CandidateDetailsResponseDPTUser;
        // if the role name is HR
        if (userExists.role_id == process.env.HR_USER_ID) {
            console.log("HR User");
            candidates2 = await this.candidateRepository.getAllCandidatesForDepartmentHead(vacancy_id);
            return candidates2;
        } else if (userExists.role_id == process.env.DEPARTMENT_HEAD_ID) {
            // If the role is Department Head, implement specific logic 
            // TODO: fetch only the applications related to the department head
            candidates2 = await this.candidateRepository.getAllCandidatesForDepartmentHead(vacancy_id);
            return candidates2;
        } else if (userExists.role_id == process.env.DEPARTMENT_USER_ID) {
            // If the role is Department User, implement specific logic
            // Fetch if the user is assigned to selection and interviews
            // TODO: Check if the user is assigned to selection and interviews
            candidates = await this.candidateRepository.getAllCandidatesForDepartmentUser(vacancy_id, userId);
            return candidates;
        } else if(userExists.role_id == process.env.ADMIN_USER_ID){
            // If the role is Admin, fetch all candidates
            candidates2 = await this.candidateRepository.getAllCandidatesForDepartmentHead(vacancy_id);
            return candidates2;
        }

        return candidates2!;
    }
}