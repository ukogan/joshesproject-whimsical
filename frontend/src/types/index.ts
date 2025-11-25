export type ProjectStatus = 'planning' | 'in-progress' | 'blocked' | 'on-hold' | 'completed' | 'cancelled';

export interface User {
  id: number;
  username: string;
  displayName: string;
  email: string;
}

export interface Contact extends User {
  isPrimary: boolean;
}

export interface Department {
  id: number;
  name: string;
}

export interface HistoryEntry {
  id: number;
  fieldName: string;
  oldValue: string | null;
  newValue: string | null;
  changedAt: string;
  changedByName: string;
}

export interface Project {
  id: number;
  name: string;
  department_id: number | null;
  department_name: string | null;
  status: ProjectStatus;
  progress_summary: string | null;
  website_url: string | null;
  slack_channel: string | null;
  stale_threshold_days: number;
  created_at: string;
  updated_at: string;
  created_by: number | null;
  updated_by: number | null;
  created_by_name: string | null;
  updated_by_name: string | null;
  contacts: Contact[] | null;
  is_stale: boolean;
  is_warning: boolean;
  recentHistory?: HistoryEntry[];
}

export interface ProjectFilters {
  department_id?: number;
  contact_id?: number;
  status?: ProjectStatus;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
  stale_only?: boolean;
}

export interface CreateProjectInput {
  name: string;
  department_id?: number | null;
  status?: ProjectStatus;
  progress_summary?: string | null;
  website_url?: string | null;
  slack_channel?: string | null;
  stale_threshold_days?: number;
  contacts?: { userId: number; isPrimary: boolean }[];
}

export interface UpdateProjectInput extends Partial<CreateProjectInput> {}
