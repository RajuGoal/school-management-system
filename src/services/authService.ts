import api from './api';
import { ApiResponse, User } from '../types';

const AUTH_ENDPOINT = '/auth';

interface LoginResponse {
  token: string;
  user: User;
}

export const authService = {
  login: async (email: string, password: string): Promise<ApiResponse<LoginResponse>> => {
    return await api.post<LoginResponse>(`${AUTH_ENDPOINT}/login`, { email, password });
  },

  teacherLogin: async (username: string, password: string): Promise<ApiResponse<LoginResponse>> => {
    console.log('authService.teacherLogin: Making request with username:', username);
    try {
      const endpoint = `${AUTH_ENDPOINT}/teacher/login`;
      console.log(`authService.teacherLogin: Full endpoint: ${endpoint}`);
      
      const response = await api.post<LoginResponse>(endpoint, { username, password });
      console.log('authService.teacherLogin: Response received:', {
        success: response.success,
        hasData: !!response.data,
        error: response.error
      });
      return response;
    } catch (error) {
      console.error('authService.teacherLogin: Exception caught:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Failed to connect to authentication service' 
      };
    }
  },

  logout: (): void => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  getCurrentUser: (): User | null => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  },

  setCurrentUser: (user: User, token: string): void => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
  },

  isAuthenticated: (): boolean => {
    return !!localStorage.getItem('token');
  },

  getUserRole: (): string | null => {
    const user = authService.getCurrentUser();
    return user ? user.role : null;
  },

  isAdmin: (): boolean => {
    return authService.getUserRole() === 'admin';
  },

  isTeacher: (): boolean => {
    return authService.getUserRole() === 'teacher';
  },

  isParent: (): boolean => {
    return authService.getUserRole() === 'parent';
  },

  isStudent: (): boolean => {
    return authService.getUserRole() === 'student';
  }
};

export default authService; 