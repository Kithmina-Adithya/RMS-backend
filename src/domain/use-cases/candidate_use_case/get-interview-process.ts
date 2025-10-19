import { InterviewProcess } from "../../models/interview-process";
import { CandidateRepository } from "../../interfaces/repositories/candidate-repository";
import { GetInterviewProcessUseCase, GetInterviewProcessesForSchedulingUseCase } from "../../interfaces/use-cases/candidate/get-interview-process-use-case";

export class GetInterviewProcess implements GetInterviewProcessUseCase {
    candidateRepository: CandidateRepository;

    constructor(candidateRepository: CandidateRepository) {
        this.candidateRepository = candidateRepository;
    }

    async execute(vacancy_id: number): Promise<InterviewProcess> {
        // Fetch the interview process details for the given vacancy ID
        const interviewProcess = await this.candidateRepository.getInterviewProcess(vacancy_id);
        if (!interviewProcess) {
            throw new Error("Interview process not found");
        }
        return interviewProcess;
    }
}

export class GetInterviewProcessesForScheduling implements GetInterviewProcessesForSchedulingUseCase {
    candidateRepository: CandidateRepository;

    constructor(candidateRepository: CandidateRepository) {
        this.candidateRepository = candidateRepository;
    }

    async execute(vacancy_id: number, application_id: number): Promise<InterviewProcess[]> {
        // Fetch the interview process details for the given vacancy ID and application ID
        const interviewProcesses = await this.candidateRepository.getInterviewProcessesForScheduling(vacancy_id, application_id);
        if (!interviewProcesses || interviewProcesses.length === 0) {
            throw new Error("No interview processes found for scheduling");
        }
        return interviewProcesses;
    }
}