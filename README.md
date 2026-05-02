# 停车场管理系统

基于 JSP + Servlet + MySQL 的停车场管理系统，适配 Tomcat 9、JDK 22、IDEA。

## 功能

- 系统登录、退出、修改密码、添加/停用用户
- 车位查询、空车位统计、车位新增、分配车位、回收车位、状态维护
- 车辆登记、车辆列表、按车牌查询所在车位、车辆统计
- 停车收费，支持按小时、月、季度、半年、年收费，并支持 VIP 折扣

## 快速运行

1. 在 MySQL 中执行 `database/schema.sql`。
2. 按需修改 `src/main/webapp/WEB-INF/web.xml` 中的数据库连接参数：
   - `jdbc.url`
   - `jdbc.username`
   - `jdbc.password`
3. IDEA 打开本项目，等待 Maven 加载依赖。
4. 配置 Tomcat 9.0.11，部署 `parking-manager:war exploded`。
5. 访问 `http://localhost:8080/parking-manager/`。

默认账号：

- 用户名：`admin`
- 密码：`admin123`

## 项目结构

```text
database/schema.sql                 MySQL 数据库脚本
src/main/java/com/parking           Servlet、DAO、模型、工具类
src/main/webapp/WEB-INF/views       JSP 页面
src/main/webapp/assets              CSS 和 JavaScript
src/main/webapp/WEB-INF/web.xml     Web 配置
```
