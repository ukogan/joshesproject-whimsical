import axios from 'axios';
import type {
  User,
  Department,
  Project,
  ProjectFilters,
  CreateProjectInput,
  UpdateProjectInput,
  HistoryEntry,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Auth
export async function login(username: string, password: string): Promise<User> {
  const { data } = await api.post('/auth/login', { username, password });
  return data;
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout');
}

export async function getCurrentUser(): Promise<User> {
  const { data } = await api.get('/auth/me');
  return data;
}

// Users
export async function getUsers(): Promise<User[]> {
  const { data } = await api.get('/users');
  return data;
}

// Departments
export async function getDepartments(): Promise<Department[]> {
  const { data } = await api.get('/departments');
  return data;
}

export async function createDepartment(name: string): Promise<Department> {
  const { data } = await api.post('/departments', { name });
  return data;
}

// Projects
export async function getProjects(filters?: ProjectFilters): Promise<Project[]> {
  const params = new URLSearchParams();
  if (filters) {
    if (filters.department_id) params.set('department_id', String(filters.department_id));
    if (filters.contact_id) params.set('contact_id', String(filters.contact_id));
    if (filters.status) params.set('status', filters.status);
    if (filters.sort_by) params.set('sort_by', filters.sort_by);
    if (filters.sort_order) params.set('sort_order', filters.sort_order);
    if (filters.stale_only) params.set('stale_only', 'true');
  }
  const { data } = await api.get(`/projects?${params}`);
  return data;
}

export async function getProject(id: number): Promise<Project> {
  const { data } = await api.get(`/projects/${id}`);
  return data;
}

export async function getProjectHistory(id: number): Promise<HistoryEntry[]> {
  const { data } = await api.get(`/projects/${id}/history`);
  return data;
}

export async function getStaleCount(): Promise<{ count: number }> {
  const { data } = await api.get('/projects/stale');
  return data;
}

export async function createProject(input: CreateProjectInput): Promise<Project> {
  const { data } = await api.post('/projects', input);
  return data;
}

export async function updateProject(id: number, input: UpdateProjectInput): Promise<Project> {
  const { data } = await api.put(`/projects/${id}`, input);
  return data;
}

export async function deleteProject(id: number): Promise<void> {
  await api.delete(`/projects/${id}`);
}

export function getExportCsvUrl(): string {
  return '/api/projects/export/csv';
}

export default api;
