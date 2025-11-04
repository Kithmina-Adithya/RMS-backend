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