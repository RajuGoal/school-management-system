import api from './api';
import { ApiResponse, Teacher } from '../types';

const TEACHER_ENDPOINT = '/teachers';

// Mock teacher data
const mockTeachers: Teacher[] = [
  {
    _id: '1',
    fullName: 'Teacher Demo',
    gender: 'Male',
    dateOfBirth: '1985-01-15',
    contactNumber: '555-123-4567',
    email: 'teacher@school.com',
    address: '123 School St',
    nationality: 'American',
    emergencyContact: '555-987-6543',
    qualification: 'M.Ed.',
    specialization: 'Mathematics',
    certifications: ['Teaching License', 'Math Specialist'],
    languages: ['English', 'Spanish'],
    professionalMemberships: ['National Education Association'],
    employeeId: 'T12345',
    designation: 'Senior Teacher',
    department: 'Mathematics',
    joiningDate: '2022-06-01',
    experience: 5,
    salary: 50000
  },
  {
    _id: '2',
    fullName: 'Jane Smith',
    gender: 'Female',
    dateOfBirth: '1988-04-22',
    contactNumber: '555-234-5678',
    email: 'jane.smith@school.com',
    address: '456 Academy Ave',
    nationality: 'American',
    emergencyContact: '555-876-5432',
    qualification: 'Ph.D.',
    specialization: 'Science',
    certifications: ['Teaching License', 'Science Specialist'],
    languages: ['English', 'French'],
    professionalMemberships: ['American Association of Physics Teachers'],
    employeeId: 'T12346',
    designation: 'Lead Teacher',
    department: 'Science',
    joiningDate: '2020-08-15',
    experience: 8,
    salary: 55000
  },
  {
    _id: '3',
    fullName: 'Robert Johnson',
    gender: 'Male',
    dateOfBirth: '1979-10-08',
    contactNumber: '555-345-6789',
    email: 'robert.johnson@school.com',
    address: '789 Learning Ln',
    nationality: 'British',
    emergencyContact: '555-765-4321',
    qualification: 'B.Ed.',
    specialization: 'English',
    certifications: ['Teaching License', 'English Literature Specialist'],
    languages: ['English', 'German'],
    professionalMemberships: ['National Council of Teachers of English'],
    employeeId: 'T12347',
    designation: 'Teacher',
    department: 'English',
    joiningDate: '2021-09-01',
    experience: 12,
    salary: 52000
  }
];

export const teacherService = {
  getAllTeachers: async (): Promise<ApiResponse<Teacher[]>> => {
    try {
      console.log('Returning mock teacher data');
      return {
        success: true,
        data: mockTeachers
      };
    } catch (error) {
      console.error('Error fetching teachers:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error fetching teachers' 
      };
    }
  },

  getTeacherById: async (id: string): Promise<ApiResponse<Teacher>> => {
    try {
      console.log(`Finding mock teacher with ID: ${id}`);
      const teacher = mockTeachers.find(t => t._id === id);
      
      if (teacher) {
        return {
          success: true,
          data: teacher
        };
      } else {
        return {
          success: false,
          error: 'Teacher not found'
        };
      }
    } catch (error) {
      console.error(`Error fetching teacher with ID ${id}:`, error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : `Unknown error fetching teacher with ID ${id}` 
      };
    }
  },

  createTeacher: async (teacher: Omit<Teacher, '_id'>): Promise<ApiResponse<Teacher>> => {
    console.log('Creating mock teacher with data:', teacher);
    
    try {
      // Create a new teacher with mock ID
      const newTeacher = {
        ...teacher,
        _id: `${mockTeachers.length + 1}`
      };
      
      return {
        success: true,
        data: newTeacher as Teacher
      };
    } catch (error) {
      console.error('Error in teacherService.createTeacher:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error creating teacher' 
      };
    }
  },

  updateTeacher: async (id: string, teacher: Partial<Teacher>): Promise<ApiResponse<Teacher>> => {
    try {
      console.log(`Updating mock teacher with ID ${id} with data:`, teacher);
      
      const foundIndex = mockTeachers.findIndex(t => t._id === id);
      
      if (foundIndex >= 0) {
        const updatedTeacher = {
          ...mockTeachers[foundIndex],
          ...teacher
        };
        
        return {
          success: true,
          data: updatedTeacher
        };
      } else {
        return {
          success: false,
          error: 'Teacher not found'
        };
      }
    } catch (error) {
      console.error(`Error updating teacher with ID ${id}:`, error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : `Unknown error updating teacher with ID ${id}` 
      };
    }
  },

  deleteTeacher: async (id: string): Promise<ApiResponse<boolean>> => {
    try {
      console.log(`Deleting mock teacher with ID: ${id}`);
      return {
        success: true,
        data: true
      };
    } catch (error) {
      console.error(`Error deleting teacher with ID ${id}:`, error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : `Unknown error deleting teacher with ID ${id}` 
      };
    }
  }
};

export default teacherService; 