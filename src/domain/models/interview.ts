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