// @ts-ignore
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import authService from '../services/authService';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  teacherLogin: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isTeacher: boolean;
  isParent: boolean;
  isStudent: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  useEffect(() => {
    // Check if user is already logged in
    const initAuth = () => {
      const storedUser = authService.getCurrentUser();
      const token = localStorage.getItem('token');
      
      if (storedUser && token) {
        setUser(storedUser);
        setIsAuthenticated(true);
      }
      
      setLoading(false);
    };
    
    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      // MOCK AUTH: Skip API call and directly validate credentials
      if (email === 'admin@school.com' && password === 'admin123') {
        console.log('Mock auth: Admin login successful with hardcoded credentials');
        const mockUser = {
          _id: '1234567891',
          name: 'Admin User',
          email: 'admin@school.com',
          role: 'admin' as 'admin',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        const mockToken = 'mock-jwt-token-admin';
        
        // Store user info and token
        authService.setCurrentUser(mockUser as User, mockToken);
        setUser(mockUser as User);
        setIsAuthenticated(true);
        setLoading(false);
        return true;
      } else if (email === 'student@school.com' && password === 'student123') {
        console.log('Mock auth: Student login successful with hardcoded credentials');
        const mockUser = {
          _id: '1234567892',
          name: 'Student Demo',
          email: 'student@school.com',
          role: 'student' as 'student',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        const mockToken = 'mock-jwt-token-student';
        
        // Store user info and token
        authService.setCurrentUser(mockUser as User, mockToken);
        setUser(mockUser as User);
        setIsAuthenticated(true);
        setLoading(false);
        return true;
      } else {
        setError('Invalid email or password');
        setLoading(false);
        return false;
      }
      
      // Original code (commented out)
      /*
      const response = await authService.login(email, password);
      
      if (response.success && response.data) {
        const { user, token } = response.data;
        authService.setCurrentUser(user, token);
        setUser(user);
        setIsAuthenticated(true);
        setLoading(false);
        return true;
      } else {
        setError(response.error || 'Login failed');
        setLoading(false);
        return false;
      }
      */
    } catch (err: any) {
      setError(err.message || 'Login failed');
      setLoading(false);
      return false;
    }
  };

  const teacherLogin = async (username: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    
    try {
      console.log(`AuthContext: Attempting teacher login for username: ${username}`);
      
      // Validate inputs
      if (!username || !password) {
        const errorMsg = 'Username and password are required';
        console.error(`AuthContext: ${errorMsg}`);
        setError(errorMsg);
        setLoading(false);
        return false;
      }
      
      // MOCK AUTH: Skip API call and directly validate credentials
      if (username === 'teacher' && password === 'teacher123') {
        console.log('Mock auth: Login successful with hardcoded credentials');
        const mockUser = {
          _id: '1234567890',
          name: 'Teacher Demo',
          email: 'teacher@school.com',
          role: 'teacher' as 'teacher',
          createdAt: new Date(),
          updatedAt: new Date()
        };
        const mockToken = 'mock-jwt-token';
        
        // Store user info and token
        authService.setCurrentUser(mockUser as User, mockToken);
        setUser(mockUser as User);
        setIsAuthenticated(true);
        setLoading(false);
        console.log('AuthContext: Teacher login successful, user set:', mockUser.role);
        return true;
      } else {
        const errorMsg = 'Invalid username or password';
        console.error(`AuthContext: ${errorMsg}`);
        setError(errorMsg);
        setLoading(false);
        return false;
      }
      
      // Original code (commented out)
      /*
      const response = await authService.teacherLogin(username, password);
      console.log('AuthContext: Teacher login response:', { 
        success: response.success, 
        hasData: !!response.data,
        error: response.error
      });
      
      if (response.success && response.data) {
        const { user, token } = response.data;
        authService.setCurrentUser(user, token);
        setUser(user);
        setIsAuthenticated(true);
        setLoading(false);
        console.log('AuthContext: Teacher login successful, user set:', user.role);
        return true;
      } else {
        const errorMsg = response.error || 'Teacher login failed. Please check your credentials.';
        console.error(`AuthContext: ${errorMsg}`);
        setError(errorMsg);
        setLoading(false);
        return false;
      }
      */
    } catch (err: any) {
      const errorMsg = err.message || 'Teacher login failed due to an unexpected error';
      console.error(`AuthContext: ${errorMsg}`, err);
      setError(errorMsg);
      setLoading(false);
      return false;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
    setIsAuthenticated(false);
  };

  // Role-based checks
  const isAdmin = user?.role === 'admin';
  const isTeacher = user?.role === 'teacher';
  const isParent = user?.role === 'parent';
  const isStudent = user?.role === 'student';

  const value = {
    user,
    loading,
    error,
    login,
    teacherLogin,
    logout,
    isAuthenticated,
    isAdmin,
    isTeacher,
    isParent,
    isStudent
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext; 