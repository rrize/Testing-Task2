import mongoose from 'mongoose';

export async function connectToDatabase(mongoUrl: string): Promise<typeof mongoose> {
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(mongoUrl);
  return conn;
}


