import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export interface CandidateTokenPayload {
  candidate_id: number;
  email: string;
  role: string;
}

export interface CareerAuthRequest extends Request {
  candidateUser?: CandidateTokenPayload;
}

export const verifyCandidateJWT = (
  req: CareerAuthRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Missing or invalid authorization header",
      });
    }

    const token = authHeader.split(" ")[1];
    const secret = process.env.JWT_SECRET_PUBLIC || "career-secret";

    const decoded = jwt.verify(token, secret) as CandidateTokenPayload;

    if (!decoded || decoded.role !== "candidate") {
      return res.status(403).json({
        success: false,
        message: "Unauthorized access",
      });
    }

    req.candidateUser = decoded; // ✅ use a unique field name
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};
