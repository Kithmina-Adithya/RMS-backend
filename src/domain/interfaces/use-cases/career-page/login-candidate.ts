import { Candidate } from "../../../models/candidate";

export interface LoginCandidateUseCase {
  execute(email: string, password: string): Promise<{
    candidate: Candidate;
    token: string;
    expiresIn: string;
  }>;
}
