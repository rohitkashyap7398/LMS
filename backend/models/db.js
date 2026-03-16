const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

const db = {
  users: [
    { id: uuidv4(), name: 'Admin User', email: 'admin@library.com', password: bcrypt.hashSync('admin123', 10), role: 'admin' }
  ],
  books: [
    { id: uuidv4(), title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '9780743273565', genre: 'Fiction', total: 5, available: 4, year: 1925 },
    { id: uuidv4(), title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '9780061935466', genre: 'Fiction', total: 3, available: 3, year: 1960 },
    { id: uuidv4(), title: 'Clean Code', author: 'Robert C. Martin', isbn: '9780132350884', genre: 'Technology', total: 4, available: 2, year: 2008 },
    { id: uuidv4(), title: '1984', author: 'George Orwell', isbn: '9780451524935', genre: 'Dystopian', total: 6, available: 5, year: 1949 },
    { id: uuidv4(), title: 'The Alchemist', author: 'Paulo Coelho', isbn: '9780062315007', genre: 'Philosophy', total: 4, available: 4, year: 1988 },
    { id: uuidv4(), title: "Harry Potter and the Sorcerer's Stone", author: 'J.K. Rowling', isbn: '9780439708180', genre: 'Fantasy', total: 8, available: 6, year: 1997 },
    { id: uuidv4(), title: 'Atomic Habits', author: 'James Clear', isbn: '9780735211292', genre: 'Self-Help', total: 5, available: 5, year: 2018 },
    { id: uuidv4(), title: 'The Lean Startup', author: 'Eric Ries', isbn: '9780307887894', genre: 'Business', total: 3, available: 3, year: 2011 },
    { id: uuidv4(), title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '9780062316097', genre: 'History', total: 4, available: 4, year: 2011 },
    { id: uuidv4(), title: 'Deep Work', author: 'Cal Newport', isbn: '9781455586691', genre: 'Self-Help', total: 3, available: 3, year: 2016 },
  ],
  members: [
    { id: uuidv4(), name: 'Rahul Sharma', email: 'rahul@example.com', phone: '9876543210', membershipType: 'Premium', joinDate: '2024-01-15', status: 'active' },
    { id: uuidv4(), name: 'Priya Patel', email: 'priya@example.com', phone: '9876543211', membershipType: 'Standard', joinDate: '2024-02-20', status: 'active' },
    { id: uuidv4(), name: 'Amit Kumar', email: 'amit@example.com', phone: '9876543212', membershipType: 'Student', joinDate: '2024-03-10', status: 'active' },
    { id: uuidv4(), name: 'Sneha Joshi', email: 'sneha@example.com', phone: '9876543213', membershipType: 'Standard', joinDate: '2024-04-05', status: 'active' },
  ],
  issues: []
};

module.exports = db;
