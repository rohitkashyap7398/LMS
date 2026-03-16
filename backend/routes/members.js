const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');
const { auth } = require('../middleware/auth');

router.get('/', auth, (req, res) => {
  let members = [...db.members];
  if (req.query.search) {
    const s = req.query.search.toLowerCase();
    members = members.filter(m => m.name.toLowerCase().includes(s) || m.email.toLowerCase().includes(s) || (m.phone||'').includes(s));
  }
  res.json(members);
});

router.get('/:id', auth, (req, res) => {
  const member = db.members.find(m => m.id === req.params.id);
  if (!member) return res.status(404).json({ message: 'Member not found' });
  res.json(member);
});

router.post('/', auth, (req, res) => {
  const { name, email, phone, membershipType } = req.body;
  if (!name || !email) return res.status(400).json({ message: 'Name and email required' });
  if (db.members.find(m => m.email === email)) return res.status(400).json({ message: 'Email already exists' });
  const member = { id: uuidv4(), name, email, phone: phone || '', membershipType: membershipType || 'Standard', joinDate: new Date().toISOString().split('T')[0], status: 'active' };
  db.members.push(member);
  res.status(201).json(member);
});

router.put('/:id', auth, (req, res) => {
  const i = db.members.findIndex(m => m.id === req.params.id);
  if (i === -1) return res.status(404).json({ message: 'Member not found' });
  db.members[i] = { ...db.members[i], ...req.body };
  res.json(db.members[i]);
});

router.delete('/:id', auth, (req, res) => {
  const i = db.members.findIndex(m => m.id === req.params.id);
  if (i === -1) return res.status(404).json({ message: 'Member not found' });
  db.members.splice(i, 1);
  res.json({ message: 'Member deleted successfully' });
});

module.exports = router;
