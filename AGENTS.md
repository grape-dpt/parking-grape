# AGENTS.md

## Project Overview

GrapeParking 是一个停车场管理系统，采用 JSP + Servlet + MySQL + Maven WAR 结构实现。项目功能覆盖系统登录、用户管理、车辆管理、车位管理和停车收费，适合作为课程设计或小型停车场后台管理系统。

后续协作者应优先保持项目简单、可运行、易理解，不要引入额外框架替代现有 JSP/Servlet 架构。

## Tech Stack

- Java：本机可使用 JDK 22，Maven 编译目标为 Java 8 字节码。
- Web 容器：Tomcat 9。
- 后端：JSP、Servlet、Filter、Listener、JDBC。
- 数据库：MySQL，初始化脚本在 `database/schema.sql`。
- 构建：Maven，打包类型为 WAR。

## Structure

- `src/main/java/com/parking`：Java 源码根目录。
- `src/main/java/com/parking/servlet`：页面请求入口，负责表单处理和页面跳转。
- `src/main/java/com/parking/dao`：JDBC 数据访问层。
- `src/main/java/com/parking/model`：业务模型类。
- `src/main/java/com/parking/filter`：登录拦截和请求编码相关逻辑。
- `src/main/webapp/WEB-INF/views`：JSP 页面。
- `src/main/webapp/assets`：CSS 和 JavaScript 静态资源。
- `src/main/webapp/WEB-INF/web.xml`：Servlet 映射、Filter、Listener 和数据库连接配置。
- `database/schema.sql`：MySQL 建库、建表和初始数据。

## Development Notes

- 所有 JSP/JSPF/HTML/CSS/JS 文件必须保持 UTF-8，避免中文乱码。
- JSP 页面顶部应保留 `contentType="text/html;charset=UTF-8"`。
- 数据库访问沿用 DAO + JDBC 模式，不要在 JSP 中直接写 SQL。
- 新增 Servlet 时同步更新 `WEB-INF/web.xml`。
- 修改数据库表结构时同步更新 `database/schema.sql` 和相关 DAO/model。
- 不要提交 `.m2/`、`target/`、`.idea/`，这些已由 `.gitignore` 忽略。
- 尽量保持页面风格与现有后台管理界面一致。

## Build And Git

常用构建命令：

```powershell
mvn "-Dmaven.repo.local=.m2/repository" clean package
```

默认 WAR 输出路径：

```text
target/parking-manager.war
```

Git 仓库已完成首次提交，远程仓库地址：

```text
https://github.com/grape-dpt/parking-grape.git
```

推送到 GitHub 时可能需要登录 GitHub 或使用 Personal Access Token。

## Documentation Map

- `README.md` —— 项目概述、功能、快速启动、路由表、收费标准、FAQ
- `AGENTS.md` —— 本文件（面向 AI 协作者）
- `CHANGELOG.md` —— 版本变更记录
- `docs/database.md` —— 数据库完整设计（ER 图、表定义、计费逻辑、车位状态机）
- `docs/deployment.md` —— 部署指南（环境要求、开发/生产部署、排查表）
- `课程设计报告输出/课程设计报告.md` —— 课程设计完整报告

## Coding Conventions

- **POST 分发**：Servlet 的 `doPost()` 通过 `action` 参数分发业务操作（如 `action=create`、`action=allocate`），不新增独立 Servlet
- **Flash 消息**：使用 `BaseServlet.flash(request, type, message)` 存入 session（flashType / flashMessage），由 `header.jspf` 消费后自动清除
- **页面标题**：通过 `request.setAttribute("pageTitle", "...")` 传递给 header.jspf
- **确认对话框**：HTML 元素添加 `data-confirm` 属性，`app.js` 自动拦截并弹出 `confirm()` 对话框
- **自动大写**：表单输入框添加 `data-uppercase` 属性，`app.js` 自动转换输入为大写（用于车牌号）
- **所有 Servlet 必须继承 `BaseServlet`**，不要直接继承 `HttpServlet`

## Key Design Decisions

- **无连接池**：每次请求通过 `DriverManager.getConnection()` 获取连接（简单，适合课程设计规模）
- **无事务管理**：每个 DAO 方法自行获取和释放连接，无跨表事务
- **密码哈希无盐**：SHA-256 直接哈希，未加盐（课程设计级别，生产环境需加盐或使用 bcrypt）
- **前端无框架**：纯 JSP + jQuery-free Vanilla JavaScript，所有交互通过表单提交
- **单角色系统**：users 表有 role 字段（ADMIN），但实际未做角色区分，所有认证用户权限一致
