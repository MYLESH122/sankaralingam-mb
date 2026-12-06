const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');

const env = require('./config/env');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./routes/authRoutes');
const portfolioRoutes = require('./routes/portfolioRoutes');
const profileRoutes = require('./routes/profileRoutes');
const projectsRoutes = require('./routes/projectsRoutes');
const skillsRoutes = require('./routes/skillsRoutes');
const achievementsRoutes = require('./routes/achievementsRoutes');
const educationRoutes = require('./routes/educationRoutes');
const experienceRoutes = require('./routes/experienceRoutes');
const researchRoutes = require('./routes/researchRoutes');
const contactRoutes = require('./routes/contactRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

app.set('trust proxy', 1);

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://*.supabase.co'],
        frameSrc: ["'self'", 'https://*.supabase.co'],
        connectSrc: ["'self'", 'https://*.supabase.co'],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

if (process.env.VERCEL_URL) {
  allowedOrigins.push(`https://${process.env.VERCEL_URL}`);
}
if (process.env.RENDER_EXTERNAL_URL) {
  allowedOrigins.push(process.env.RENDER_EXTERNAL_URL);
}

app.use(
  cors((req, callback) => {
    const origin = req.headers.origin;
    const reqHost = req.headers.host;

    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      return callback(null, { origin: true, credentials: true });
    }

    try {
      if (reqHost && new URL(origin).host === reqHost) {
        return callback(null, { origin: true, credentials: true });
      }
    } catch {
      // Ignore malformed origin headers
    }

    return callback(null, { origin: false });
  })
);

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// API Routes
app.use('/api', portfolioRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/projects', projectsRoutes);
app.use('/api/skills', skillsRoutes);
app.use('/api/achievements', achievementsRoutes);
app.use('/api/education', educationRoutes);
app.use('/api/experience', experienceRoutes);
app.use('/api/research', researchRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/admin', adminRoutes);

// Static Frontend & Admin Dashboard
const rootDir = path.resolve(__dirname, '..');
const frontendDir = path.join(rootDir, 'frontend');
const adminDir = path.join(rootDir, 'admin');

app.use('/admin', express.static(adminDir));
app.get(['/admin', '/admin/'], (req, res) => {
  res.sendFile(path.join(adminDir, 'dashboard.html'));
});

app.use(express.static(frontendDir));
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendDir, 'index.html'));
});

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module) {
  app.listen(env.port, () => {
    console.log(`\nPortfolio server running at: http://localhost:${env.port}`);
    console.log(`Admin Dashboard available at: http://localhost:${env.port}/admin/dashboard.html`);
    if (!env.isSupabaseConfigured()) {
      console.warn(
        `\n[Setup Notice] Missing .env variables: ${env.getMissingEnvVars().join(', ')}`
      );
      console.warn('Copy .env.example to .env and fill in your Supabase URL and keys.\n');
    } else {
      console.log('Supabase configuration detected.\n');
    }
  });
}

module.exports = app;
