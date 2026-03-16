const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../models/db');
const { auth } = require('../middleware/auth');

router.get('/', auth, (req, res) => {
  let books = [...db.books];
  if (req.query.search) {
    const s = req.query.search.toLowerCase();
    books = books.filter(b => b.title.toLowerCase().includes(s) || b.author.toLowerCase().includes(s) || b.isbn.includes(s));
  }
  if (req.query.genre) books = books.filter(b => b.genre === req.query.genre);
  res.json(books);
});

router.get('/:id', auth, (req, res) => {
  const book = db.books.find(b => b.id === req.params.id);
  if (!book) return res.status(404).json({ message: 'Book not found' });
  res.json(book);
});

router.post('/', auth, (req, res) => {
  const { title, author, isbn, genre, total, year } = req.body;
  if (!title || !author || !isbn) return res.status(400).json({ message: 'Title, author and ISBN required' });
  if (db.books.find(b => b.isbn === isbn)) return res.status(400).json({ message: 'ISBN already exists' });
  const book = { id: uuidv4(), title, author, isbn, genre: genre || 'General', total: Number(total) || 1, available: Number(total) || 1, year: Number(year) || new Date().getFullYear() };
  db.books.push(book);
  res.status(201).json(book);
});

router.put('/:id', auth, (req, res) => {
  const i = db.books.findIndex(b => b.id === req.params.id);
  if (i === -1) return res.status(404).json({ message: 'Book not found' });
  db.books[i] = { ...db.books[i], ...req.body };
  res.json(db.books[i]);
});

router.delete('/:id', auth, (req, res) => {
  const i = db.books.findIndex(b => b.id === req.params.id);
  if (i === -1) return res.status(404).json({ message: 'Book not found' });
  db.books.splice(i, 1);
  res.json({ message: 'Book deleted successfully' });
});

module.exports = router;
