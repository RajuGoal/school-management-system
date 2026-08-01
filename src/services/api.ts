import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { ApiResponse } from '../types';

// Use absolute URL for our mock server
const API_URL = 'http://localhost:5000/api';

console.log('API Service initialized with base URL:', API_URL);

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    console.log('Request interceptor - Token exists:', !!token);
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
      console.log('Setting Authorization header for:', config.url);
    } else {
      console.warn('No token found in localStorage for request to:', config.url);
    }
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add response interceptor for logging
apiClient.interceptors.response.use(
  (response) => {
    console.log(`Response received for ${response.config.url}:`, {
      status: response.status,
      success: response.data.success,
      dataExists: !!response.data.data
    });
    return response;
  },
  (error) => {
    console.error('API Error Response:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.message,
      response: error.response?.data
    });
    return Promise.reject(error);
  }
);

// Generic API handler
export const api = {
  get: async <T>(url: string): Promise<ApiResponse<T>> => {
    try {
      console.log(`Making GET request to: ${url}`);
      const response: AxiosResponse = await apiClient.get(url);
      
      // Process the response directly if it's in the expected format
      if (typeof response.data === 'object' && 'success' in response.data) {
        console.log(`GET ${url} response processed in expected format`);
        return response.data;
      }
      
      // For unexpected formats, wrap the response in our expected format
      console.log(`GET ${url} response wrapped in success format`);
      return { 
        success: true, 
        data: response.data as T 
      };
    } catch (error: any) {
      console.error(`GET request to ${url} failed:`, error.message);
      if (error.response) {
        console.log('Error response data:', error.response.data);
        // If the error response is already in our expected format, return it
        if (typeof error.response.data === 'object' && 'success' in error.response.data) {
          return error.response.data;
        }
        // Otherwise wrap it
        return { 
          success: false, 
          error: error.response.data?.message || error.response.data || error.message 
        };
      }
      return { success: false, error: error.message || 'Network error' };
    }
  },
  
  post: async <T>(url: string, data: any): Promise<ApiResponse<T>> => {
    try {
      const fullUrl = `${API_URL}${url}`;
      console.log(`Making POST request to: ${fullUrl} with data:`, data);
      
      const response: AxiosResponse = await apiClient.post(url, data);
      
      // Process the response directly if it's in the expected format
      if (typeof response.data === 'object' && 'success' in response.data) {
        console.log(`POST ${url} response processed in expected format:`, {
          success: response.data.success,
          statusCode: response.status,
          dataExists: !!response.data.data
        });
        return response.data;
      }
      
      // For unexpected formats, wrap the response in our expected format
      console.log(`POST ${url} response wrapped in success format`);
      return { 
        success: true, 
        data: response.data as T 
      };
    } catch (error: any) {
      console.error(`POST request to ${url} failed:`, error.message);
      console.error('Error details:', {
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
      });
      
      if (error.response) {
        console.log('Error response data:', error.response.data);
        // If the error response is already in our expected format, return it
        if (typeof error.response.data === 'object' && 'success' in error.response.data) {
          return error.response.data;
        }
        // Otherwise wrap it
        return { 
          success: false, 
          error: error.response.data?.message || error.response.data?.error || error.response.data || error.message 
        };
      }
      return { success: false, error: error.message || 'Network error' };
    }
  },
  
  put: async <T>(url: string, data: any): Promise<ApiResponse<T>> => {
    try {
      console.log(`Making PUT request to: ${url}`);
      const response: AxiosResponse = await apiClient.put(url, data);
      
      // Process the response directly if it's in the expected format
      if (typeof response.data === 'object' && 'success' in response.data) {
        console.log(`PUT ${url} response processed in expected format`);
        return response.data;
      }
      
      // For unexpected formats, wrap the response in our expected format
      console.log(`PUT ${url} response wrapped in success format`);
      return { 
        success: true, 
        data: response.data as T 
      };
    } catch (error: any) {
      console.error(`PUT request to ${url} failed:`, error.message);
      if (error.response) {
        console.log('Error response data:', error.response.data);
        // If the error response is already in our expected format, return it
        if (typeof error.response.data === 'object' && 'success' in error.response.data) {
          return error.response.data;
        }
        // Otherwise wrap it
        return { 
          success: false, 
          error: error.response.data?.message || error.response.data || error.message 
        };
      }
      return { success: false, error: error.message || 'Network error' };
    }
  },
  
  delete: async <T>(url: string): Promise<ApiResponse<T>> => {
    try {
      console.log(`Making DELETE request to: ${url}`);
      const response: AxiosResponse = await apiClient.delete(url);
      
      // Process the response directly if it's in the expected format
      if (typeof response.data === 'object' && 'success' in response.data) {
        console.log(`DELETE ${url} response processed in expected format`);
        return response.data;
      }
      
      // For unexpected formats, wrap the response in our expected format
      console.log(`DELETE ${url} response wrapped in success format`);
      return { 
        success: true, 
        data: response.data as T 
      };
    } catch (error: any) {
      console.error(`DELETE request to ${url} failed:`, error.message);
      if (error.response) {
        console.log('Error response data:', error.response.data);
        // If the error response is already in our expected format, return it
        if (typeof error.response.data === 'object' && 'success' in error.response.data) {
          return error.response.data;
        }
        // Otherwise wrap it
        return { 
          success: false, 
          error: error.response.data?.message || error.response.data || error.message 
        };
      }
      return { success: false, error: error.message || 'Network error' };
    }
  },
};

export default api; 