import { NextApiRequest, NextApiResponse } from 'next/types';
import connectDB from '../../../config/db';
import Student from '../../../models/Student';

// Handler function for student API endpoint
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  const { id } = req.query;

  // Connect to database
  await connectDB();

  switch (method) {
    // GET student by ID
    case 'GET':
      try {
        const student = await Student.findById(id);

        if (!student) {
          return res.status(404).json({ success: false, message: 'Student not found' });
        }

        return res.status(200).json({ success: true, data: student });
      } catch (error: unknown) {
        console.error('Error fetching student:', error);
        return res.status(500).json({ 
          success: false, 
          message: 'Server error', 
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }

    // UPDATE student by ID
    case 'PUT':
      try {
        const student = await Student.findByIdAndUpdate(id, req.body, {
          new: true,
          runValidators: true,
        });

        if (!student) {
          return res.status(404).json({ success: false, message: 'Student not found' });
        }

        return res.status(200).json({ success: true, data: student });
      } catch (error: unknown) {
        console.error('Error updating student:', error);
        return res.status(500).json({ 
          success: false, 
          message: 'Server error', 
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }

    // DELETE student by ID
    case 'DELETE':
      try {
        const deletedStudent = await Student.findByIdAndDelete(id);

        if (!deletedStudent) {
          return res.status(404).json({ success: false, message: 'Student not found' });
        }

        return res.status(200).json({ success: true, data: {} });
      } catch (error: unknown) {
        console.error('Error deleting student:', error);
        return res.status(500).json({ 
          success: false, 
          message: 'Server error', 
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }

    // Method not allowed
    default:
      res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
      return res.status(405).json({ success: false, message: `Method ${method} Not Allowed` });
  }
} 