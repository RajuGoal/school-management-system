import { NextApiRequest, NextApiResponse } from 'next/types';
import connectDB from '../../../config/db';
import Grade from '../../../models/Grade';

// Handler function for student grades API endpoint
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  const { id } = req.query;

  // Connect to database
  await connectDB();

  switch (method) {
    // GET student grades
    case 'GET':
      try {
        const grades = await Grade.find({ student: id })
          .populate('subject', 'name')
          .populate('class', 'name')
          .sort({ date: -1 });

        return res.status(200).json({ success: true, data: grades });
      } catch (error: unknown) {
        console.error('Error fetching student grades:', error);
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