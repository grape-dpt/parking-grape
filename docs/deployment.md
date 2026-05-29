# 部署指南

## 环境要求

| 软件 | 最低版本 | 用途 |
|------|---------|------|
| JDK | 22（编译目标 Java 8） | 编译与运行 |
| MySQL | 8.0+ | 数据库 |
| Apache Tomcat | 9.0.11+ | Web 容器 |
| Maven | 3.6+ | 构建工具 |
| Git | 任意版本 | 克隆仓库 |

> **注意：** Maven 编译目标为 Java 8 字节码（`maven.compiler.release=8`），开发本机使用 JDK 22 即可。Tomcat 9 需要 Java 8 或更高版本。

## 开发环境搭建

### 1. 克隆项目

```bash
git clone https://github.com/grape-dpt/parking-grape.git
cd parking-grape
```

### 2. 初始化数据库

在 MySQL 中执行建库脚本：

```bash
mysql -u root -p < database/schema.sql
```

该脚本会：
- 创建数据库 `parking_manager`（如已存在则先删除）
- 创建 5 张业务表
- 插入种子数据（默认管理员、收费规则、示例车辆和车位）

### 3. 配置数据库连接

编辑 `src/main/webapp/WEB-INF/web.xml` 中的上下文参数：

```xml
<context-param>
    <param-name>jdbc.url</param-name>
    <param-value>jdbc:mysql://localhost:3306/parking_manager?useUnicode=true&amp;characterEncoding=UTF-8&amp;serverTimezone=Asia/Shanghai&amp;useSSL=false&amp;allowPublicKeyRetrieval=true</param-value>
</context-param>
<context-param>
    <param-name>jdbc.username</param-name>
    <param-value>root</param-value>
</context-param>
<context-param>
    <param-name>jdbc.password</param-name>
    <param-value>你的MySQL密码</param-value>
</context-param>
```

### 4. IDEA 配置

1. 用 IntelliJ IDEA 打开项目根目录
2. IDEA 自动识别 Maven 项目，等待依赖下载完成
3. 如使用本地 `.m2` 目录，在 IDEA Maven 设置中覆盖 `User settings file` 或在命令行中指定

### 5. 配置 Tomcat

1. IDEA → Run → Edit Configurations → Add → Tomcat Server → Local
2. 指定 Tomcat 安装目录（Tomcat 9.0.11）
3. Deployment → Add → Artifact → `parking-manager:war exploded`
4. Application context 设置为 `/parking-manager`

### 6. 启动

1. 确保 MySQL 服务已启动
2. IDEA 中启动 Tomcat 配置
3. 访问 `http://localhost:8080/parking-manager/`

### 7. 登录

| 用户名 | 密码 | 角色 |
|--------|------|------|
| admin | admin123 | 系统管理员 |

## 生产部署

### WAR 包构建

```bash
mvn "-Dmaven.repo.local=.m2/repository" clean package
```

构建产物：`target/parking-manager.war`

### 部署到 Tomcat

**方式一：直接部署**
将 `parking-manager.war` 复制到 Tomcat 的 `webapps/` 目录，启动 Tomcat 即可。访问路径为 `http://host:8080/parking-manager/`。

**方式二：根路径部署**
将 WAR 包重命名为 `ROOT.war` 放入 `webapps/` 目录，访问时无需上下文路径，直接访问 `http://host:8080/`。

**注意：** 若 `webapps/` 下已有 `ROOT` 目录，需先删除再放入新的 `ROOT.war`。

### JVM 参数

如需调整 JVM 内存，在 Tomcat 的 `bin/setenv.bat`（Windows）或 `bin/setenv.sh`（Linux）中设置：

```bash
set CATALINA_OPTS=-Xms512m -Xmx1024m -Dfile.encoding=UTF-8
```

## MySQL 连接参数说明

| 参数 | 值 | 说明 |
|------|-----|------|
| useUnicode | true | 启用 Unicode 支持 |
| characterEncoding | UTF-8 | 指定字符编码 |
| serverTimezone | Asia/Shanghai | 服务器时区（中国标准时间） |
| useSSL | false | 开发环境禁用 SSL（生产环境建议开启） |
| allowPublicKeyRetrieval | true | 允许从服务器获取公钥 |

## 常见问题排查

| 现象 | 可能原因 | 解决方案 |
|------|---------|---------|
| MySQL 连接被拒绝 | MySQL 服务未启动 | `net start mysql`（Windows）或 `systemctl start mysqld`（Linux） |
| Access denied for user | web.xml 中用户名或密码错误 | 检查 web.xml 的 jdbc.username / jdbc.password |
| Unknown database 'parking_manager' | 未执行建库脚本 | 运行 `mysql -u root -p < database/schema.sql` |
| ClassNotFoundException: com.mysql.cj.jdbc.Driver | MySQL 驱动未加载 | 执行 `mvn clean package` 确保依赖打包 |
| 404 错误（所有页面） | Tomcat 部署问题 | 检查 `tomcat/logs/catalina.out`，确认 WAR 已正确部署 |
| 500 错误 | 数据库连接失败或 SQL 异常 | 查看 Tomcat 日志定位具体错误 |
| 中文乱码 | 编码配置不一致 | 确认 web.xml 中 JSP 编码为 UTF-8，MySQL 字符集为 utf8mb4 |
| 端口 8080 已被占用 | 其他程序占用了 8080 端口 | 修改 `tomcat/conf/server.xml` 中的 Connector port，或终止占用进程 |
| 登录始终失败 | 种子数据未导入或密码不匹配 | 检查 users 表中是否有 admin 记录，重新执行 schema.sql |
| IDEA 无法识别 Maven 项目 | pom.xml 未正确加载 | 右键 pom.xml → Add as Maven Project |

## Tomcat 日志位置

| 日志文件 | 内容 |
|---------|------|
| `tomcat/logs/catalina.out` | 主应用日志（包含 System.out/err 输出） |
| `tomcat/logs/localhost.YYYY-MM-DD.log` | 应用级别的错误和警告 |
| `tomcat/logs/manager.YYYY-MM-DD.log` | Manager 应用日志 |
| `tomcat/logs/host-manager.YYYY-MM-DD.log` | Host Manager 应用日志 |
