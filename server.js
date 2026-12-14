/**
 * PointLab - Server Entry Point
 * Arsitektur: MVC (Model-View-Controller)
 * Mendukung deployment di Render, Railway, Vercel, cPanel, Heroku, & Hostinger.
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import rateLimit from 'express-rate-limit';

import webRoutes from './routes/webRoutes.js';
import apiRoutes from './routes/apiRoutes.js';
import { initDb } from './config/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

// Rate limiter untuk rute autentikasi
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  max: 30, // 30 percobaan per 15 menit
  message: {
    message: 'Terlalu banyak percobaan autentikasi. Silakan coba lagi setelah beberapa menit.',
    code: 'AUTH_RATE_LIMIT_EXCEEDED'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Middleware
const allowedOrigins = [
  'https://gami.ngolab.online',
  'https://point.ngolab.online',
  'http://localhost:3000',
  'http://localhost:3001', 'http://localhost:3002', 'http://localhost:5173'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(null, true); // Izinkan semua untuk development, bisa dibatasi di production
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-api-key', 'Idempotency-Key', 'idempotency-key'],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Normalisasi URL jika terdapat duplikasi /api/api dari Frontend / Path Gateway
app.use((req, _res, next) => {
  if (req.url.startsWith('/api/api/')) {
    req.url = req.url.replace('/api/api/', '/api/');
  }
  next();
});

// Sajikan file statis dari public/ dan dist/
const distPath = path.join(__dirname, 'dist');
const publicPath = path.join(__dirname, 'public');

if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}
if (fs.existsSync(publicPath)) {
  app.use(express.static(publicPath));
}

// Inisialisasi koneksi Database MySQL
initDb();

// Health Check (H-1 requirement untuk hosting monitor) — harus didefinisikan SEBELUM apiRoutes
app.get('/api/health', (req, res) => {
  return res.status(200).json({ status: 'UP', timestamp: new Date().toISOString() });
});

// 1. Rate limiter pada endpoint autentikasi
app.use(['/api/auth/login', '/api/auth/register', '/api/auth/forgot-password', '/auth/login', '/auth/register'], authLimiter);

// 1b. Safety-net proxy untuk endpoint OTP/Reset Password ke backend utama (backend_ngolab)
const rawUpstream = (process.env.BACKEND_API_URL || process.env.VITE_API_BASE_URL || 'https://geasteats.ngolab.online')
  .replace(/\/+$/, '')
  .replace(/\/api$/i, '');
const UPSTREAM_BACKEND = /point\.ngolab\.online/i.test(rawUpstream)
  ? 'https://geasteats.ngolab.online'
  : rawUpstream;

const OTP_PROXY_PREFIXES = [
  '/api/auth/register-otp',
  '/api/auth/verify-email',
  '/api/auth/reset-password',
  '/api/auth/forgot-password',
  '/api/users/profile',
  '/auth/register-otp',
  '/auth/verify-email',
  '/auth/reset-password',
  '/auth/forgot-password',
  '/users/profile',
];

app.use(async (req, res, next) => {
  const matched = OTP_PROXY_PREFIXES.some((prefix) => req.path === prefix || req.path.startsWith(`${prefix}/`));
  if (!matched) {
    return next();
  }

  try {
    const normalizedPath = req.url.startsWith('/api/') ? req.url : `/api${req.url.startsWith('/') ? req.url : `/${req.url}`}`;
    const targetUrl = `${UPSTREAM_BACKEND}${normalizedPath}`;
    const forwardHeaders = {
      'Content-Type': req.get('content-type') || 'application/json',
    };
    if (req.headers.authorization) {
      forwardHeaders.Authorization = req.headers.authorization;
    }

    const fetchOptions = {
      method: req.method,
      headers: forwardHeaders,
    };
    if (!['GET', 'HEAD'].includes(req.method.toUpperCase()) && req.body !== undefined) {
      fetchOptions.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }

    const upstreamRes = await fetch(targetUrl, fetchOptions);
    const contentType = upstreamRes.headers.get('content-type') || 'application/json';
    const rawBody = await upstreamRes.text();
    res.status(upstreamRes.status).type(contentType).send(rawBody);
  } catch (proxyErr) {
    console.error('❌ [Auth OTP Proxy Error]', proxyErr?.message || proxyErr);
    return res.status(502).json({
      error: 'Bad Gateway',
      message: 'Gagal meneruskan permintaan autentikasi ke server backend utama.',
    });
  }
});

// 2. Lapisan API MVC (Mendukung /api/api/*, /api/*, dan Path Gateway Kroombox)
app.use('/api/api', apiRoutes);
app.use('/api', apiRoutes);
app.use('/', apiRoutes);

// 2. Lapisan Web Routes MVC (/dashboard, /auth, /promo, /membership, /chat, dll.)
app.use('/', webRoutes);

// 4. Fallback Route (menjamin routing SPA klien dan mencegah kebocoran HTML pada /api)
app.use((req, res) => {
  // Jika path diawali dengan /api, pastikan selalu mengembalikan JSON
  if (req.path.startsWith('/api')) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Endpoint API ${req.method} ${req.originalUrl} tidak ditemukan.`
    });
  }

  // Untuk semua route lain, sajikan SPA HTML menggunakan fs.readFileSync (anti-500)
  const candidatePaths = [
    path.join(__dirname, 'public', 'index.html'),
    path.join(__dirname, 'dist', 'index.html'),
    path.join(__dirname, 'views', 'index.html')
  ];

  for (const p of candidatePaths) {
    try {
      if (fs.existsSync(p)) {
        const html = fs.readFileSync(p, 'utf-8');
        return res.type('html').send(html);
      }
    } catch (readErr) {
      console.warn(`⚠️ [Fallback] Gagal membaca ${p}:`, readErr.message);
    }
  }

  res.type('html').status(200).send('<!doctype html><html><head><meta charset="utf-8"><title>PointLab</title></head><body><div id="root">PointLab</div></body></html>');
});

// 5. Global Error Handler (mencegah crash 500 yang tidak tertangani)
app.use((err, req, res, _next) => {
  console.error('❌ [Global Error Handler]', err.message || err);
  if (req.path.startsWith('/api')) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: err.message || 'Terjadi kesalahan pada server.'
    });
  }
  res.type('html').status(200).send('<!doctype html><html><head><meta charset="utf-8"><title>PointLab</title></head><body><div id="root">PointLab</div></body></html>');
});

// 6. Jalankan Server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 PointLab MVC Server berjalan di port ${PORT}`);
  console.log(`🌐 Akses: http://localhost:${PORT}`);
  console.log(`📂 Arsitektur: Model - View - Controller (Server-Side)`);
  console.log(`💾 Database: MySQL driver (mysql2) + Multi-User Model`);
  console.log(`====================================================`);
});

export default app;