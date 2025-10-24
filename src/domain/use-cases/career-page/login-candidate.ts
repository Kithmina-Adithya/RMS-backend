import bcrypt from "bcryptjs";
import jwt, { Secret, SignOptions } from "jsonwebtoken";
import { LoginCandidateUseCase } from "../../interfaces/use-cases/career-page/login-candidate";
import { CareerPageRepository } from "../../interfaces/repositories/career-page-repository";
import { Candidate } from "../../models/candidate";

export class LoginCandidate implements LoginCandidateUseCase {
  constructor(
    private readonly repo: CareerPageRepository,
    private readonly jwtSecret: Secret,
    private readonly jwtExpiry: string = "1d"
  ) {}

  async execute(email: string, password: string): Promise<{
    candidate: Candidate;
    token: string;
    expiresIn: string;
  }> {
    const candidate = await this.repo.findCandidateByEmail(email);
    if (!candidate) throw new Error("Invalid credentials");

    const ok = await bcrypt.compare(password, (candidate as any).password);
    if (!ok) throw new Error("Invalid credentials");

    const token = jwt.sign(
      { candidate_id: candidate.candidate_id, email: candidate.email, role: "candidate" },
      this.jwtSecret,
      { expiresIn: this.jwtExpiry } as SignOptions
    );

    const safe: any = { ...candidate };
    delete safe.password;

    return { candidate: safe, token, expiresIn: this.jwtExpiry };
  }
}
