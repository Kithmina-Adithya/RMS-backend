export interface InterviewCancellationInfo {
  interview_id: number;
  candidate_email: string;
  candidate_name: string;
  interviewer_emails: string[];
  interviewer_names: string[];
  interview_date: Date;
  time_slot: string;
  meeting_URL?: string;
}

export interface Interview_User {
  interview_id: number;
  interview_user_id: number;
  interview_user_email: string;
  interview_user_name: string;
}

export interface interview_details_scheduled {
  interview_id: number;
  candidate_id: number;
  application_id: number;
  vacancy_id?: number;
  interview_status?: string;
  interview_user?: interview_user[] | null;
  interview_date: Date;
  time_slot: string;
  meeting_URL?: string;
  interview_process_details?: interview_process_details[] | null;
  performedByUserId?: number;
}

export interface interview_user {
  interview_user_id: number;
  interview_user_email?: string;
  interview_user_name?: string;
  interview_user_comments?: string; // add the scores
  feedback_status?: string;
}

export interface interview_process_details {  
  interview_process_id: number;
  interview_process_name: string;
  is_process_active: boolean;
}

export interface ToggleStatusData {
  interview_Id: number;
  status: string;
  performedByUserId?: number;
}