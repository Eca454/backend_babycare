-- BabyCare Store Database Schema
CREATE DATABASE IF NOT EXISTS babycare_db;
USE babycare_db;

-- Table: products
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price INT NOT NULL,
    category VARCHAR(100) NOT NULL,
    image VARCHAR(255) NOT NULL,
    description TEXT,
    stock INT DEFAULT 100,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Table: users
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    role ENUM('customer', 'admin') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table: orders
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    resi VARCHAR(50) UNIQUE NOT NULL,
    user_email VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_address TEXT NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    status ENUM('Pending', 'Diproses', 'Dikirim', 'Selesai') DEFAULT 'Pending',
    subtotal INT NOT NULL,
    shipping_cost INT DEFAULT 20000,
    total INT NOT NULL,
    order_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_email) REFERENCES users(email) ON DELETE CASCADE
);

-- Table: order_items
CREATE TABLE order_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    price INT NOT NULL,
    qty INT NOT NULL,
    subtotal INT NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Insert default admin user
INSERT INTO users (email, password, role) VALUES 
('admin@babycare.com', 'admin123', 'admin');

-- Insert initial products
INSERT INTO products (name, price, category, image, description, stock) VALUES
('Baby Bath Set Premium', 250000, 'Perlengkapan Mandi', 'image/baby bath set.jpg', 'Paket sabun dan sampo bayi organik dengan aroma menenangkan.', 50),
('Cotton Baby Romper', 85000, 'Pakaian', 'image/baby romper.jpg', 'Bahan katun 100% yang sangat lembut untuk kenyamanan tidur bayi.', 100),
('Musical Baby Walker', 450000, 'Mainan', 'image/baby walker.jpg', 'Alat bantu jalan interaktif dengan berbagai fitur musik.', 30),
('Silicon Feeding Set', 120000, 'Peralatan Makan', 'image/silikon feed.jpg', 'Set perlengkapan makan anti tumpah dari silikon food grade.', 75),
('Diaper Bag Waterproof', 320000, 'Aksesoris', 'image/diaper bag.jpg', 'Tas kapasitas besar dengan lapisan tahan air.', 40),
('Baby Swaddle Blanket', 75000, 'Pakaian', 'image/swaddle blanket.jpg', 'Kain bedong instan lembut menjaga kehangatan bayi.', 120);
