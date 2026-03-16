const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const memberRoutes = require('./routes/members');
const issueRoutes = require('./routes/issues');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/members', memberRoutes);
app.use('/api/issues', issueRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'LibraryMS API running!' }));
app.get('/', (req, res) => res.json({ name: 'LibraryMS API', version: '1.0.0' }));

app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
module.exports = app;
