import api from './api';
import { ApiResponse, Class } from '../types';

const CLASS_ENDPOINT = '/classes';

// Mock class data
const mockClasses: Class[] = [
  {
    _id: '1',
    className: '10A',
    section: 'A',
    academicYear: '2023-2024',
    classTeacher: 'Teacher Demo',
    subjects: ['Mathematics', 'Science', 'English', 'History', 'Geography'],
    strength: 25,
    roomNumber: '101',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: '2',
    className: '10B',
    section: 'B',
    academicYear: '2023-2024',
    classTeacher: 'Teacher Demo',
    subjects: ['Mathematics', 'Science', 'English', 'History', 'Geography'],
    strength: 28,
    roomNumber: '102',
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    _id: '3',
    className: '11A',
    section: 'A',
    academicYear: '2023-2024',
    classTeacher: 'Teacher Demo',
    subjects: ['Mathematics', 'Science', 'English', 'History', 'Geography'],
    strength: 22,
    roomNumber: '201',
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

export const classService = {
  getAllClasses: async (): Promise<ApiResponse<Class[]>> => {
    // Return mock data instead of making an API call
    console.log('Returning mock class data');
    return {
      success: true,
      data: mockClasses
    };
  },

  getClassById: async (id: string): Promise<ApiResponse<Class>> => {
    // Find class by ID from mock data
    const classData = mockClasses.find(c => c._id === id);
    
    if (classData) {
      return {
        success: true,
        data: classData
      };
    } else {
      return {
        success: false,
        error: 'Class not found'
      };
    }
  },

  createClass: async (classData: Omit<Class, '_id'>): Promise<ApiResponse<Class>> => {
    // Mock creating a new class
    const newClass = {
      ...classData,
      _id: `${mockClasses.length + 1}`
    };
    
    return {
      success: true,
      data: newClass as Class
    };
  },

  updateClass: async (id: string, classData: Partial<Class>): Promise<ApiResponse<Class>> => {
    // Mock updating a class
    const foundIndex = mockClasses.findIndex(c => c._id === id);
    
    if (foundIndex >= 0) {
      const updatedClass = {
        ...mockClasses[foundIndex],
        ...classData
      };
      
      return {
        success: true,
        data: updatedClass
      };
    } else {
      return {
        success: false,
        error: 'Class not found'
      };
    }
  },

  deleteClass: async (id: string): Promise<ApiResponse<boolean>> => {
    // Mock deleting a class
    return {
      success: true,
      data: true
    };
  }
};

export default classService; 