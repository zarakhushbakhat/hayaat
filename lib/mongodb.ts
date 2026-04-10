import mongoose from 'mongoose'

mongoose.connection.on("connected", () => {
  console.log("MongoDB connection established ✅");
});

mongoose.connection.on("error", (err) => {
  console.error("MongoDB connection error ❌", err);
});

const MONGODB_URI = process.env.MONGODB_URI as string;

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

// Declare a global variable to store the cached connection
declare global {
  var mongooseConnection: {
    conn: typeof mongoose | null
    promise: Promise<typeof mongoose> | null
  }
}

// Initialize the global variable if it doesn't exist
if (!global.mongooseConnection) {
  global.mongooseConnection = { conn: null, promise: null }
}

async function connectDB(): Promise<typeof mongoose> {
  // If we already have a connection cached, return it
  if (global.mongooseConnection.conn) {
    console.log('[v0] Using existing MongoDB connection')
    return global.mongooseConnection.conn
  }

  // If we have a promise for a connection in progress, wait for it
  if (global.mongooseConnection.promise) {
    console.log('[v0] Waiting for MongoDB connection...')
    const mongoose = await global.mongooseConnection.promise
    global.mongooseConnection.conn = mongoose
    return mongoose
  }

  // Create a new connection and cache the promise
  console.log('[v0] Creating new MongoDB connection...')
  global.mongooseConnection.promise = mongoose.connect(MONGODB_URI as string, {
    bufferCommands: false,
  })

  try {
    const mongoose_instance = await global.mongooseConnection.promise
    global.mongooseConnection.conn = mongoose_instance
    console.log('[v0] MongoDB connected successfully!')
    return mongoose_instance
  } catch (error) {
    global.mongooseConnection.promise = null
    throw error
  }
}

export default connectDB