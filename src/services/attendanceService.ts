import api from './api';
import { ApiResponse, Attendance } from '../types';

const ATTENDANCE_ENDPOINT = '/attendance';

// Mock attendance data
const mockAttendanceData: Attendance[] = [
  {
    _id: '1',
    student: '1',
    class: '1',
    date: '2025-05-01',
    status: 'present',
    createdBy: '1'
  },
  {
    _id: '2',
    student: '2',
    class: '1',
    date: '2025-05-01',
    status: 'present',
    createdBy: '1'
  },
  {
    _id: '3',
    student: '3',
    class: '2',
    date: '2025-05-01',
    status: 'absent',
    createdBy: '1'
  },
  {
    _id: '4',
    student: '1',
    class: '1',
    date: '2025-05-02',
    status: 'present',
    createdBy: '1'
  },
  {
    _id: '5',
    student: '2',
    class: '1',
    date: '2025-05-02',
    status: 'late',
    remarks: 'Arrived 15 minutes late',
    createdBy: '1'
  }
];

export const attendanceService = {
  getAttendanceByClass: async (classId: string, date: string): Promise<ApiResponse<Attendance[]>> => {
    // Filter mock data by class and date
    const attendanceRecords = mockAttendanceData.filter(
      record => record.class === classId && record.date === date
    );
    
    return {
      success: true,
      data: attendanceRecords
    };
  },

  getAttendanceByStudent: async (studentId: string, fromDate?: string, toDate?: string): Promise<ApiResponse<Attendance[]>> => {
    // Filter mock data by student
    let attendanceRecords = mockAttendanceData.filter(
      record => record.student === studentId
    );
    
    // Apply date filters if provided
    if (fromDate && toDate) {
      attendanceRecords = attendanceRecords.filter(record => {
        const recordDate = new Date(record.date as string);
        const from = new Date(fromDate);
        const to = new Date(toDate);
        return recordDate >= from && recordDate <= to;
      });
    }
    
    return {
      success: true,
      data: attendanceRecords
    };
  },

  markAttendance: async (attendanceData: Omit<Attendance, '_id'>): Promise<ApiResponse<Attendance>> => {
    // Mock adding a new attendance record
    const newAttendance = {
      ...attendanceData,
      _id: `${mockAttendanceData.length + 1}`
    };
    
    return {
      success: true,
      data: newAttendance as Attendance
    };
  },

  markBulkAttendance: async (attendanceData: Omit<Attendance, '_id'>[]): Promise<ApiResponse<Attendance[]>> => {
    // Mock adding multiple attendance records
    const newAttendanceRecords = attendanceData.map((record, index) => ({
      ...record,
      _id: `${mockAttendanceData.length + index + 1}`
    }));
    
    return {
      success: true,
      data: newAttendanceRecords as Attendance[]
    };
  },

  updateAttendance: async (id: string, attendanceData: Partial<Attendance>): Promise<ApiResponse<Attendance>> => {
    // Find and update the attendance record
    const foundIndex = mockAttendanceData.findIndex(record => record._id === id);
    
    if (foundIndex >= 0) {
      const updatedRecord = {
        ...mockAttendanceData[foundIndex],
        ...attendanceData
      };
      
      return {
        success: true,
        data: updatedRecord
      };
    } else {
      return {
        success: false,
        error: 'Attendance record not found'
      };
    }
  },

  getAttendanceReport: async (classId: string, month: number, year: number): Promise<ApiResponse<any>> => {
    // Mock attendance report data
    const reportData = {
      classInfo: {
        id: classId,
        name: classId === '1' ? '10A' : '10B',
        totalStudents: classId === '1' ? 25 : 28
      },
      month,
      year,
      summary: {
        totalDays: 22,
        averageAttendance: 92.5,
        perfectAttendance: 15,
        absenteeRate: 7.5
      },
      students: [
        {
          id: '1',
          name: 'John Smith',
          present: 21,
          absent: 0,
          late: 1,
          percentage: 95.5
        },
        {
          id: '2',
          name: 'Sarah Johnson',
          present: 20,
          absent: 1,
          late: 1,
          percentage: 90.9
        }
      ]
    };
    
    return {
      success: true,
      data: reportData
    };
  }
};

export default attendanceService; 