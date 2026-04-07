-- BoomBaby DB - Chạy trong MySQL: mysql -u root -p < schema.sql
-- Hoặc import bằng MySQL Workbench / phpMyAdmin
-- Có thể chạy lại nhiều lần: dùng IF NOT EXISTS / IGNORE để tránh lỗi trùng.
--
-- Khi chạy lại: sẽ thấy warning 1050 (table exists), 1062 (duplicate key).
-- Đó là bình thường — script vẫn chạy xong, không có lỗi.

CREATE DATABASE IF NOT EXISTS boombaby_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE boombaby_db;

-- 1. Bảng roles (vai trò người dùng)
CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  description VARCHAR(255)
);

INSERT IGNORE INTO roles (id, name, description) VALUES
(1, 'customer', 'Khách hàng'),
(2, 'admin', 'Quản trị viên');

-- 2. Bảng users
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  role_id INT NOT NULL DEFAULT 1,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (role_id) REFERENCES roles(id)
);

-- Demo users: mật khẩu đã hash bcrypt (admin123 / 123456)
INSERT IGNORE INTO users (id, role_id, name, email, password_hash, phone) VALUES
(1, 2, 'Admin BoomBaby', 'admin@boombaby.com', '$2b$10$JK5HuFTrIx8ALPdAGOMv.eQoyFoC1kAjx3QXRQ3i1/TuVq7OlYj3a', '0900000000'),
(2, 1, 'Nguyễn Lan', 'lan@example.com', '$2b$10$EjxQ7TATDv4Qs3Zu20o3d.yjUrOlR6wjH1PLlZXScmn1m1EyfnIuy', '0911111111');

-- 3. Bảng addresses (địa chỉ giao hàng)
CREATE TABLE IF NOT EXISTS addresses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address_line VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  district VARCHAR(100),
  ward VARCHAR(100),
  is_default TINYINT DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 4. Bảng categories (loại sản phẩm)
CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(255)
);

INSERT IGNORE INTO categories (id, name, description) VALUES
(1, 'Áo', 'Áo thun, áo sơ mi cho bé'),
(2, 'Quần', 'Quần short, quần dài cho bé'),
(3, 'Đầm', 'Đầm công chúa, đầm dự tiệc'),
(4, 'Bộ đồ', 'Bộ quần áo set cho bé');

-- 5. Bảng products (sản phẩm)
CREATE TABLE IF NOT EXISTS products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category_id INT NOT NULL,
  name VARCHAR(150) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  gender ENUM('boy','girl','unisex') DEFAULT 'unisex',
  age_range VARCHAR(50),
  main_image VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (category_id) REFERENCES categories(id)
);

INSERT IGNORE INTO products (id, category_id, name, description, price, gender, age_range, main_image) VALUES
(1, 1, 'Áo thun BoomBaby cầu vồng', 'Áo thun cotton mềm, in hình cầu vồng dễ thương cho bé.', 199000, 'girl', '3-6 tuổi', '/images/shirt_rainbow.jpg'),
(2, 1, 'Áo thun BoomBaby siêu anh hùng', 'Áo thun cho bé trai, chất liệu thấm hút tốt.', 189000, 'boy', '4-8 tuổi', '/images/shirt_hero.jpg'),
(3, 2, 'Quần short jean cá tính', 'Quần short jean co giãn nhẹ, phù hợp đi chơi.', 159000, 'unisex', '3-7 tuổi', '/images/short_jean.jpg'),
(4, 3, 'Đầm công chúa BoomBaby', 'Đầm voan nhiều tầng, thích hợp chụp hình, dự tiệc.', 349000, 'girl', '4-9 tuổi', '/images/dress_princess.jpg'),
(5, 4, 'Bộ đồ ngủ thú cưng', 'Bộ đồ ngủ in hình thú cưng dễ thương.', 259000, 'unisex', '2-6 tuổi', '/images/set_pajama.jpg');

-- 6. Bảng product_images (nhiều ảnh cho 1 sản phẩm)
CREATE TABLE IF NOT EXISTS product_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  is_main TINYINT DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT IGNORE INTO product_images (id, product_id, image_url, is_main) VALUES
(1, 1, '/images/shirt_rainbow_front.jpg', 1), (2, 1, '/images/shirt_rainbow_back.jpg', 0),
(3, 2, '/images/shirt_hero_front.jpg', 1), (4, 3, '/images/short_jean_front.jpg', 1),
(5, 4, '/images/dress_princess_front.jpg', 1), (6, 5, '/images/set_pajama_front.jpg', 1);

-- 7. Bảng product_sizes (size & tồn kho)
CREATE TABLE IF NOT EXISTS product_sizes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  size_label VARCHAR(10) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT IGNORE INTO product_sizes (id, product_id, size_label, stock) VALUES
(1, 1, 'S', 10), (2, 1, 'M', 15), (3, 1, 'L', 8),
(4, 2, 'S', 5), (5, 2, 'M', 12), (6, 2, 'L', 6),
(7, 3, 'M', 20), (8, 3, 'L', 10),
(9, 4, 'S', 4), (10, 4, 'M', 7), (11, 4, 'L', 3),
(12, 5, 'S', 9), (13, 5, 'M', 11), (14, 5, 'L', 5);

-- 8. Bảng carts (giỏ hàng)
CREATE TABLE IF NOT EXISTS carts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 9. Bảng cart_items (sản phẩm trong giỏ)
CREATE TABLE IF NOT EXISTS cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cart_id INT NOT NULL,
  product_id INT NOT NULL,
  size_label VARCHAR(10),
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (cart_id) REFERENCES carts(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 10. Bảng orders (đơn hàng)
CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  address_id INT,
  total_price DECIMAL(10,2) NOT NULL,
  status ENUM('pending','paid','shipped','completed','cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (address_id) REFERENCES addresses(id)
);

-- 11. Bảng order_items (chi tiết đơn hàng)
CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  size_label VARCHAR(10),
  quantity INT NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 12. Bảng payments (thanh toán)
CREATE TABLE IF NOT EXISTS payments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  method ENUM('cod','bank','momo') DEFAULT 'cod',
  amount DECIMAL(10,2) NOT NULL,
  paid_at TIMESTAMP NULL,
  status ENUM('pending','success','failed') DEFAULT 'pending',
  FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- Dữ liệu mẫu: 1 địa chỉ và 1 đơn hàng cho user id=2 (chạy lại sẽ bỏ qua nếu đã có)
INSERT IGNORE INTO addresses (id, user_id, full_name, phone, address_line, city, district, ward, is_default) VALUES
(1, 2, 'Nguyễn Lan', '0796223387', 'Nguyễn Chánh, phường Yên Hòa', 'Hà Nội', 'Quận Cầu Giấy', 'Phường Yên Hòa', 1);

INSERT IGNORE INTO orders (id, user_id, address_id, total_price, status) VALUES
(1, 2, 1, 538000, 'paid');

INSERT IGNORE INTO order_items (id, order_id, product_id, size_label, quantity, unit_price) VALUES
(1, 1, 1, 'M', 1, 199000),
(2, 1, 4, 'M', 1, 349000);

INSERT IGNORE INTO payments (id, order_id, method, amount, paid_at, status) VALUES
(1, 1, 'cod', 538000, NOW(), 'success');

-- 13. Bảng promo_codes (mã giảm giá)
CREATE TABLE IF NOT EXISTS promo_codes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  discount_type ENUM('percent','fixed') NOT NULL,
  discount_value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) DEFAULT NULL,
  max_uses INT DEFAULT NULL,
  used_count INT NOT NULL DEFAULT 0,
  start_date DATETIME DEFAULT NULL,
  end_date DATETIME DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  description VARCHAR(255) DEFAULT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT IGNORE INTO promo_codes (id, code, discount_type, discount_value, min_order_amount, max_uses, description) VALUES
(1, 'GIAM50K', 'fixed', 50000, 300000, 100, 'Giảm 50.000đ cho đơn từ 300k');

-- 14. Bảng payment_methods (cấu hình phương thức nhận thanh toán - admin chỉnh sửa)
CREATE TABLE IF NOT EXISTS payment_methods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  code VARCHAR(50) NOT NULL UNIQUE,
  name VARCHAR(150) NOT NULL,
  description VARCHAR(255) DEFAULT NULL,
  config TEXT DEFAULT NULL COMMENT 'JSON: bank {bankName,accountNumber,accountName,qrImageUrl}, momo {phoneNumber}',
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Nếu đã có bản ghi vietqr (id 4), xóa bằng: DELETE FROM payment_methods WHERE code = 'vietqr';
INSERT IGNORE INTO payment_methods (id, code, name, description, config, is_active, sort_order) VALUES
(1, 'cod', 'Thanh toán khi giao hàng (COD)', 'Thanh toán bằng tiền mặt khi nhận hàng', NULL, 1, 0),
(2, 'bank', 'Chuyển khoản ngân hàng', 'Chuyển khoản qua tài khoản ngân hàng', '{"bankBin":"970415","bankName":"MB Bank","accountNumber":"0123456789","accountName":"CONG TY BOOMBABY"}', 1, 1),
(3, 'momo', 'Ví MoMo', 'Thanh toán qua ví điện tử MoMo', '{"phoneNumber":"0796223387","qrImageUrl":""}', 1, 2);
