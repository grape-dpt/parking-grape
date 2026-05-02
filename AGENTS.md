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
