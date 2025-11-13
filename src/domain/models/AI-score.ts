export interface CVExtractionResponse {
  Knowledge: {
    degree_levels: string[];
    fields: string[];
    domain_knowledge: string[];
    nice_to_have: string[];
  };
  Skills: {
    categories: Array<{
      name: string;
      items: string[];
    }>;
    flat: string[];
  };
  Values: Array<{
    name: string;
    evidence: string | null;
  }>;
  Experience: {
    requirements: Array<{
      years: string;
      area: string | null;
      description: string | null;
    }>;
    responsibilities: string[];
  };
  Certifications: Array<{
    name: string;
    issuer: string;
    required: boolean | null;
    credential_id: string | null;
  }>;
  Additional: {
    department: string;
    designation: string | null;
    reports_to: string | null;
    supervises: string[];
    authority: string[];
    substitute_for: string | null;
    tools_platforms: string[];
    cloud: string[];
    links: string[];
    other: string[];
  };
}

export interface ScoringResponse {
  weights: {
    Knowledge: number;
    Skills: number;
    Values: number;
    Experience: number;
    Certifications: number;
    Additional: number;
  };
  section_scores: {
    Knowledge: {
      section: string;
      score: number;
      matches: string[];
      gaps: string[];
      degree_field_fit: string;
      reason: string;
    };
    Skills: {
      section: string;
      score: number;
      matches: string[];
      gaps: string[];
    };
    Values: {
      section: string;
      score: number;
      matches: string[];
      gaps: string[];
    };
    Experience: {
      section: string;
      score: number;
      matches: string[];
      gaps: string[];
      experience_relevance: string;
      meets_required_years: boolean;
      years_required: string;
      years_evidence: string;
      degree_field_fit: string | null;
      reason: string;
    };
    Certifications: {
      section: string;
      score: number;
      matches: string[];
      gaps: string[];
    };
    Additional: {
      section: string;
      score: number;
      matches: string[];
      gaps: string[];
    };
  };
  overall_score: number;
  recommendations: string[];
}

export interface JobProfileJson {
  Knowledge: {
    degree_levels: string[];
    fields: string[];
    domain_knowledge: string[];
    nice_to_have: string[];
  };
  Skills: {
    categories: Array<{
      name: string;
      items: string[];
    }>;
    flat: string[];
  };
  Values: string[]; // Array of value names/strings
  Experience: {
    requirements: Array<{
      years: string;
      area: string | null;
      description: string | null;
    }>;
    responsibilities: string[];
  };
  Certifications: Array<{
    name: string;
    issuer?: string;
    required?: boolean | null;
    credential_id?: string | null;
  }>;
  Additional: {
    department?: string;
    designation: string | null;
    reports_to: string | null;
    supervises: string[];
    authority: string[];
    substitute_for: string | null;
    tools_platforms: string[];
    cloud: string[];
    links: string[];
    other: string[];
  };
}

export interface AIScoringService {
  extractCVDetails(cvFile: Express.Multer.File): Promise<CVExtractionResponse>;
  scoreCandidate(cvJson: CVExtractionResponse, jdJson: any): Promise<ScoringResponse>;
  prepareJobProfileJson(jobProfileId: number): Promise<any>;
}