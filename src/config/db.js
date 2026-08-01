import mongoose from 'mongoose';

// Define the MongoDB connection URI
// Using MongoDB Atlas connection string format as an example
// You can replace this with your own MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || 
  'mongodb://localhost:27017/school-management-system';

// Cache for the MongoDB connection
let cached = { conn: null, promise: null };

// Function to connect to MongoDB
async function connectDB() {
  // If already connected, return the existing connection
  if (cached.conn) {
    console.log('Using existing MongoDB connection');
    return cached.conn;
  }

  // If connection is in progress, wait for it to complete
  if (cached.promise) {
    console.log('Waiting for existing MongoDB connection attempt');
    return cached.promise;
  }

  // Create a new connection
  try {
    console.log('Attempting to connect to MongoDB at:', MONGODB_URI);
    
    const connectionOptions = {
      bufferCommands: false,
      // Adding additional options that might help with connection reliability
      serverSelectionTimeoutMS: 5000, // Timeout for server selection
      connectTimeoutMS: 10000,        // Timeout for initial connection
    };

    // Start connecting and store the promise
    cached.promise = mongoose.connect(MONGODB_URI, connectionOptions)
      .then((mongoose) => {
        console.log('MongoDB connected successfully');
        return mongoose;
      });

    // Wait for connection to complete
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    // Reset the promise so that next time we try to connect again
    cached.promise = null;
    throw error;
  }
}

export default connectDB; 