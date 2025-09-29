export interface JobProfileData {
  Knowledge?: string[];
  Skills?: string[];
  Values?: string[];
  Experience?: string[];
  Certifications?: string[];
}

export interface AIModelResponse {
  success: boolean;
  data?: JobProfileData;
  message?: string;
  error?: string;
}