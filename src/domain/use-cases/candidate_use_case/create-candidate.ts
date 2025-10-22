import { ca } from "zod/v4/locales/index.cjs";
import { ErrorCodes } from "../../../config/error.codes";
import { ErrorTypes } from "../../../config/error.types";
import { BadRequestError } from "../../../utils/Errors";
import { ACTIVITY_LOG_ACTIONS } from "../../constants/activity-log-actions";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { CreateCandidateUseCase } from "../../interfaces/use-cases/candidate/create-candidate-use-case";
import { Candidate, CreateCandidateRequest } from "../../models/candidate";
import { ActivityLogService } from "../../services/Activity_Logs/activity-log-service";

export class CreateCandidate implements CreateCandidateUseCase  { 
    candidateRepository: CandidateRepository;
    activityLogService: ActivityLogService;

    constructor(candidateRepository: CandidateRepository, activityLogService: ActivityLogService) {
        this.candidateRepository = candidateRepository;
        this.activityLogService = activityLogService;
    }

    async execute(candidate: CreateCandidateRequest): Promise<Candidate> {

        // Check the candidate data validity
        if (!candidate.name || !candidate.email || !candidate.phone_number) {
            throw new BadRequestError(
                ErrorCodes.E13,
                'Name, email, and phone number are required fields',
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the candidate already exists by email
        const existingCandidateEmail = await this.candidateRepository.findByEmail(candidate.email);
        if (existingCandidateEmail) {
            throw new BadRequestError(
                ErrorCodes.E14,
                'A candidate with this email already exists',
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the candidate already exists by phone number
        const existingCandidatePhone = await this.candidateRepository.findByPhoneNumber(candidate.phone_number);
        if (existingCandidatePhone) {
            throw new BadRequestError(
                ErrorCodes.E15,
                'A candidate with this phone number already exists',
                true,
                ErrorTypes.DATA
            );
        }

        // Check if the candidate already exists by name
        // const existingCandidateName = await this.candidateRepository.findByName(candidate.name);
        // if (existingCandidateName) {    
        //     throw new BadRequestError(
        //         ErrorCodes.E16,
        //         'A candidate with this name already exists',
        //         true,   
        //         ErrorTypes.DATA
        //     );
        // }

        const createdCandidate = await this.candidateRepository.create(candidate);

        // Check the activity logs
        if(candidate.performedByUserId) {
            if(!createdCandidate){
                // log failure
                this.activityLogService.logCandidateAction(
                    candidate.performedByUserId, 
                    NaN,
                    ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATION_FAILED,
                    `Failed to create candidate with email ${candidate.email}`
                )
            } else{
                // log success
                this.activityLogService.logCandidateAction(
                    candidate.performedByUserId, 
                    createdCandidate.candidate_id,
                    ACTIVITY_LOG_ACTIONS.CANDIDATE_CREATED,
                    `Created candidate with email ${candidate.email}`
                )
            }
        }
        return createdCandidate;
    }
}