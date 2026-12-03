/**
 * Script chuẩn bị giao diện web cho app Mobile (không sửa code trong thư mục frontend/).
 * Các bước thực hiện:
 * 1. Build project React trong ../frontend -> tạo ra thư mục ../frontend/dist
 * 2. Xóa thư mục ./www cũ (nếu có) và copy toàn bộ ../frontend/dist sang ./www
 * 3. Bổ sung viewport-fit=cover vào ./www/index.html để hiển thị đẹp trên iPhone có tai thỏ
 */

import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const mobileDir = path.resolve(__dirname, '..');
const frontendDir = path.resolve(mobileDir, '../frontend');
const frontendDistDir = path.join(frontendDir, 'dist');
const mobileWwwDir = path.join(mobileDir, 'www');

console.log('1. Đang build giao diện React từ thư mục frontend/...');
execSync('npm run build', { cwd: frontendDir, stdio: 'inherit' });

console.log('2. Đang copy bản build sang mobile/www/...');
fs.rmSync(mobileWwwDir, { recursive: true, force: true });
fs.cpSync(frontendDistDir, mobileWwwDir, { recursive: true });

const indexHtmlPath = path.join(mobileWwwDir, 'index.html');
if (fs.existsSync(indexHtmlPath)) {
  let html = fs.readFileSync(indexHtmlPath, 'utf8');
  if (!html.includes('viewport-fit=cover')) {
    html = html.replace(
      'width=device-width, initial-scale=1.0',
      'width=device-width, initial-scale=1.0, viewport-fit=cover'
    );
    fs.writeFileSync(indexHtmlPath, html, 'utf8');
    console.log('3. Đã tối ưu viewport-fit=cover cho màn hình iPhone.');
  }
}

console.log('✅ Hoàn tất chuẩn bị mobile/www/!');
