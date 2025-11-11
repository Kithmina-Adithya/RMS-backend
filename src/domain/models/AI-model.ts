// AI Model Response Interfaces

export interface KnowledgeSection {
    degree_levels: string[];
    fields: string[];
    domain_knowledge: string[];
    nice_to_have: string[];
}

export interface SkillCategory {
    category: string;
    skills: string[];
}

export interface SkillsSection {
    categories: SkillCategory[];
    flat: string[];
}

export interface ValueItem {
    name: string;
    evidence: string | null;
}

export interface ExperienceRequirement {
    type: string;
    details: string;
}

export interface ExperienceSection {
    requirements: ExperienceRequirement[];
    responsibilities: string[];
}

export interface CertificationItem {
    name: string | null;
    issuer: string | null;
    required: boolean | null;
    credential_id: string | null;
}

export interface AdditionalSection {
    department: string | null;
    designation: string | null;
    reports_to: string | null;
    supervises: string[];
    authority: string[];
    substitute_for: string | null;
    tools_platforms: string[];
    cloud: string[];
    links: string[];
    other: string[];
}

export interface JobProfileData {
    Knowledge: KnowledgeSection;
    Skills: SkillsSection;
    Values: ValueItem[];
    Experience: ExperienceSection;
    Certifications: CertificationItem[];
    Additional: AdditionalSection;
}

export interface AIModelResponse {
    success: boolean;
    data: JobProfileData;
    message?: string;
    error?: string;
}