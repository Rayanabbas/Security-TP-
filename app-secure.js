const express = require('express');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');

const app = express();
app.use(bodyParser.json());
app.use(helmet());

const JWT_SECRET = "ma_clef_secrète";
app.use(rateLimit({ windowMs: 1*60*1000, max: 20 }));

const users = [
  { id: 1, username: 'alice', password: bcrypt.hashSync('alice123', 10), role: 'admin', email: 'alice@example.com' },
  { id: 2, username: 'bob', password: bcrypt.hashSync('bob456', 10), role: 'user', email: 'bob@example.com' },
];

const notes = [
  { id: 1, userId: 1, content: "Note secrète d'alice", private: true },
  { id: 2, userId: 2, content: 'Note de bob', private: false },
];

// Middleware auth JWT
function authMiddleware(req, res, next) {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token manquant' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ error: 'Token invalide' }); }
}

// Login sécurisé
app.post('/login', 
  body('username').isAlphanumeric(),
  body('password').isLength({ min: 3 }),
  (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { username, password } = req.body;
    const user = users.find(u => u.username === username);
    if (user && bcrypt.compareSync(password, user.password)) {
      const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '1h' });
      res.json({ success: true, token });
    } else res.status(401).json({ error: 'Echec authentification' });
  }
);

// Admin sécurisé
app.get('/admin/users', authMiddleware, (req, res) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Accès refusé' });
  res.json({ users: users.map(u => ({ id: u.id, username: u.username, role: u.role, email: u.email })) });
});

// Notes sécurisées
app.get('/notes/:id', authMiddleware, (req, res) => {
  const note = notes.find(n => n.id == req.params.id);
  if (!note) return res.status(404).json({ error: 'Note non trouvée' });
  if (note.userId !== req.user.id) return res.status(403).json({ error: 'Accès refusé' });
  res.json(note);
});

// Création note
app.post('/notes', authMiddleware, (req, res) => {
  const { content } = req.body;
  const newNote = { id: notes.length + 1, userId: req.user.id, content, private: false };
  notes.push(newNote);
  res.json({ success: true, note: newNote });
});

// Recherche sécurisée
app.get('/search', authMiddleware, (req, res) => {
  const query = req.query.q;
  const results = notes.filter(n => n.content.includes(query));
  res.json({ results });
});

app.listen(3000, () => console.log('App sécurisée démarrée sur le port 3000'));