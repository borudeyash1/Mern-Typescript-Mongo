import express from 'express';
import mongoose from 'mongoose';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const MONGO_URI = process.env.MONGO_URI || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/preview_db';
mongoose.connect(MONGO_URI).catch((err) => console.error('MongoDB error:', err.message));

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
}, { timestamps: true });

const EmployeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  role: { type: String, required: true },
  department: { type: String, default: 'Engineering' },
  salary: { type: Number, default: 0 },
}, { timestamps: true });

const User = mongoose.model('User', UserSchema);
const Employee = mongoose.model('Employee', EmployeeSchema);

const hashPw = (pw) => crypto.createHash('sha256').update(pw).digest('hex');

app.get('/api/health', (_req, res) => {
  res.json({ success: true, connected: mongoose.connection.readyState === 1 });
});

app.post('/api/auth/register', async (req, res) => {
  const { name = '', email = '', password = '' } = req.body || {};
  if (name.trim().length < 2 || !email.includes('@') || password.length < 6) {
    return res.status(400).json({ success: false, error: 'Valid name (2+ chars), email, and password (6+ chars) required.' });
  }
  try {
    const user = await User.create({ name: name.trim(), email: email.trim().toLowerCase(), passwordHash: hashPw(password) });
    res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, error: 'Email already registered.' });
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email = '', password = '' } = req.body || {};
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || user.passwordHash !== hashPw(password)) {
    return res.status(401).json({ success: false, error: 'Invalid email or password.' });
  }
  res.json({ success: true, user: { id: user._id, name: user.name, email: user.email } });
});

app.get('/api/employees', async (_req, res) => {
  const list = await Employee.find().sort({ createdAt: -1 }).lean();
  res.json({ success: true, data: list });
});

app.post('/api/employees', async (req, res) => {
  const { name = '', role = '', department = 'Engineering', salary = 0 } = req.body || {};
  if (!name.trim() || !role.trim()) return res.status(400).json({ success: false, error: 'Name and Role required.' });
  const emp = await Employee.create({ name: name.trim(), role: role.trim(), department, salary: Number(salary) || 0 });
  res.json({ success: true, data: emp });
});

app.delete('/api/employees/:id', async (req, res) => {
  await Employee.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

app.use(express.static(path.join(__dirname, 'dist')));
app.use((_req, res) => res.sendFile(path.join(__dirname, 'dist', 'index.html')));

const port = Number(process.env.PORT || 3001);
app.listen(port, '0.0.0.0', () => console.log(`Server running on :${port}`));
