export interface UserRoleDistribution {
  role_id: number;
  role_name: string;
  user_count: number;
}

export interface DashboardStats {
  total_users: number;
  total_departments: number;
  total_features: number;
  recruited_candidates_this_month: number;
}

export interface LoginAttempt {
  user_id: number;
  user_name: string;
  role_id: number;
  role_name: string;
  timestamp: Date;
}

export interface RecentActivity {
  logged_id: number;
  user_id: number;
  user_name: string;
  action: string;
  timestamp: Date;
}

export interface TopActiveUser {
  user_id: number;
  user_name: string;
  role_name: string;
  activity_count: number;
}

export interface SystemHealth {
  uptime: number; // in seconds
  server_load: {
    cpu_usage: number; // percentage
    memory_usage: number; // percentage
    total_memory: number; // in MB
    free_memory: number; // in MB
  };
}

export interface AdminDashboardData {
  user_role_distribution: UserRoleDistribution[];
  dashboard_stats: DashboardStats;
  login_attempts: LoginAttempt[];
  recent_activities: RecentActivity[];
  top_active_users: TopActiveUser[];
  system_health: SystemHealth;
}