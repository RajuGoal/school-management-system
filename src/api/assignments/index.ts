import { NextApiRequest, NextApiResponse } from 'next/types';
import connectDB from '../../config/db';
import Assignment from '../../models/Assignment';
import { authMiddleware } from '../../middleware/authMiddleware';

// Custom error interface to handle MongoDB errors
interface MongoDBError extends Error {
  code?: number;
  keyValue?: Record<string, any>;
}

// Define submission interface
interface Submission {
  student: string;
  submissionDate: Date;
  status: 'pending' | 'submitted' | 'late' | 'graded';
  attachments?: string[];
  marks?: number;
  feedback?: string;
}

// Handler function for assignments API endpoint
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;

  // Connect to database
  await connectDB();

  // Apply auth middleware
  const authResult = await authMiddleware(req, res);
  if (!authResult.success) {
    return res.status(authResult.status || 401).json({ 
      success: false, 
      message: authResult.message || 'Unauthorized' 
    });
  }

  const userId = authResult.user?._id;
  
  switch (method) {
    // GET all assignments or filtered by class
    case 'GET':
      try {
        const { class: classId } = req.query;
        
        let query: any = { teacher: userId };
        
        if (classId) {
          query.class = classId;
        }
        
        const assignments = await Assignment.find(query)
          .populate('class', 'name grade section')
          .sort({ dueDate: -1 });

        // Calculate submission stats
        const processedAssignments = assignments.map(assignment => {
          const totalStudents = assignment.submissions?.length || 0;
          const submissionsReceived = assignment.submissions?.filter(
            (sub: Submission) => sub.status === 'submitted' || sub.status === 'graded' || sub.status === 'late'
          ).length || 0;
          
          return {
            _id: assignment._id,
            title: assignment.title,
            description: assignment.description,
            classId: assignment.class._id,
            class: `Grade ${assignment.class.grade} ${assignment.class.section}`,
            dueDate: assignment.dueDate,
            status: assignment.status,
            submissionsReceived,
            totalStudents,
            maxMarks: assignment.maxMarks
          };
        });
        
        return res.status(200).json({ success: true, data: processedAssignments });
      } catch (error: unknown) {
        console.error('Error fetching assignments:', error);
        return res.status(500).json({ 
          success: false, 
          message: 'Server error', 
          error: error instanceof Error ? error.message : 'Unknown error' 
        });
      }

    // CREATE a new assignment
    case 'POST':
      try {
        const assignmentData = {
          ...req.body,
          teacher: userId
        };
        
        const assignment = await Assignment.create(assignmentData);
        return res.status(201).json({ success: true, data: assignment });
      } catch (error: unknown) {
        console.error('Error creating assignment:', error);
        
        // Handle duplicate key errors
        const mongoError = error as MongoDBError;
        if (mongoError.code === 11000 && mongoError.keyValue) {
          const field = Object.keys(mongoError.keyValue)[0];
          return res.status(400).json({ 
            success: false, 
            message: `An assignment with this ${field} already exists` 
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