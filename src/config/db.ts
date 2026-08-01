import mongoose from 'mongoose';

// Define the MongoDB connection URI
// Using MongoDB Atlas connection string format as an example
// You can replace this with your own MongoDB connection string
const MONGODB_URI = process.env.MONGODB_URI || 
  'mongodb://localhost:27017/school-management-system';

// Type definition for cached connection
interface ConnectionCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

// Define global namespace with mongoose property
declare global {
  // eslint-disable-next-line no-var
  var mongooseConnection: ConnectionCache;
}

// Initialize the global mongoose connection cache
if (!global.mongooseConnection) {
  global.mongooseConnection = {
    conn: null,
    promise: null
  };
}

// Function to connect to MongoDB
async function connectDB(): Promise<typeof mongoose> {
  // If already connected, return the existing connection
  if (global.mongooseConnection.conn) {
    console.log('Using existing MongoDB connection');
    return global.mongooseConnection.conn;
  }

  // If connection is in progress, wait for it to complete
  if (global.mongooseConnection.promise) {
    console.log('Waiting for existing MongoDB connection attempt');
    return global.mongooseConnection.promise;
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
    global.mongooseConnection.promise = mongoose.connect(MONGODB_URI, connectionOptions)
      .then((mongoose) => {
        console.log('MongoDB connected successfully');
        return mongoose;
      });

    // Wait for connection to complete
    global.mongooseConnection.conn = await global.mongooseConnection.promise;
    return global.mongooseConnection.conn;
  } catch (error) {
    console.error('MongoDB connection error:', error);
    // Reset the promise so that next time we try to connect again
    global.mongooseConnection.promise = null;
    throw error;
  }
}

export default connectDB; 