const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');
const { auth } = require('../middleware/auth');

router.get('/', auth, (req, res) => {
  const issues = db.issues.map(issue => ({
    ...issue,
    book: db.books.find(b => b.id === issue.bookId) || null,
    member: db.members.find(m => m.id === issue.memberId) || null
  }));
  res.json(issues);
});

router.post('/issue', auth, (req, res) => {
  const { bookId, memberId, dueDate } = req.body;
  const book = db.books.find(b => b.id === bookId);
  const member = db.members.find(m => m.id === memberId);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  if (!member) return res.status(404).json({ message: 'Member not found' });
  if (book.available <= 0) return res.status(400).json({ message: 'No copies available right now' });
  book.available -= 1;
  const issue = {
    id: uuidv4(), bookId, memberId,
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: dueDate || new Date(Date.now() + 14 * 86400000).toISOString().split('T')[0],
    returnDate: null, status: 'issued', fine: 0
  };
  db.issues.push(issue);
  res.status(201).json({ ...issue, book, member });
});

router.post('/return/:id', auth, (req, res) => {
  const issue = db.issues.find(i => i.id === req.params.id);
  if (!issue) return res.status(404).json({ message: 'Issue record not found' });
  if (issue.status === 'returned') return res.status(400).json({ message: 'Already returned' });
  const book = db.books.find(b => b.id === issue.bookId);
  if (book) book.available += 1;
  const returnDate = new Date().toISOString().split('T')[0];
  const daysLate = Math.max(0, Math.floor((new Date(returnDate) - new Date(issue.dueDate)) / 86400000));
  issue.status = 'returned';
  issue.returnDate = returnDate;
  issue.fine = daysLate * 2;
  res.json({ ...issue, book, member: db.members.find(m => m.id === issue.memberId), fine: issue.fine, daysLate });
});

router.get('/stats/summary', auth, (req, res) => {
  const totalBooks = db.books.reduce((s, b) => s + b.total, 0);
  const availableBooks = db.books.reduce((s, b) => s + b.available, 0);
  const activeIssues = db.issues.filter(i => i.status === 'issued').length;
  const overdueIssues = db.issues.filter(i => i.status === 'issued' && new Date(i.dueDate) < new Date()).length;
  const totalFines = db.issues.reduce((s, i) => s + (i.fine || 0), 0);
  res.json({
    totalBooks, availableBooks, issuedBooks: totalBooks - availableBooks,
    totalMembers: db.members.length, activeIssues, overdueIssues, totalFines
  });
});

module.exports = router;
