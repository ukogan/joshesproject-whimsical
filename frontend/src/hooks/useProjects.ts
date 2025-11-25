import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createProject,
  updateProject,
  deleteProject,
} from '../services/api';
import type { ProjectFilters, CreateProjectInput, UpdateProjectInput, Project, Department, User } from '../types';

// TEMPORARY: Mock data for development - using 'as any' to bypass strict typing
const MOCK_PROJECTS = [
  { id: 1, name: 'Invoice Processing Automation', status: 'in-progress', department_id: 1, department_name: 'Finance', progress_summary: 'Building OCR integration', updated_at: '2024-01-15T10:00:00Z', created_at: '2024-01-01T10:00:00Z', is_stale: false, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 1, updated_by: 1, created_by_name: 'Admin', updated_by_name: 'Admin', contacts: [{ id: 1, username: 'admin', displayName: 'Admin User', email: 'admin@example.com', isPrimary: true }] },
  { id: 2, name: 'Employee Onboarding Flow', status: 'planning', department_id: 2, department_name: 'HR', progress_summary: 'Gathering requirements', updated_at: '2024-01-10T10:00:00Z', created_at: '2024-01-05T10:00:00Z', is_stale: true, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 2, updated_by: 2, created_by_name: 'Josh', updated_by_name: 'Josh', contacts: [{ id: 2, username: 'josh', displayName: 'Josh', email: 'josh@example.com', isPrimary: true }] },
  { id: 3, name: 'Customer Support Ticket Routing', status: 'completed', department_id: 3, department_name: 'Support', progress_summary: 'Deployed to production', updated_at: '2024-01-20T10:00:00Z', created_at: '2024-01-02T10:00:00Z', is_stale: false, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 1, updated_by: 1, created_by_name: 'Admin', updated_by_name: 'Admin', contacts: [{ id: 1, username: 'admin', displayName: 'Admin User', email: 'admin@example.com', isPrimary: true }] },
  { id: 4, name: 'Sales Pipeline Updates', status: 'blocked', department_id: 4, department_name: 'Sales', progress_summary: 'Waiting for CRM API access', updated_at: '2024-01-12T10:00:00Z', created_at: '2024-01-03T10:00:00Z', is_stale: false, is_warning: true, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 2, updated_by: 2, created_by_name: 'Josh', updated_by_name: 'Josh', contacts: [{ id: 2, username: 'josh', displayName: 'Josh', email: 'josh@example.com', isPrimary: true }] },
  { id: 5, name: 'Marketing Campaign Scheduler', status: 'on-hold', department_id: 5, department_name: 'Marketing', progress_summary: 'Budget review pending', updated_at: '2024-01-08T10:00:00Z', created_at: '2024-01-04T10:00:00Z', is_stale: true, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 1, updated_by: 1, created_by_name: 'Admin', updated_by_name: 'Admin', contacts: [{ id: 1, username: 'admin', displayName: 'Admin User', email: 'admin@example.com', isPrimary: true }] },
  { id: 6, name: 'IT Asset Tracking', status: 'in-progress', department_id: 6, department_name: 'IT', progress_summary: 'Building barcode scanning', updated_at: '2024-01-18T10:00:00Z', created_at: '2024-01-06T10:00:00Z', is_stale: false, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 2, updated_by: 2, created_by_name: 'Josh', updated_by_name: 'Josh', contacts: [{ id: 2, username: 'josh', displayName: 'Josh', email: 'josh@example.com', isPrimary: true }] },
  { id: 7, name: 'Vendor Payment Automation', status: 'planning', department_id: 1, department_name: 'Finance', progress_summary: 'Initial scoping', updated_at: '2024-01-14T10:00:00Z', created_at: '2024-01-07T10:00:00Z', is_stale: false, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 1, updated_by: 1, created_by_name: 'Admin', updated_by_name: 'Admin', contacts: [{ id: 1, username: 'admin', displayName: 'Admin User', email: 'admin@example.com', isPrimary: true }] },
  { id: 8, name: 'PTO Request Workflow', status: 'completed', department_id: 2, department_name: 'HR', progress_summary: 'Live and working well', updated_at: '2024-01-19T10:00:00Z', created_at: '2024-01-08T10:00:00Z', is_stale: false, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 2, updated_by: 2, created_by_name: 'Josh', updated_by_name: 'Josh', contacts: [{ id: 2, username: 'josh', displayName: 'Josh', email: 'josh@example.com', isPrimary: true }] },
  { id: 9, name: 'Quality Check Automation', status: 'cancelled', department_id: 7, department_name: 'Operations', progress_summary: 'Project cancelled - budget cuts', updated_at: '2024-01-11T10:00:00Z', created_at: '2024-01-09T10:00:00Z', is_stale: false, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 1, updated_by: 1, created_by_name: 'Admin', updated_by_name: 'Admin', contacts: [{ id: 1, username: 'admin', displayName: 'Admin User', email: 'admin@example.com', isPrimary: true }] },
  { id: 10, name: 'Contract Renewal Alerts', status: 'in-progress', department_id: 8, department_name: 'Legal', progress_summary: 'Testing notification system', updated_at: '2024-01-17T10:00:00Z', created_at: '2024-01-10T10:00:00Z', is_stale: false, is_warning: false, website_url: null, slack_channel: null, stale_threshold_days: 14, created_by: 2, updated_by: 2, created_by_name: 'Josh', updated_by_name: 'Josh', contacts: [{ id: 2, username: 'josh', displayName: 'Josh', email: 'josh@example.com', isPrimary: true }] },
] as Project[];

const MOCK_DEPARTMENTS: Department[] = [
  { id: 1, name: 'Finance' },
  { id: 2, name: 'HR' },
  { id: 3, name: 'Support' },
  { id: 4, name: 'Sales' },
  { id: 5, name: 'Marketing' },
  { id: 6, name: 'IT' },
  { id: 7, name: 'Operations' },
  { id: 8, name: 'Legal' },
];

const MOCK_USERS: User[] = [
  { id: 1, username: 'admin', displayName: 'Admin User', email: 'admin@example.com' },
  { id: 2, username: 'josh', displayName: 'Josh', email: 'josh@example.com' },
];

export function useProjects(_filters?: ProjectFilters) {
  return {
    data: MOCK_PROJECTS,
    isLoading: false,
    error: null,
  };
}

export function useProject(id: number | undefined) {
  return {
    data: id ? MOCK_PROJECTS.find(p => p.id === id) : undefined,
    isLoading: false,
    error: null,
  };
}

export function useStaleCount() {
  return {
    data: { count: MOCK_PROJECTS.filter(p => p.is_stale).length },
    isLoading: false,
    error: null,
  };
}

export function useDepartments() {
  return {
    data: MOCK_DEPARTMENTS,
    isLoading: false,
    error: null,
  };
}

export function useUsers() {
  return {
    data: MOCK_USERS,
    isLoading: false,
    error: null,
  };
}

export function useCreateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateProjectInput) => createProject(input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['staleCount'] });
    },
  });
}

export function useUpdateProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UpdateProjectInput }) =>
      updateProject(id, input),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['project', id] });
      queryClient.invalidateQueries({ queryKey: ['staleCount'] });
    },
  });
}

export function useDeleteProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => deleteProject(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] });
      queryClient.invalidateQueries({ queryKey: ['staleCount'] });
    },
  });
}
