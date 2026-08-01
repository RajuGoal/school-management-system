import { NextApiRequest, NextApiResponse } from 'next/types';
import connectDB from '../../config/db';
import Student from '../../models/Student';

// Custom error interface to handle MongoDB errors
interface MongoDBError extends Error {
  code?: number;
  keyValue?: Record<string, any>;
}

// Handler function for students API endpoint
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;

  // Connect to database
  await connectDB();

  switch (method) {
    // GET all students
    case 'GET':
      try {
        const students = await Student.find({}).sort({ name: 1 });
        return res.status(200).json({ success: true, data: students });
      } catch (error: unknown) {
        console.error('Error fetching students:', error);
        return res.status(500).json({ 
          success: false, 
          message: 'Server error', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }

    // CREATE a new student
    case 'POST':
      try {
        const student = await Student.create(req.body);
        return res.status(201).json({ success: true, data: student });
      } catch (error: unknown) {
        console.error('Error creating student:', error);
        
        // Handle duplicate key errors
        const mongoError = error as MongoDBError;
        if (mongoError.code === 11000 && mongoError.keyValue) {
          const field = Object.keys(mongoError.keyValue)[0];
          return res.status(400).json({ 
            success: false, 
            message: `A student with this ${field} already exists` 
          });
        }
        
        return res.status(500).json({ 
          success: false, 
          message: 'Server error', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }

    // Method not allowed
    default:
      res.setHeader('Allow', ['GET', 'POST']);
      return res.status(405).json({ success: false, message: `Method ${method} Not Allowed` });
  }
} 