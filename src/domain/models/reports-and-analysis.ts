export interface GetAnalysisData {
    totalUsers: number;
    totalCandidates: number;
    totalJobProfiles: number;
    activeVacancies: number;
    totalApplications: number;
    totalRecruitments: number;
}

export interface AllUsersReportData {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string;
  jobProfile: string;
  isActive: boolean;
  createdAt: Date;
}

export interface HRUsersReportData {
  id: number;
  name: string;
  email: string;
  accessLevel: string;
  isActive: boolean;
  createdAt: Date;
}

export interface DepartmentHeadsReportData {
  id: number;
  name: string;
  email: string;
  department: string;
  jobProfile: string;
  createdAt: Date;
}

export interface UserActivityReportData {
  userId: number;
  userName: string;
  email: string;
  lastLogin: Date | null;
  totalActions: number;
  recentActions: string[];
}

export interface AllCandidatesReportData {
    candidateId: number;
    name: string;
    email: string;
    phoneNumber: string | null;
    linkedIn: string | null;
    github: string | null;
    portfolio: string | null;
    status: string;
    joinDate: Date | null;
    totalApplications: number;
    applications: CandidateApplicationDetail[];
    createdAt: Date;
}

export interface CandidateApplicationDetail {
    applicationId: number;
    jobProfileTitle: string;
    department: string;
    vacancyId: number | null;
    applicationStatus: string;
    appliedDate: Date;
    interviewStatus?: string;
    interviewCount: number;
    lastInterviewDate?: Date;
}

export interface FeedbackReportData {
    // Candidate Details
    candidateId: number;
    candidateName: string;
    candidateEmail: string;
    candidatePhone: string | null;
    candidateLinkedIn: string | null;
    
    // Application Details
    applicationId: number;
    applicationStatus: string;
    appliedDate: Date;
    
    // Job Profile Details
    jobProfileTitle: string;
    department: string;
    vacancyId: number;
    
    // Interview Details
    interviewId: number;
    interviewProcessName: string;
    interviewDate: Date;
    interviewTimeSlot: string;
    meetingURL: string | null;
    interviewDetails: string | null;
    interviewStatus: string;
    
    // Interview Feedbacks
    interviewers: InterviewerFeedback[];
    
    // Summary
    totalInterviewers: number;
    averageBasicQualifications: number | null;
    averageAdditionalQualifications: number | null;
    averageAdditionalExperience: number | null;
    averageAchievements: number | null;
    averagePerformance: number | null;
    overallAverage: number | null;
}

export interface InterviewerFeedback {
    interviewerUserId: number;
    interviewerName: string;
    interviewerEmail: string;
    interviewerJobProfile: string;
    interviewerDepartment: string;
    feedbackStatus: string;
    feedbackSubmittedDate: Date;
    
    // Feedback Scores
    basicQualificationsFeedback: number | null;
    additionalQualificationsFeedback: number | null;
    additionalExperienceFeedback: number | null;
    achievementsFeedback: number | null;
    performanceFeedback: number | null;
    overallFeedback: string | null;
    
    // Calculated
    averageScore: number | null;
}

export interface AllJobProfilesReportData {
    jobProfileId: number;
    jobProfileTitle: string;
    department: string;
    carderAmount: number | null;
    status: string;
    totalUsers: number;
    totalVacancies: number;
    activeVacancies: number;
    totalApplications: number;
    createdAt: Date;
}

export interface ActiveVacanciesReportData {
    vacancyId: number;
    jobProfileTitle: string;
    department: string;
    startDate: Date;
    endDate: Date;
    count: number;
    jobType: string;
    workLocationType: string;
    totalApplications: number;
    createdAt: Date;
}

export interface ClosedVacanciesReportData {
    vacancyId: number;
    jobProfileTitle: string;
    department: string;
    startDate: Date;
    endDate: Date;
    count: number;
    jobType: string;
    workLocationType: string;
    totalApplications: number;
    closedDate: Date;
}

export interface VacancyWiseApplicationsReportData {
    vacancyId: number;
    jobProfileTitle: string;
    department: string;
    vacancyStatus: string;
    startDate: Date;
    endDate: Date;
    totalApplications: number;
    pendingApplications: number;
    selectedApplications: number;
    interviewProcessingApplications: number;
    interviewDoneApplications: number;
    approvedApplications: number;
    recruitedApplications: number;
    rejectedApplications: number;
    droppedApplications: number;
}

export interface RecruitmentSummaryReportData {
    // Overall Metrics
    totalVacancies: number;
    activeVacancies: number;
    closedVacancies: number;
    totalApplications: number;
    totalCandidates: number;
    totalRecruitments: number;
    averageTimeToHire: number | null; // in days
    
    // Status Breakdown
    pendingApplications: number;
    selectedApplications: number;
    interviewProcessingApplications: number;
    interviewDoneApplications: number;
    approvedApplications: number;
    recruitedApplications: number;
    rejectedApplications: number;
    
    // Department-wise Breakdown
    departmentStats: DepartmentRecruitmentStats[];
    
    // Job Profile-wise Breakdown
    jobProfileStats: JobProfileRecruitmentStats[];
}

export interface DepartmentRecruitmentStats {
    departmentId: number;
    departmentName: string;
    totalVacancies: number;
    totalApplications: number;
    totalRecruitments: number;
}

export interface JobProfileRecruitmentStats {
    jobProfileId: number;
    jobProfileTitle: string;
    department: string;
    totalVacancies: number;
    totalApplications: number;
    totalRecruitments: number;
}