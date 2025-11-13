import axios from 'axios';
import FormData from 'form-data';
import { AIScoringService, CVExtractionResponse, ScoringResponse, JobProfileJson } from '../../models/AI-score';
import { JobProfileDataSource } from '../../interfaces/repositories/job-profile-repository';
import { BadRequestError } from '../../../utils/Errors';
import { ErrorCodes } from '../../../config/error.codes';
import { ErrorTypes } from '../../../config/error.types';

export class AIScoringServiceImpl implements AIScoringService {
  private aiServerBaseUrl: string;
  private jobProfileRepository: JobProfileDataSource;

  constructor(
    aiServerBaseUrl: string,
    jobProfileRepository: JobProfileDataSource
  ) {
    this.aiServerBaseUrl = aiServerBaseUrl;
    this.jobProfileRepository = jobProfileRepository;
  }
  
  /**
   * Extract CV details from uploaded PDF file
   */
  async extractCVDetails(cvFile: Express.Multer.File): Promise<CVExtractionResponse> {
    try {
      const formData = new FormData();
      formData.append('file', cvFile.buffer, {
        filename: cvFile.originalname,
        contentType: cvFile.mimetype,
        knownLength: cvFile.size
      });

      const response = await axios.post(
        `${this.aiServerBaseUrl}/api/extract/cv`,
        formData,
        {
          headers: formData.getHeaders(),
          maxBodyLength: Infinity,
          maxContentLength: Infinity,
        }
      );

      if (!response.data) {
        throw new BadRequestError(
          ErrorCodes.E14,
          'Failed to extract CV details from AI server',
          true,
          ErrorTypes.EXTERNAL_SERVICE
        );
      }

      return response.data as CVExtractionResponse;
    } catch (error: any) {
      console.error('Error extracting CV details:', error);
      
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.detail || error.message;
        throw new BadRequestError(
          ErrorCodes.E14,
          `AI Server error: ${errorMessage}`,
          true,
          ErrorTypes.EXTERNAL_SERVICE
        );
      }
      
      throw error;
    }
  }
  
  /**
   * Score candidate against job profile
   */
  async scoreCandidate(
    cvJson: CVExtractionResponse,
    jdJson: JobProfileJson
  ): Promise<ScoringResponse> {
    const maxRetries = 2;
    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const formData = new FormData();
        
        formData.append('cv_json_file', Buffer.from(JSON.stringify(cvJson, null, 2)), {
          filename: 'cv.json',
          contentType: 'application/json',
        });
        
        formData.append('jd_json_file', Buffer.from(JSON.stringify(jdJson, null, 2)), {
          filename: 'jd.json',
          contentType: 'application/json',
        });

        const response = await axios.post(
          `${this.aiServerBaseUrl}/api/score`,
          formData,
          {
            headers: formData.getHeaders(),
            timeout: 120000, // 120 seconds timeout
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
            // Keep connection alive to prevent socket hang up
            httpAgent: new (require('http').Agent)({ 
              keepAlive: true,
              keepAliveMsecs: 30000,
              timeout: 120000
            }),
          }
        );

        if (!response.data) {
          throw new BadRequestError(
            ErrorCodes.E14,
            'Failed to get scoring results from AI server',
            true,
            ErrorTypes.EXTERNAL_SERVICE
          );
        }
        console.log('AI Scoring response data:', response.data);

        return response.data as ScoringResponse;
      } catch (error: any) {
        lastError = error;
        
        // Log attempt info
        console.error(`Error scoring candidate (attempt ${attempt + 1}/${maxRetries + 1}):`, {
          message: error.message,
          code: error.code,
          status: error.response?.status
        });
        
        // If it's a connection error and we have retries left, try again
        if (axios.isAxiosError(error) && 
            (error.code === 'ECONNRESET' || 
             error.code === 'ETIMEDOUT' || 
             error.code === 'ECONNREFUSED') &&
            attempt < maxRetries) {
          console.log(`Retrying in ${(attempt + 1) * 2} seconds...`);
          await new Promise(resolve => setTimeout(resolve, (attempt + 1) * 2000));
          continue;
        }
        
        // If it's the last attempt or a different error, throw it
        if (axios.isAxiosError(error)) {
          const errorMessage = error.response?.data?.detail || error.message;
          const errorCode = error.code;
          
          throw new BadRequestError(
            ErrorCodes.E14,
            `AI Server scoring error: ${errorMessage}${errorCode ? ` (${errorCode})` : ''}. Please ensure the AI server is running and accessible.`,
            true,
            ErrorTypes.EXTERNAL_SERVICE
          );
        }
        
        throw error;
      }
    }

    // This should never be reached, but just in case
    throw lastError;
  }
  
  /**
   * Parse JSON string or return default value
   */
  private parseJson<T>(data: any, defaultValue: T): T {
    if (!data) return defaultValue;
    if (typeof data === 'object') return data;
    
    try {
      return JSON.parse(data);
    } catch {
      return defaultValue;
    }
  }

  /**
   * Parse comma-separated string to array
   */
  private parseCommaSeparatedString(data: string | null | undefined): string[] {
    if (!data || typeof data !== 'string') return [];
    return data
      .split(',')
      .map(item => item.trim())
      .filter(item => item.length > 0);
  }

  /**
   * Prepare job profile data in the required JSON format
   */
  async prepareJobProfileJson(jobProfileId: number): Promise<JobProfileJson> {
    const jobProfile = await this.jobProfileRepository.findById(jobProfileId);
    
    if (!jobProfile) {
      throw new BadRequestError(
        ErrorCodes.E8,
        'Job profile not found',
        true,
        ErrorTypes.DATA
      );
    }

    // First try to parse as JSON, if that fails, treat as plain text
    let knowledge: any = this.parseJson(jobProfile.knowledge, null);
    let skills: any = this.parseJson(jobProfile.skills, null);
    let values: any = this.parseJson(jobProfile.values, null);
    let experience: any = this.parseJson(jobProfile.experience, null);
    let certifications: any = this.parseJson(jobProfile.certifications, null);

    // If knowledge is still string or null, convert from plain text format
    if (typeof knowledge === 'string' || !knowledge) {
      const knowledgeArray = this.parseCommaSeparatedString(jobProfile.knowledge);
      knowledge = {
        degree_levels: [],
        fields: [],
        domain_knowledge: knowledgeArray,
        nice_to_have: [],
      };
    }

    // If skills is still string or null, convert from plain text format
    if (typeof skills === 'string' || !skills) {
      const skillsArray = this.parseCommaSeparatedString(jobProfile.skills);
      skills = {
        categories: skillsArray.length > 0 ? [{
          name: 'General Skills',
          items: skillsArray
        }] : [],
        flat: skillsArray,
      };
    }

    // If values is still string or null, convert from plain text format
    if (typeof values === 'string' || !values || !Array.isArray(values)) {
      values = this.parseCommaSeparatedString(jobProfile.values);
    }

    // If experience is still string or null, convert from plain text format
    if (typeof experience === 'string' || !experience) {
      const experienceArray = this.parseCommaSeparatedString(jobProfile.experience);
      experience = {
        requirements: experienceArray.length > 0 ? [{
          years: 'Not specified',
          area: null,
          description: experienceArray.join(', ')
        }] : [],
        responsibilities: experienceArray,
      };
    }

    // If certifications is still string or null, convert from plain text format
    if (typeof certifications === 'string' || !certifications || !Array.isArray(certifications)) {
      const certificationsArray = this.parseCommaSeparatedString(jobProfile.certifications);
      certifications = certificationsArray.map(cert => ({ name: cert }));
    }

    return {
      Knowledge: {
        degree_levels: knowledge?.degree_levels || [],
        fields: knowledge?.fields || [],
        domain_knowledge: knowledge?.domain_knowledge || [],
        nice_to_have: knowledge?.nice_to_have || [],
      },
      Skills: {
        categories: skills?.categories || [],
        flat: skills?.flat || [],
      },
      Values: Array.isArray(values) ? values : [],
      Experience: {
        requirements: experience?.requirements || [],
        responsibilities: experience?.responsibilities || [],
      },
      Certifications: Array.isArray(certifications) 
        ? certifications.map((cert: any) => 
            typeof cert === 'string' ? { name: cert } : cert
          )
        : [],
      Additional: {
        designation: jobProfile.job_profile_title || null,
        reports_to: null,
        supervises: [],
        authority: [],
        substitute_for: null,
        tools_platforms: skills?.flat || [],
        cloud: [],
        links: [],
        other: [],
      },
    };
  }
}