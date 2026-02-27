import express from 'express';
import session from 'express-session';
import authRoutes from './src/lib/auth';
import entryRoutes from './src/lib/entries';
import { createServer as createViteServer } from 'vite';

declare module 'express-session' {
  interface SessionData {
    userId?: number;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.use(session({
    secret: 'your-secret-key',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: process.env.NODE_ENV === 'production' }
  }));

  app.use(authRoutes);
  app.use(entryRoutes);


  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // In production, you'll need to serve static files.
    // This part will be handled by the deployment environment.
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
