# GrapeParking —— 停车场管理系统

基于 JSP + Servlet + MySQL 的停车场后台管理系统，适配 Tomcat 9、JDK 22。

## 功能

| 模块 | 功能 |
|------|------|
| 系统认证 | 登录、退出、修改密码、用户增删与启用/停用 |
| 仪表盘 | 实时统计（总车位/空闲/已用/车辆数/今日收入），最近缴费订单 |
| 车位管理 | 车位列表与搜索、按状态筛选、新增车位、分配车辆、回收车位、状态维护（空闲/维修/预约） |
| 车辆管理 | 车辆登记、列表查询、按车牌/车主/电话搜索、VIP等级筛选、查找车辆所在车位 |
| 收费管理 | 5种计费类型（按小时/月/季/半年/年）、VIP自动折扣、收费规则可编辑、缴费后可选自动回收车位、订单历史 |

## 快速运行

### 前置条件

| 软件 | 最低版本 |
|------|---------|
| JDK | 22 |
| MySQL | 8.0+ |
| Tomcat | 9.0.11+ |
| Maven | 3.6+ |

### 步骤

1. **初始化数据库**：在 MySQL 中执行 `database/schema.sql`（自动建库、建表、插入种子数据）
2. **配置数据库连接**：修改 `src/main/webapp/WEB-INF/web.xml` 中的上下文参数：

   ```xml
   <context-param>
       <param-name>jdbc.url</param-name>
       <param-value>jdbc:mysql://localhost:3306/parking_manager?...</param-value>
   </context-param>
   <context-param>
       <param-name>jdbc.username</param-name>
       <param-value>root</param-value>
   </context-param>
   <context-param>
       <param-name>jdbc.password</param-name>
       <param-value>你的密码</param-value>
   </context-param>
   ```

3. **构建**：`mvn "-Dmaven.repo.local=.m2/repository" clean package`
4. **部署**：在 Tomcat 9 中部署 `target/parking-manager.war`
5. **访问**：`http://localhost:8080/parking-manager/`

### 默认账号

| 用户名 | 密码 | 角色 |
|--------|------|------|
| `admin` | `admin123` | 系统管理员 |

密码使用 SHA-256 哈希存储。

## 收费标准

| 计费类型 | 基础价格 | VIP折扣率 | VIP折后价 |
|---------|---------|----------|----------|
| 按小时 | ¥8.00/小时 | 80%（8折） | ¥6.40/小时 |
| 按月 | ¥450.00 | 85%（85折） | ¥382.50 |
| 按季度 | ¥1,200.00 | 82%（82折） | ¥984.00 |
| 按半年 | ¥2,200.00 | 80%（8折） | ¥1,760.00 |
| 按年 | ¥4,000.00 | 75%（75折） | ¥3,000.00 |

> 按小时计费：时长向上取整，最少1小时。包期计费：固定价格，不限小时数。
> 收费规则可通过后台"收费管理"页面在线修改。

## Servlet 路由

| URL | Servlet | 方法 | 功能 | 认证 |
|-----|---------|------|------|------|
| `/` | (welcome-file) | GET | 重定向到登录页或控制台 | 否 |
| `/login` | LoginServlet | GET/POST | 显示登录页 / 提交登录 | 否 |
| `/logout` | LogoutServlet | GET | 注销会话 | 是 |
| `/dashboard` | DashboardServlet | GET | 统计面板 + 最近订单 | 是 |
| `/spaces` | ParkingSpaceServlet | GET/POST | 车位列表、新增、分配、回收、状态切换 | 是 |
| `/vehicles` | VehicleServlet | GET/POST | 车辆列表、登记、按车牌查询所在车位 | 是 |
| `/users` | UserServlet | GET/POST | 用户列表、新增、启用/停用 | 是 |
| `/password` | PasswordServlet | GET/POST | 修改密码 | 是 |
| `/billing` | BillingServlet | GET/POST | 收费页面、生成订单、编辑收费规则 | 是 |

认证说明：LoginFilter 拦截所有非公开路径，未登录自动跳转到 `/login`。

## 项目结构

```text
GrapeParking/
├── database/
│   └── schema.sql                       MySQL 建库建表 + 种子数据
├── docs/
│   ├── database.md                      数据库设计文档（ER图、表定义、计费逻辑）
│   └── deployment.md                    部署指南（环境要求、排查表）
├── src/main/java/com/parking/
│   ├── dao/
│   │   ├── ChargeRuleDAO.java           收费规则数据访问
│   │   ├── DashboardDAO.java            仪表盘统计数据访问
│   │   ├── ParkingSpaceDAO.java         车位数据访问
│   │   ├── PaymentOrderDAO.java         缴费订单数据访问
│   │   ├── UserDAO.java                 用户数据访问
│   │   └── VehicleDAO.java              车辆数据访问
│   ├── filter/
│   │   └── LoginFilter.java             Session登录过滤器
│   ├── listener/
│   │   └── AppContextListener.java       应用启动监听器（加载JDBC驱动）
│   ├── model/
│   │   ├── ChargeRule.java              收费规则模型
│   │   ├── DashboardStats.java          仪表盘统计模型
│   │   ├── ParkingSpace.java            车位模型
│   │   ├── PaymentOrder.java            缴费订单模型
│   │   ├── User.java                    用户模型
│   │   └── Vehicle.java                 车辆模型
│   ├── servlet/
│   │   ├── BaseServlet.java             基础Servlet（工具方法）
│   │   ├── BillingServlet.java          收费管理
│   │   ├── DashboardServlet.java        仪表盘
│   │   ├── LoginServlet.java            登录
│   │   ├── LogoutServlet.java           注销
│   │   ├── ParkingSpaceServlet.java     车位管理
│   │   ├── PasswordServlet.java         密码修改
│   │   ├── UserServlet.java             用户管理
│   │   └── VehicleServlet.java          车辆管理
│   └── util/
│       ├── DBUtil.java                  JDBC连接工具
│       └── PasswordUtil.java            SHA-256密码哈希
├── src/main/webapp/
│   ├── index.jsp                        入口页（重定向）
│   ├── assets/
│   │   ├── css/style.css                全局样式
│   │   └── js/app.js                    前端交互逻辑
│   └── WEB-INF/
│       ├── web.xml                      Servlet映射、Filter、数据库配置
│       └── views/
│           ├── login.jsp                登录页
│           ├── dashboard.jsp            仪表盘
│           ├── spaces.jsp               车位管理
│           ├── vehicles.jsp             车辆管理
│           ├── users.jsp                用户管理
│           ├── billing.jsp              收费管理
│           ├── password.jsp             修改密码
│           └── partials/
│               ├── header.jspf          公共头部（侧边栏导航）
│               └── footer.jspf          公共尾部
├── 课程设计报告输出/
│   └── 课程设计报告.md                   课程设计报告
├── AGENTS.md                            AI协作者指南
├── CHANGELOG.md                         版本变更记录
└── pom.xml                              Maven构建配置（WAR, Java 8）
```

## 技术栈

| 层级 | 技术 | 说明 |
|------|------|------|
| 构建 | Maven 3.6+ | WAR 打包 |
| Java | JDK 22 → 编译目标 Java 8 | `maven.compiler.release=8` |
| Web 容器 | Tomcat 9.0.11+ | Servlet API 4.0.1 |
| 后端 | JSP, Servlet, Filter, Listener, JDBC | 无框架 |
| 数据库 | MySQL 8.0+ | utf8mb4, InnoDB |
| 前端 | HTML5, CSS3, Vanilla JavaScript | 无前端框架 |
| 依赖 | mysql-connector-j 8.4.0, javax.servlet-api 4.0.1, javax.servlet.jsp-api 2.3.3 | |

## 常见问题

**Q: 启动后页面报 500 错误？**
A: 通常是数据库连接失败。检查 MySQL 服务是否启动、web.xml 中 jdbc.url/jdbc.username/jdbc.password 是否正确、是否已执行 `database/schema.sql`。

**Q: 页面中文显示乱码？**
A: 确认 web.xml 中 JSP 配置为 UTF-8 编码，MySQL 数据库字符集为 utf8mb4，Tomcat `server.xml` 中 Connector 配置 `URIEncoding="UTF-8"`。

**Q: 登录失败（密码明明是对的）？**
A: 确认 users 表中有 admin 用户。如不确定，重新执行 `database/schema.sql`（注意会清空已有数据）。

**Q: 端口 8080 被占用？**
A: 修改 `tomcat/conf/server.xml` 中 `<Connector port="8080">` 为其他端口（如 8081），或终止占用进程：`netstat -ano | findstr 8080`。

**Q: Maven 构建报错？**
A: 检查 JDK 版本是否为 22，确保 Maven 使用正确的 JDK（`mvn -version`）。依赖下载慢可配置国内镜像（阿里云 Maven 镜像）。

**Q: IDEA 中 Tomcat 部署后访问 404？**
A: 检查 Deployment 配置中 Application context 是否为 `/parking-manager`，确保 Artifact 已添加到 Deployment。

更多排查细节见 [docs/deployment.md](docs/deployment.md)。

## 文档索引

| 文档 | 说明 |
|------|------|
| [README.md](README.md) | 项目概述、快速启动、路由表、FAQ |
| [AGENTS.md](AGENTS.md) | AI 协作者指南（技术栈、结构、编码约定） |
| [CHANGELOG.md](CHANGELOG.md) | 版本变更记录 |
| [docs/database.md](docs/database.md) | 数据库设计（ER图、表定义、计费逻辑、车位状态机） |
| [docs/deployment.md](docs/deployment.md) | 部署指南（环境要求、排查表、Tomcat日志） |
| [课程设计报告输出/课程设计报告.md](课程设计报告输出/课程设计报告.md) | 课程设计完整报告 |

## 链接

- GitHub：<https://github.com/grape-dpt/parking-grape.git>
