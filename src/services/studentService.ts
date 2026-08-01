import api from './api';
import { ApiResponse, Student } from '../types';

const STUDENT_ENDPOINT = '/students';

// Mock student data
const mockStudents: Student[] = [
  {
    _id: '1',
    fullName: 'John Smith',
    gender: 'Male',
    dateOfBirth: '2005-05-15',
    nationality: 'American',
    bloodGroup: 'O+',
    photo: 'https://randomuser.me/api/portraits/men/1.jpg',
    address: {
      permanent: '123 Main St, Anytown, USA',
      current: '123 Main St, Anytown, USA'
    },
    contactNumber: '555-123-4567',
    email: 'john.smith@school.com',
    parentInfo: {
      father: {
        name: 'Robert Smith',
        occupation: 'Engineer',
        contactNumber: '555-987-6543',
        email: 'robert.smith@example.com'
      },
      mother: {
        name: 'Mary Smith',
        occupation: 'Doctor',
        contactNumber: '555-876-5432',
        email: 'mary.smith@example.com'
      }
    },
    academicInfo: {
      admissionNumber: 'ADM2020001',
      rollNumber: 'R2020001',
      class: '10A',
      section: 'A',
      academicYear: '2023-2024',
      admissionDate: '2020-06-15'
    },
    subjects: ['Mathematics', 'Science', 'English', 'History', 'Geography'],
    curriculum: 'Regular'
  },
  {
    _id: '2',
    fullName: 'Sarah Johnson',
    gender: 'Female',
    dateOfBirth: '2006-03-22',
    nationality: 'American',
    bloodGroup: 'A+',
    photo: 'https://randomuser.me/api/portraits/women/1.jpg',
    address: {
      permanent: '456 Oak St, Anytown, USA'
    },
    contactNumber: '555-234-5678',
    email: 'sarah.johnson@school.com',
    parentInfo: {
      father: {
        name: 'Michael Johnson',
        occupation: 'Accountant',
        contactNumber: '555-876-5432',
        email: 'michael.johnson@example.com'
      },
      mother: {
        name: 'Lisa Johnson',
        occupation: 'Teacher',
        contactNumber: '555-765-4321',
        email: 'lisa.johnson@example.com'
      }
    },
    academicInfo: {
      admissionNumber: 'ADM2020002',
      rollNumber: 'R2020002',
      class: '10A',
      section: 'A',
      academicYear: '2023-2024',
      admissionDate: '2020-06-15'
    },
    subjects: ['Mathematics', 'Science', 'English', 'History', 'Geography'],
    curriculum: 'Regular'
  },
  {
    _id: '3',
    fullName: 'David Chen',
    gender: 'Male',
    dateOfBirth: '2005-12-10',
    nationality: 'Chinese-American',
    bloodGroup: 'B+',
    photo: 'https://randomuser.me/api/portraits/men/2.jpg',
    address: {
      permanent: '789 Maple Ave, Anytown, USA'
    },
    contactNumber: '555-345-6789',
    email: 'david.chen@school.com',
    parentInfo: {
      father: {
        name: 'James Chen',
        occupation: 'Business Owner',
        contactNumber: '555-654-3210',
        email: 'james.chen@example.com'
      },
      mother: {
        name: 'Jennifer Chen',
        occupation: 'Architect',
        contactNumber: '555-543-2109',
        email: 'jennifer.chen@example.com'
      }
    },
    academicInfo: {
      admissionNumber: 'ADM2020003',
      rollNumber: 'R2020003',
      class: '10B',
      section: 'B',
      academicYear: '2023-2024',
      admissionDate: '2020-06-16'
    },
    subjects: ['Mathematics', 'Science', 'English', 'History', 'Geography'],
    curriculum: 'Advanced'
  }
];

export const studentService = {
  getAllStudents: async (): Promise<ApiResponse<Student[]>> => {
    // Return mock data instead of making an API call
    console.log('Returning mock student data');
    return {
      success: true,
      data: mockStudents
    };
  },

  getStudentById: async (id: string): Promise<ApiResponse<Student>> => {
    // Find student by ID from mock data
    const student = mockStudents.find(s => s._id === id);
    
    if (student) {
      return {
        success: true,
        data: student
      };
    } else {
      return {
        success: false,
        error: 'Student not found'
      };
    }
  },

  getStudentsByClass: async (classId: string): Promise<ApiResponse<Student[]>> => {
    // Filter students by class
    const students = mockStudents.filter(s => 
      typeof s.academicInfo.class === 'string' && 
      s.academicInfo.class.includes(classId)
    );
    
    return {
      success: true,
      data: students
    };
  },

  createStudent: async (student: Omit<Student, '_id'>): Promise<ApiResponse<Student>> => {
    // Mock creating a new student
    const newStudent = {
      ...student,
      _id: `${mockStudents.length + 1}`
    };
    
    return {
      success: true,
      data: newStudent as Student
    };
  },

  updateStudent: async (id: string, student: Partial<Student>): Promise<ApiResponse<Student>> => {
    // Mock updating a student
    const foundIndex = mockStudents.findIndex(s => s._id === id);
    
    if (foundIndex >= 0) {
      const updatedStudent = {
        ...mockStudents[foundIndex],
        ...student
      };
      
      return {
        success: true,
        data: updatedStudent
      };
    } else {
      return {
        success: false,
        error: 'Student not found'
      };
    }
  },

  deleteStudent: async (id: string): Promise<ApiResponse<boolean>> => {
    // Mock deleting a student
    return {
      success: true,
      data: true
    };
  },

  uploadDocument: async (id: string, documentType: string, file: File): Promise<ApiResponse<Student>> => {
    // Mock document upload
    const student = mockStudents.find(s => s._id === id);
    
    if (student) {
      return {
        success: true,
        data: student
      };
    } else {
      return {
        success: false,
        error: 'Student not found'
      };
    }
  }
};

export default studentService; 