/**
 * OSINT Intelligence Suite — Express Backend
 * Aggregates data from multiple public sources
 */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express  = require('express');
const cors     = require('cors');
const path     = require('path');
const multer   = require('multer');
const osint    = require('./osint');
const chat     = require('./chat');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── MIDDLEWARE ──
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── STATIC (serve frontend) ──
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// ── FILE UPLOAD ──
const upload = multer({
  dest: path.join(__dirname, '..', 'uploads'),
  limits: { fileSize: 10 * 1024 * 1024 }
});

/* ════════════════════════════════════════════
   POST /api/investigate
   Body: { firstName, lastName, additional, city,
           jobTitle, company, socialProfiles[], associations[] }
════════════════════════════════════════════ */
app.post('/api/investigate', async (req, res) => {
  try {
    const query = req.body;
    console.log('[OSINT] Starting investigation for:', query.firstName, query.lastName);
    const result = await osint.investigate(query);
    res.json(result);
  } catch (err) {
    console.error('[OSINT] Error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/* ════════════════════════════════════════════
   POST /api/chat
   Body: { message, context }
════════════════════════════════════════════ */
app.post('/api/chat', async (req, res) => {
  try {
    const { message, context } = req.body;
    const reply = await chat.respond(message, context);
    res.json({ reply });
  } catch (err) {
    console.error('[CHAT] Error:', err.message);
    res.status(500).json({ reply: 'Error al procesar tu consulta: ' + err.message });
  }
});

/* ════════════════════════════════════════════
   POST /api/upload-photo
════════════════════════════════════════════ */
app.post('/api/upload-photo', upload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  res.json({ filename: req.file.filename, originalname: req.file.originalname });
});

/* ════════════════════════════════════════════
   GET / → frontend
════════════════════════════════════════════ */
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`\n✅  OSINT Intelligence Suite`);
  console.log(`   Backend  : http://localhost:${PORT}/api`);
  console.log(`   Frontend : http://localhost:${PORT}\n`);
});
