import mongoose from 'mongoose';
import { config } from './index.js';

export const connectDB = async () => {
  if (config.NODE_ENV === 'test') return;
  try {
    await mongoose.connect(config.MONGO_URI);
    console.log('🍃 MongoDB conectado com sucesso.');
  } catch (error) {
    console.error('❌ Erro ao conectar ao MongoDB:', error.message);
    process.exit(1);
  }
};