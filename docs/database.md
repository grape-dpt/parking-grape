# 数据库设计文档

## 概述

- 数据库名：`parking_manager`
- 字符集：`utf8mb4`，排序规则：`utf8mb4_unicode_ci`
- 存储引擎：`InnoDB`
- 共 5 张业务表，外键关联确保数据一致性

## ER 关系图

```mermaid
erDiagram
    users ||--o{ payment_orders : "operator_id"
    vehicles ||--o{ parking_spaces : "vehicle_id"
    vehicles ||--o{ payment_orders : "vehicle_id"
    parking_spaces ||--o{ payment_orders : "space_id"

    users {
        bigint id PK
        varchar username UK
        varchar password_hash
        varchar real_name
        varchar role
        varchar phone
        tinyint status
        timestamp created_at
    }

    vehicles {
        bigint id PK
        varchar plate_number UK
        varchar owner_name
        varchar owner_phone
        varchar vehicle_type
        int vip_level
        varchar status
        timestamp registered_at
    }

    parking_spaces {
        bigint id PK
        varchar code UK
        varchar area
        varchar type
        varchar status
        bigint vehicle_id FK
        decimal hourly_price
        decimal monthly_price
        varchar notes
        timestamp created_at
    }

    charge_rules {
        bigint id PK
        varchar billing_type UK
        varchar title
        decimal base_price
        decimal vip_discount
        tinyint enabled
    }

    payment_orders {
        bigint id PK
        varchar order_no UK
        bigint vehicle_id FK
        bigint space_id FK
        varchar billing_type
        datetime start_time
        datetime end_time
        int duration_hours
        decimal amount
        decimal discount_amount
        decimal final_amount
        timestamp paid_at
        bigint operator_id FK
        varchar remark
    }
```

## 表定义

### users —— 系统用户

| 列名 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 主键 |
| username | VARCHAR(50) | NOT NULL, UNIQUE | 登录用户名 |
| password_hash | VARCHAR(128) | NOT NULL | SHA-256 哈希值 |
| real_name | VARCHAR(50) | NOT NULL | 显示名称 |
| role | VARCHAR(20) | NOT NULL, DEFAULT 'ADMIN' | 角色：ADMIN |
| phone | VARCHAR(30) | NULL | 联系电话 |
| status | TINYINT | NOT NULL, DEFAULT 1 | 1=启用, 0=停用 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### vehicles —— 车辆信息

| 列名 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 主键 |
| plate_number | VARCHAR(30) | NOT NULL, UNIQUE | 车牌号，如"沪A12345" |
| owner_name | VARCHAR(60) | NOT NULL | 车主姓名 |
| owner_phone | VARCHAR(30) | NULL | 车主电话 |
| vehicle_type | VARCHAR(30) | NOT NULL, DEFAULT '小型车' | 小型车 / SUV / 新能源车 / 大型车 |
| vip_level | INT | NOT NULL, DEFAULT 0 | 0=普通用户, >=1=VIP等级 |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'NORMAL' | 车辆状态 |
| registered_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 登记时间 |

### parking_spaces —— 车位信息

| 列名 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 主键 |
| code | VARCHAR(30) | NOT NULL, UNIQUE | 车位编号，如"A-001" |
| area | VARCHAR(30) | NOT NULL | 所属区域，如"A区" |
| type | VARCHAR(30) | NOT NULL, DEFAULT '标准车位' | 标准车位 / 新能源车位 / 大型车位 |
| status | VARCHAR(20) | NOT NULL, DEFAULT 'FREE' | FREE / OCCUPIED / RESERVED / MAINTENANCE |
| vehicle_id | BIGINT | NULL, FK → vehicles.id | 占用该车位的车辆（空闲时为空） |
| hourly_price | DECIMAL(10,2) | NOT NULL, DEFAULT 8.00 | 该车位每小时单价 |
| monthly_price | DECIMAL(10,2) | NOT NULL, DEFAULT 450.00 | 该车位月租单价 |
| notes | VARCHAR(255) | NULL | 备注说明 |
| created_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 创建时间 |

### charge_rules —— 收费规则

| 列名 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 主键 |
| billing_type | VARCHAR(20) | NOT NULL, UNIQUE | 计费类型：HOURLY / MONTHLY / QUARTERLY / HALF_YEAR / YEARLY |
| title | VARCHAR(30) | NOT NULL | 中文展示名称 |
| base_price | DECIMAL(10,2) | NOT NULL | 基础价格 |
| vip_discount | DECIMAL(4,2) | NOT NULL, DEFAULT 0.80 | VIP折扣率（0.80 = 8折） |
| enabled | TINYINT | NOT NULL, DEFAULT 1 | 1=启用, 0=停用 |

### payment_orders —— 缴费订单

| 列名 | 类型 | 约束 | 说明 |
|------|------|------|------|
| id | BIGINT | PK, AUTO_INCREMENT | 主键 |
| order_no | VARCHAR(40) | NOT NULL, UNIQUE | 订单号：P + yyyyMMddHHmmss + 6位随机字符 |
| vehicle_id | BIGINT | NOT NULL, FK → vehicles.id | 缴费车辆 |
| space_id | BIGINT | NULL, FK → parking_spaces.id | 关联车位（可为空） |
| billing_type | VARCHAR(20) | NOT NULL | 计费类型，对应 charge_rules.billing_type |
| start_time | DATETIME | NULL | 计费开始时间 |
| end_time | DATETIME | NULL | 计费结束时间 |
| duration_hours | INT | NOT NULL, DEFAULT 0 | 计费时长（小时，向上取整，最少1小时） |
| amount | DECIMAL(10,2) | NOT NULL | 原价金额 |
| discount_amount | DECIMAL(10,2) | NOT NULL, DEFAULT 0.00 | 折扣金额（amount - final_amount） |
| final_amount | DECIMAL(10,2) | NOT NULL | 实收金额 |
| paid_at | TIMESTAMP | NOT NULL, DEFAULT CURRENT_TIMESTAMP | 缴费时间 |
| operator_id | BIGINT | NOT NULL, FK → users.id | 操作员 |
| remark | VARCHAR(255) | NULL | 备注 |

## 种子数据

执行 `database/schema.sql` 后，数据库包含以下初始数据：

**默认管理员：**
- 用户名：`admin`，密码：`admin123`（SHA-256 哈希存储）

**收费规则（5条）：**

| billing_type | title | base_price | vip_discount |
|-------------|-------|------------|-------------|
| HOURLY | 按小时 | 8.00 | 0.80 |
| MONTHLY | 按月 | 450.00 | 0.85 |
| QUARTERLY | 按季度 | 1200.00 | 0.82 |
| HALF_YEAR | 按半年 | 2200.00 | 0.80 |
| YEARLY | 按年 | 4000.00 | 0.75 |

**示例车辆（2辆）：**
- 沪A12345 / 张三 / VIP=1（VIP用户）
- 沪B88888 / 李四 / VIP=0（普通用户）

**示例车位（6个）：**
- A区：A-001（已占用，车辆沪A12345）、A-002（空闲）、A-003（新能源车位，空闲）
- B区：B-001（空闲）、B-002（大型车位，已预约）
- C区：C-001（维修中）

## 计费计算逻辑

```
输入：plateNumber, billingType, startTime, endTime
1. 根据 plateNumber 查询车辆 → 获取 vipLevel
2. 根据 billingType 查询收费规则 → 获取 basePrice, vipDiscount
3. 计算时长：
   hours = max(1, ceiling((endTime - startTime).总分钟数 / 60))
4. 计算原价：
   amount = billingType == "HOURLY" ? basePrice × hours : basePrice
5. 计算实收：
   finalAmount = vipLevel > 0 ? amount × vipDiscount : amount
6. discountAmount = amount - finalAmount
```

## 车位状态流转

```mermaid
stateDiagram-v2
    [*] --> FREE : 创建车位
    FREE --> OCCUPIED : 分配车辆
    OCCUPIED --> FREE : 回收车位
    FREE --> RESERVED : 预约
    RESERVED --> FREE : 取消预约
    FREE --> MAINTENANCE : 设为维修
    MAINTENANCE --> FREE : 恢复
```

状态说明：

| 状态 | 含义 | vehicle_id |
|------|------|-----------|
| FREE | 空闲可用 | NULL |
| OCCUPIED | 已被占用 | 占用车辆ID |
| RESERVED | 已被预约 | NULL |
| MAINTENANCE | 维修中 | NULL |
