import { NextApiRequest, NextApiResponse } from 'next/types';
import connectDB from '../../../config/db';
import Attendance from '../../../models/Attendance';

// Handler function for student attendance API endpoint
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  const { id } = req.query;

  // Connect to database
  await connectDB();

  switch (method) {
    // GET student attendance
    case 'GET':
      try {
        // Get attendance records
        const attendanceRecords = await Attendance.find({ student: id })
          .sort({ date: -1 })
          .limit(10); // Limit to recent 10 records

        // Count present, absent, late
        const present = await Attendance.countDocuments({ student: id, status: 'present' });
        const absent = await Attendance.countDocuments({ student: id, status: 'absent' });
        const late = await Attendance.countDocuments({ student: id, status: 'late' });

        // Calculate percentage
        const total = present + absent + late;
        const percentage = total > 0 ? Math.round((present / total) * 100) : 0;

        // Prepare response
        const attendanceData = {
          records: attendanceRecords,
          present,
          absent,
          late,
          total,
          percentage
        };

        return res.status(200).json({ success: true, data: attendanceData });
      } catch (error: unknown) {
        console.error('Error fetching student attendance:', error);
        return res.status(500).json({ 
          success: false, 
          message: 'Server error', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }

    // Method not allowed
    default:
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({ success: false, message: `Method ${method} Not Allowed` });
  }
} 