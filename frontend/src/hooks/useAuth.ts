import type { User } from '../types';

// TEMPORARY: Bypass auth for development - always return admin user
const MOCK_ADMIN: User = {
  id: 1,
  username: 'admin',
  displayName: 'Admin User',
  email: 'admin@example.com',
};

export function useAuth() {
  return {
    user: MOCK_ADMIN,
    isLoading: false,
    isAuthenticated: true,
    login: () => {},
    logout: () => {},
    loginError: null,
    isLoggingIn: false,
  };
}
