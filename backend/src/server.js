import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { checkDatabaseHealth } from './config/db.js';
import apiRoutes from './routes/index.js';
import { notFound, errorHandler } from './middlewares/errorHandler.js';

const app = express();

// Middlewares
app.use(
  cors({
    origin: '*',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Health Check API (kèm kiểm tra kết nối MySQL webdoanvat)
app.get('/api/health', async (req, res) => {
  const dbHealth = await checkDatabaseHealth();
  res.json({
    status: dbHealth.connected ? 'OK' : 'DEGRADED',
    service: 'ĂnVặtPro API Server',
    database: dbHealth,
    time: new Date().toISOString(),
  });
});

// Main API Routes
app.use('/api', apiRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

// Start Server (lắng nghe 0.0.0.0 để điện thoại cùng Wi-Fi & Docker đều kết nối được)
const PORT = config.port;
app.listen(PORT, '0.0.0.0', async () => {
  const dbHealth = await checkDatabaseHealth();
  console.log(`🚀 ĂnVặtPro Backend Server đang chạy tại http://localhost:${PORT}`);
  console.log(`📌 Health check: http://localhost:${PORT}/api/health`);
  if (dbHealth.connected) {
    console.log(`🗄️  Đã kết nối thành công MySQL database: ${dbHealth.database}`);
  } else {
    console.warn(`⚠️  Chưa kết nối được MySQL (${config.db.host}:${config.db.port}/${config.db.database}): ${dbHealth.error}`);
  }
});

export default app;
