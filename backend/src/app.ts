import express from 'express';
import session from 'express-session';
import MongoStore from 'connect-mongo';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { json } from 'express';
import { connectToDatabase } from './lib/db';
import { authRouter } from './routes/auth.routes';
import { ensureAuthenticated } from './middleware/auth';
import { User } from './models/User';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const SESSION_SECRET = process.env.SESSION_SECRET || 'dev_secret_change_me';
const MONGO_URL = process.env.MONGO_URL || process.env.MONGO_URI || 'mongodb://localhost:27017/testTask2';
const PORT = Number(process.env.PORT || 4000);

app.use(cors({
  origin: CLIENT_URL,
  credentials: true
}));
app.use(json());

app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 1000 * 60 * 60 * 24 * 7
    },
    store: MongoStore.create({ mongoUrl: MONGO_URL })
  })
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);

app.get('/api/account', ensureAuthenticated, async (req, res) => {
  const userId = (req.session as any).userId as string;
  const user = await User.findById(userId).select('_id name email');
  res.json(user);
});

connectToDatabase(MONGO_URL)
  .then(() => {
    app.listen(PORT, () => {});
  })
  .catch(() => {
    process.exit(1);
  });


