import { NextApiRequest, NextApiResponse } from 'next/types';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'school-management-secret-key';

interface DecodedToken {
  id: string;
  _id: string;
  email: string;
  role: string;
}

export interface AuthResult {
  success: boolean;
  user?: DecodedToken;
  status?: number;
  message?: string;
}

export async function authMiddleware(
  req: NextApiRequest,
  res: NextApiResponse
): Promise<AuthResult> {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader) {
      return {
        success: false,
        status: 401,
        message: 'Access denied. No authorization header provided.'
      };
    }
    
    const token = authHeader.split(' ')[1];
    
    if (!token) {
      return {
        success: false,
        status: 401,
        message: 'Access denied. No token provided.'
      };
    }
    
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as DecodedToken;
      
      if (decoded.id && !decoded._id) {
        decoded._id = decoded.id;
      }
      
      return {
        success: true,
        user: decoded
      };
    } catch (jwtError) {
      return {
        success: false,
        status: 403,
        message: 'Invalid or expired token.'
      };
    }
  } catch (err) {
    return {
      success: false,
      status: 500,
      message: 'Server error during authentication.'
    };
  }
} 