require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const { PrismaClient } = require('@prisma/client');
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const quoteRoutes = require('./routes/quotes');
const adminRoutes = require('./routes/admin');
const materialRoutes = require('./routes/materials');

const app = express();
const prisma = new PrismaClient();
app.locals.prisma = prisma;
const uploadDir = path.resolve(process.env.UPLOAD_DIR || './uploads');
fs.mkdirSync(uploadDir, { recursive: true });

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: (process.env.CORS_ORIGIN || '*').split(','), credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use('/uploads', express.static(uploadDir));
app.get('/api/health', (_req, res) => res.json({ ok: true, app: 'GHAR NIRMAN API' }));
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/materials', materialRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});
const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`GHAR NIRMAN API listening on ${port}`));
process.on('SIGINT', async () => { await prisma.$disconnect(); process.exit(0); });
