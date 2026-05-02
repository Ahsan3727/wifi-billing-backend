// server.js
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();
console.log('Available env keys:', Object.keys(process.env).filter(k => k.startsWith('MONGO') || k === 'PORT'));

const app = express();
app.use(cors());
app.use(express.json());

// ---- MongoDB Models ----

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true }, // normalized +923XXXXXXXXX
}, { timestamps: true });

const billSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  month: { type: String, required: true }, // e.g. "2026-05"
  status: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Bill = mongoose.model('Bill', billSchema);

// ---- Routes ----

// Add a new user
app.post('/api/users', async (req, res) => {
  try {
    const { name, phone } = req.body;
    // simple phone normalization (you can expand)
    let normalized = phone.replace(/\s/g, '').replace(/^0/, '+92');
    if (!normalized.startsWith('+92')) normalized = '+92' + normalized;
    const user = new User({ name, phone: normalized });
    await user.save();
    res.status(201).json(user);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get all users
app.get('/api/users', async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});

// Assign a bill to a user
app.post('/api/bills', async (req, res) => {
  try {
    const { userId, amount, month } = req.body;
    if (!userId || !amount || !month) {
      return res.status(400).json({ error: 'Missing fields' });
    }
    const bill = new Bill({ userId, amount, month });
    await bill.save();
    res.status(201).json(bill);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get a user's bills (including the user info)
app.get('/api/users/:id/bills', async (req, res) => {
  const bills = await Bill.find({ userId: req.params.id }).populate('userId', 'name phone');
  res.json(bills);
});
const MONGO_URI = process.env.MONGO_URI;
console.log("MONGO_URI is:", MONGO_URI); // see what's loaded
// ---- CUSTOMER APP ROUTES ----

// Login user (name + phone number)
app.post('/api/login', async (req, res) => {
  try {
    const { name, phone } = req.body;
    
    // Normalize phone number
    let normalized = phone.replace(/\s/g, '').replace(/^0/, '+92');
    if (!normalized.startsWith('+92')) normalized = '+92' + normalized;
    
    // Find user by phone number AND name
    const user = await User.findOne({ phone: normalized, name: name });
    
    if (!user) {
      return res.status(401).json({ error: 'User not found. Please check your name and phone number.' });
    }
    
    res.json({ 
      message: 'Login successful',
      user: {
        _id: user._id,
        name: user.name,
        phone: user.phone
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get current bill for a user
app.get('/api/users/:id/current-bill', async (req, res) => {
  try {
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM
    
    // Find unpaid bill for current month
    let bill = await Bill.findOne({ 
      userId: req.params.id, 
      month: currentMonth,
      status: 'unpaid'
    });
    
    if (!bill) {
      return res.json({ message: 'No unpaid bill for this month', bill: null });
    }
    
    res.json({ bill });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all bills for a user (history)
app.get('/api/users/:id/all-bills', async (req, res) => {
  try {
    const bills = await Bill.find({ userId: req.params.id })
      .sort({ createdAt: -1 })
      .limit(12); // Last 12 months
    
    res.json({ bills });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mark bill as paid
app.post('/api/bills/:id/pay', async (req, res) => {
  try {
    const bill = await Bill.findByIdAndUpdate(
      req.params.id,
      { status: 'paid' },
      { new: true }
    );
    
    if (!bill) {
      return res.status(404).json({ error: 'Bill not found' });
    }
    
    res.json({ message: 'Payment successful', bill });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
// ---- Connect and Start ----
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT, () => console.log(`Server running on port ${process.env.PORT}`));
  })
  .catch(err => console.error(err));

  const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));