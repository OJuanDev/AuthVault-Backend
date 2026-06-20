import { ZodError } from 'zod';

export const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  if (err instanceof ZodError) {
    const message = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
    return res.status(400).json({ message });
  }

  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }

  return res.status(res.statusCode === 200 ? 500 : res.statusCode).json({ 
    message: err.message || 'Erro interno do servidor.' 
  });
};