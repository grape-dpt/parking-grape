DROP DATABASE IF EXISTS parking_manager;
CREATE DATABASE parking_manager DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parking_manager;

CREATE TABLE users (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(128) NOT NULL,
    real_name VARCHAR(50) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'ADMIN',
    phone VARCHAR(30),
    status TINYINT NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE vehicles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    plate_number VARCHAR(30) NOT NULL UNIQUE,
    owner_name VARCHAR(60) NOT NULL,
    owner_phone VARCHAR(30),
    vehicle_type VARCHAR(30) NOT NULL DEFAULT '小型车',
    vip_level INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'NORMAL',
    registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE parking_spaces (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    code VARCHAR(30) NOT NULL UNIQUE,
    area VARCHAR(30) NOT NULL,
    type VARCHAR(30) NOT NULL DEFAULT '标准车位',
    status VARCHAR(20) NOT NULL DEFAULT 'FREE',
    vehicle_id BIGINT NULL,
    hourly_price DECIMAL(10,2) NOT NULL DEFAULT 8.00,
    monthly_price DECIMAL(10,2) NOT NULL DEFAULT 450.00,
    notes VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_space_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE charge_rules (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    billing_type VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(30) NOT NULL,
    base_price DECIMAL(10,2) NOT NULL,
    vip_discount DECIMAL(4,2) NOT NULL DEFAULT 0.80,
    enabled TINYINT NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE payment_orders (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    order_no VARCHAR(40) NOT NULL UNIQUE,
    vehicle_id BIGINT NOT NULL,
    space_id BIGINT NULL,
    billing_type VARCHAR(20) NOT NULL,
    start_time DATETIME NULL,
    end_time DATETIME NULL,
    duration_hours INT NOT NULL DEFAULT 0,
    amount DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    final_amount DECIMAL(10,2) NOT NULL,
    paid_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    operator_id BIGINT NOT NULL,
    remark VARCHAR(255),
    CONSTRAINT fk_order_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    CONSTRAINT fk_order_space FOREIGN KEY (space_id) REFERENCES parking_spaces(id),
    CONSTRAINT fk_order_operator FOREIGN KEY (operator_id) REFERENCES users(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO users (username, password_hash, real_name, role, phone)
VALUES ('admin', '240be518fabd2724ddb6f04eeb1da5967448d7e831c08c8fa822809f74c720a9', '系统管理员', 'ADMIN', '13800000000');

INSERT INTO charge_rules (billing_type, title, base_price, vip_discount) VALUES
('HOURLY', '按小时', 8.00, 0.80),
('MONTHLY', '按月', 450.00, 0.85),
('QUARTERLY', '按季度', 1200.00, 0.82),
('HALF_YEAR', '按半年', 2200.00, 0.80),
('YEARLY', '按年', 4000.00, 0.75);

INSERT INTO vehicles (plate_number, owner_name, owner_phone, vehicle_type, vip_level) VALUES
('沪A12345', '张三', '13811112222', '小型车', 1),
('沪B88888', '李四', '13911112222', 'SUV', 0);

INSERT INTO parking_spaces (code, area, type, status, vehicle_id, notes) VALUES
('A-001', 'A区', '标准车位', 'OCCUPIED', 1, '靠近入口'),
('A-002', 'A区', '标准车位', 'FREE', NULL, ''),
('A-003', 'A区', '新能源车位', 'FREE', NULL, '带充电桩'),
('B-001', 'B区', '标准车位', 'FREE', NULL, ''),
('B-002', 'B区', '大型车位', 'RESERVED', NULL, '预留车位'),
('C-001', 'C区', '标准车位', 'MAINTENANCE', NULL, '地锁维修');
