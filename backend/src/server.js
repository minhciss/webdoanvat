import express from 'express';
import cors from 'cors';
import { config } from './config/index.js';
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
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check API
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    service: 'ĂnVặtPro API Server',
    time: new Date().toISOString(),
  });
});

// Main API Routes
app.use('/api', apiRoutes);

// Error Handling Middlewares
app.use(notFound);
app.use(errorHandler);

// Start Server (lắng nghe 0.0.0.0 để điện thoại cùng Wi-Fi có thể kết nối)
const PORT = config.port;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 ĂnVặtPro Backend Server đang chạy tại http://localhost:${PORT}`);
  console.log(`📱 Kết nối từ điện thoại cùng Wi-Fi: http://192.168.31.239:${PORT}`);
  console.log(`📌 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🍟 Danh sách sản phẩm: http://localhost:${PORT}/api/products`);
});

export default app;
