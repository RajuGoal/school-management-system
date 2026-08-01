export interface User {
  _id?: string;
  name: string;
  email: string;
  password?: string;
  role: 'admin' | 'teacher' | 'parent' | 'student';
  profileImage?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Teacher {
  _id?: string;
  fullName: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: Date | string;
  contactNumber: string;
  email: string;
  address: string;
  nationality: string;
  emergencyContact: string;
  qualification: string;
  specialization: string;
  certifications: string[];
  languages: string[];
  professionalMemberships: string[];
  employeeId: string;
  designation: string;
  department: string;
  joiningDate: Date | string;
  experience?: number;
  salary?: number;
  photo?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Class {
  _id?: string;
  className: string;
  section?: string;
  academicYear: string;
  classTeacher: string | Teacher;
  subjects: string[];
  strength: number;
  roomNumber?: string;
  timetable?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Student {
  _id?: string;
  fullName: string;
  gender: 'Male' | 'Female' | 'Other';
  dateOfBirth: Date | string;
  nationality: string;
  bloodGroup?: string;
  photo?: string;
  address: {
    permanent: string;
    current?: string;
  };
  contactNumber?: string;
  email?: string;
  parentInfo: {
    father: {
      name: string;
      occupation?: string;
      contactNumber: string;
      email?: string;
    };
    mother: {
      name: string;
      occupation?: string;
      contactNumber: string;
      email?: string;
    };
    guardian?: {
      name?: string;
      relation?: string;
      contactNumber?: string;
      email?: string;
    };
  };
  academicInfo: {
    admissionNumber: string;
    rollNumber: string;
    class: string | Class;
    section?: string;
    academicYear: string;
    admissionDate: Date | string;
    previousSchool?: string;
  };
  subjects?: string[];
  curriculum?: string;
  documents?: {
    birthCertificate?: string;
    transferCertificate?: string;
    idProof?: string;
    medicalRecords?: string;
  };
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Attendance {
  _id?: string;
  student: string | Student;
  class: string | Class;
  date: Date | string;
  status: 'present' | 'absent' | 'late' | 'leave';
  period?: number;
  remarks?: string;
  createdBy: string | User;
  createdAt?: Date;
  updatedAt?: Date;
}

export type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}; 