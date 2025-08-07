import express from 'express'
import cors from 'cors'
import authRouter from './routes/authroutes.js'
import path from 'path'
import { fileURLToPath } from 'url'
import {connectDB} from './config/db.js'
import './models/Document.js';
import documentRoutes from './routes/documentRoutes.js';
import multer from 'multer';
import User from './models/User.js';

const app = express();
connectDB();
app.use(cors());
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});
const upload = multer({ storage });

app.post('/api/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const url = `http://localhost:5000/uploads/${req.file.filename}`;
  res.json({ url });
});

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRouter);
app.use('/api/documents', documentRoutes);
app.get('/api/users', async (req, res) => {
  try {
    const { search } = req.query;
    if (!search) return res.json({ users: [] });
    const users = await User.find({ email: { $regex: search, $options: 'i' } }).select('email _id fullName');
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

app.listen(5000, () => {
  console.log('Server is running on port 5000');
});