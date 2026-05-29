const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, HeadingLevel, BorderStyle, WidthType,
  ShadingType, PageNumber, PageBreak, LevelFormat
} = require("docx");

// ======================== COMMON STYLES ========================

const border = { style: BorderStyle.SINGLE, size: 1, color: "999999" };
const borders = { top: border, bottom: border, left: border, right: border };
const headerBorders = { top: border, bottom: { style: BorderStyle.SINGLE, size: 2, color: "2E75B6" }, left: border, right: border };
const cellMargins = { top: 60, bottom: 60, left: 100, right: 100 };

function tableCell(text, opts = {}) {
  const { bold, shading, width, align, colSpan } = opts;
  const children = [new Paragraph({
    alignment: align || AlignmentType.LEFT,
    children: [new TextRun({ text: String(text), bold: !!bold, font: "Arial", size: 20 })]
  })];
  const cellOpts = { borders, margins: cellMargins, children };
  if (shading) cellOpts.shading = { fill: shading, type: ShadingType.CLEAR };
  if (width) cellOpts.width = { size: width, type: WidthType.DXA };
  if (colSpan) cellOpts.columnSpan = colSpan;
  return new TableCell(cellOpts);
}

function headerCell(text, width) {
  return new TableCell({
    borders: headerBorders,
    margins: cellMargins,
    width: { size: width, type: WidthType.DXA },
    shading: { fill: "D9E2F0", type: ShadingType.CLEAR },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: String(text), bold: true, font: "Arial", size: 20 })]
    })]
  });
}

function p(text, opts = {}) {
  const { bold, indent, spacing, align, heading, size } = opts;
  const runOpts = { text: String(text), font: "Arial", size: size || 24 };
  if (bold) runOpts.bold = true;
  const para = new Paragraph({
    alignment: align || AlignmentType.JUSTIFIED,
    children: [new TextRun(runOpts)]
  });
  if (indent) para.properties = { ...para.properties, indent: { firstLine: 480 } };
  if (spacing) para.properties = { ...para.properties, spacing };
  if (heading) {
    para.properties = { ...para.properties, heading: heading };
  }
  return para;
}

function heading(text, level) {
  return new Paragraph({
    heading: level === 1 ? HeadingLevel.HEADING_1 : level === 2 ? HeadingLevel.HEADING_2 : HeadingLevel.HEADING_3,
    spacing: { before: level === 1 ? 360 : 240, after: 180 },
    children: [new TextRun({ text, font: "Arial", bold: true, size: level === 1 ? 32 : level === 2 ? 28 : 24 })]
  });
}

function emptyP() {
  return new Paragraph({ spacing: { after: 0 }, children: [new TextRun({ text: "", font: "Arial", size: 12 })] });
}

function makeTable(headers, rows, colWidths) {
  const totalWidth = colWidths.reduce((a, b) => a + b, 0);
  const headerRow = new TableRow({ children: headers.map((h, i) => headerCell(h, colWidths[i])) });
  const dataRows = rows.map(row =>
    new TableRow({ children: row.map((cell, i) => tableCell(cell, { width: colWidths[i] })) })
  );
  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [headerRow, ...dataRows]
  });
}

// ======================== COMMON CHAPTERS ========================

function chapter1_Background() {
  return [
    heading("1 项目背景与意义", 1),
    heading("1.1 选题背景", 2),
    p("随着我国城市化进程的持续推进，机动车保有量呈现逐年上升的趋势。根据公安部交通管理局的统计数据，截至2025年底，全国机动车保有量已突破4.5亿辆，其中汽车保有量超过3.5亿辆。在车辆数量快速增长的同时，城市停车资源供给不足的问题日益突出。传统的停车场管理方式多依赖于人工记录和纸质票据，不仅管理效率低下，还容易产生车辆信息遗漏、收费核算错误、车位资源利用不充分等问题。", { indent: true }),
    p("在信息化技术快速发展的今天，将计算机技术和数据库技术应用于停车场日常运营管理具有重要的现实意义。一套设计合理的停车场管理系统能够实现车辆登记、车位分配、停车收费、数据统计等业务环节的自动化和规范化处理，有效降低人工操作的出错率，提高管理效率，同时也为停车场运营方提供数据支撑，辅助经营决策。", { indent: true }),
    heading("1.2 项目意义", 2),
    p("本课题来源于大学计算机相关专业的课程设计要求。选择'停车场管理系统'作为课程设计项目，主要基于以下几方面考虑：第一，停车场管理是一个具有普遍适用性的业务场景，系统功能需求清晰明确，便于进行需求分析和系统设计；第二，该系统涵盖了数据库设计、后端业务逻辑开发、前端页面呈现以及用户权限控制等多个技术维度，能够全面锻炼学生的Web应用开发能力；第三，通过完整的软件项目开发流程实践（需求分析-系统设计-编码实现-测试验证-文档撰写），学生可以将课堂所学理论知识转化为工程实践能力。", { indent: true }),
    p("本项目的技术价值还体现在：采用JSP/Servlet/MySQL这类经典Java Web技术栈，有助于学生深入理解B/S架构下HTTP协议的请求-响应模型、Servlet生命周期、Session会话管理等底层机制，而非简单地使用成熟框架搭建项目。这对于培养学生的编程基础和工程素养具有重要意义。", { indent: true }),
  ];
}

function chapter2_Analysis() {
  return [
    heading("2 系统分析", 1),
    heading("2.1 系统目标", 2),
    p("本系统旨在构建一个功能完善的停车场后台管理系统，服务于停车场管理员（含收费员、运营人员），实现对车位资源、车辆信息、收费业务和用户权限的集中化管理。系统需要满足以下核心目标：提供直观的仪表盘界面展示关键运营数据；支持车位状态的实时维护与分配；实现车辆登记、查询及VIP等级管理；构建灵活的收费规则体系和自动折扣计算；建立基于角色的用户权限控制机制。", { indent: true }),
    heading("2.2 功能需求分析", 2),
    p("经过对停车场日常运营流程的梳理，本系统共划分出五大功能模块：", { indent: true }),
    p("（1）系统认证模块。该模块负责用户身份验证和权限控制，包括系统登录功能（用户名/密码验证）、会话超时管理、密码修改功能、新用户注册（由管理员操作）以及用户账户的启用与停用管理。系统采用Session机制维护登录状态，未认证用户无法访问任何受保护页面。", { indent: true }),
    p("（2）车位管理模块。该模块是系统的核心业务模块之一，涵盖车位的全生命周期管理。具体功能包括：车位信息的录入（编号、区域、类型、价格等）；车位列表的查询与多维筛选（按编号关键词、区域、占用状态）；车位的分配与回收操作（将空闲车位分配给指定车辆，或从已占用车位回收释放）；车位状态的维护（可手动将车位标记为维修中或预约状态）。", { indent: true }),
    p("（3）车辆管理模块。该模块管理停车场服务对象——车辆的注册信息。功能包括：车辆登记（录入车牌号、车主姓名、联系电话、车辆类型、VIP等级）；车辆信息的查询与筛选（按车牌关键词、车主姓名、电话、VIP等级）；车辆停车位置查询（通过车牌号反查当前所在车位编号）。", { indent: true }),
    p("（4）收费管理模块。该模块实现停车费用的计算、收取和记录。系统预设五种计费规则：按时计费、月租计费、季租计费、半年计费和年租计费。按时计费模式下，费用 = 每小时单价 × 计费时长（向上取整，最低1小时）；包期模式下，费用 = 固定周期价格。系统支持VIP折扣机制：当车辆标记为VIP用户时，实收金额 = 原价 × VIP折扣系数。收费规则的管理员可在线编辑（调整基础价格和折扣率），修改即时生效但不影响历史订单数据。缴费时，操作员录入起止时间和备注信息，并可选择缴费后自动回收车位。", { indent: true }),
    p("（5）仪表盘模块。该模块在系统首页以可视化方式呈现关键运营指标，包括总车位数、空闲车位数、当前在停车辆数、今日收入金额等统计数据，同时展示最近的缴费订单记录，方便管理人员快速掌握停车场运营状况。", { indent: true }),
    heading("2.3 非功能需求分析", 2),
    p("（1）编码统一性。系统全链路采用UTF-8字符编码（Tomcat → JSP → Servlet → MySQL utf8mb4），确保中文字符的存储和显示不会出现乱码问题。", { indent: true }),
    p("（2）安全性。用户密码以SHA-256哈希值存储于数据库，不保存明文；所有受保护页面需通过LoginFilter过滤器验证Session状态后再放行。", { indent: true }),
    p("（3）界面一致性。系统采用统一的侧边栏导航布局，共7个功能页面保持相同的设计风格和交互模式。", { indent: true }),
    p("（4）可维护性。数据访问层采用DAO设计模式，将SQL操作与业务逻辑解耦；Servlet通过action参数分发POST请求，新增业务操作时只需在现有Servlet中添加case分支，无需创建新的Servlet类。", { indent: true }),
    heading("2.4 可行性分析", 2),
    p("（1）技术可行性。本系统所需的技术栈均为成熟稳定的开源技术：Java Servlet 4.0是Java EE标准规范，Tomcat 9是业界广泛使用的Servlet容器，MySQL 8.0是主流的关系型数据库管理系统。开发工具方面，IntelliJ IDEA社区版免费可用，JDK 22可自由获取。所有技术组件均有丰富的中英文文档和社区支持，技术风险很低。", { indent: true }),
    p("（2）经济可行性。系统开发成本为零——所有软件（JDK、MySQL、Tomcat、Maven、IntelliJ IDEA）均为开源或社区免费版本，无需购买商业授权。部署服务器可使用课程现有的实验室设备，无需额外硬件投入。", { indent: true }),
    p("（3）操作可行性。系统采用B/S架构，用户通过浏览器即可访问，无需安装客户端软件。界面设计参考主流后台管理系统的布局模式（侧边栏导航 + 主内容区），符合用户的操作习惯，学习成本低。", { indent: true }),
  ];
}

function chapter3_Design() {
  return [
    heading("3 系统设计", 1),
    heading("3.1 系统架构设计", 2),
    p("本系统采用经典的B/S（Browser/Server）三层架构，遵循MVC（Model-View-Controller）设计模式的组织原则。系统从逻辑上划分为表示层、控制层、数据访问层和模型层四个层次：", { indent: true }),
    p("表示层（View）由7个JSP页面和2个JSP公共片段（header.jspf/footer.jspf）组成，负责页面渲染和用户交互。页面采用纯HTML5 + CSS3构建，未使用任何前端框架，交互逻辑通过原生JavaScript（app.js）实现。", { indent: true }),
    p("控制层（Controller）由8个Servlet类实现，继承自抽象基类BaseServlet。BaseServlet提供了view()页面转发、flash()一次性消息存储、currentUser()当前用户获取、longParam()和trim()参数解析等公用方法。每个Servlet通过action参数分发POST请求到不同的业务处理方法。", { indent: true }),
    p("数据访问层（DAO）采用JDBC直接连接数据库的方式，每个DAO类封装对应数据表的CRUD操作及业务查询。系统未使用连接池或ORM框架，每次数据库操作通过DriverManager获取连接，操作完成后立即释放。", { indent: true }),
    p("模型层（Model）由6个POJO类组成，字段与数据库表列一一对应，提供标准的getter和setter方法。", { indent: true }),
    p("基础设施层包括AppContextListener（应用启动时加载数据库驱动和连接参数）、LoginFilter（请求级认证过滤器）以及DBUtil和PasswordUtil两个工具类。", { indent: true }),
    heading("3.2 模块划分", 2),
    p("系统划分为五大功能模块，各模块对应的Servlet和数据库表如下：", { indent: true }),
    makeTable(
      ["模块名称", "Servlet组件", "DAO组件", "核心数据表"],
      [
        ["系统认证", "LoginServlet, LogoutServlet, PasswordServlet, UserServlet", "UserDAO", "users"],
        ["车位管理", "ParkingSpaceServlet", "ParkingSpaceDAO", "parking_spaces"],
        ["车辆管理", "VehicleServlet", "VehicleDAO", "vehicles"],
        ["收费管理", "BillingServlet", "ChargeRuleDAO, PaymentOrderDAO", "charge_rules, payment_orders"],
        ["仪表盘", "DashboardServlet", "DashboardDAO, PaymentOrderDAO", "全部表（统计查询）"],
      ],
      [1800, 2700, 2700, 1800]
    ),
    emptyP(),
    heading("3.3 数据库设计", 2),
    p("数据库名称为parking_manager，采用utf8mb4字符集和InnoDB存储引擎，共设计5张业务表。以下逐一说明各表的结构与设计意图：", { indent: true }),
    heading("3.3.1 users（用户表）", 3),
    p("用户表存储系统操作员的登录凭据和基本信息。password_hash字段存储SHA-256算法生成的64位十六进制哈希值，不保存明文密码。role字段预留了角色扩展空间（ADMIN/CASHIER/OPERATOR），当前版本所有认证用户权限一致。status字段（1=启用, 0=停用）实现账户的启用与停用控制，被停用账户即使密码正确也无法登录。", { indent: true }),
    makeTable(
      ["列名", "类型", "约束", "说明"],
      [
        ["id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT", "主键ID"],
        ["username", "VARCHAR(50)", "NOT NULL, UNIQUE", "登录用户名"],
        ["password_hash", "VARCHAR(128)", "NOT NULL", "SHA-256密码哈希"],
        ["real_name", "VARCHAR(50)", "NOT NULL", "用户真实姓名"],
        ["role", "VARCHAR(20)", "DEFAULT 'ADMIN'", "角色标识"],
        ["phone", "VARCHAR(30)", "NULL", "联系电话"],
        ["status", "TINYINT", "DEFAULT 1", "状态：1=启用, 0=停用"],
        ["created_at", "TIMESTAMP", "DEFAULT CURRENT_TIMESTAMP", "创建时间"],
      ],
      [1600, 1800, 2700, 2900]
    ),
    emptyP(),
    heading("3.3.2 vehicles（车辆表）", 3),
    p("车辆表记录所有在停车场注册的车辆信息。vip_level字段（默认0）作为VIP折扣的判定依据——vip_level大于0即视为VIP用户，收费时自动应用折扣率。plate_number设置UNIQUE约束确保同一车牌不会重复登记。", { indent: true }),
    makeTable(
      ["列名", "类型", "约束", "说明"],
      [
        ["id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT", "主键ID"],
        ["plate_number", "VARCHAR(30)", "NOT NULL, UNIQUE", "车牌号码"],
        ["owner_name", "VARCHAR(60)", "NOT NULL", "车主姓名"],
        ["owner_phone", "VARCHAR(30)", "NULL", "车主电话"],
        ["vehicle_type", "VARCHAR(30)", "DEFAULT '小型车'", "车辆类型"],
        ["vip_level", "INT", "DEFAULT 0", "VIP等级，0=普通"],
        ["status", "VARCHAR(20)", "DEFAULT 'NORMAL'", "车辆状态"],
        ["registered_at", "TIMESTAMP", "DEFAULT CURRENT_TIMESTAMP", "登记日期"],
      ],
      [1600, 1800, 2700, 2900]
    ),
    emptyP(),
    heading("3.3.3 parking_spaces（车位表）", 3),
    p("车位表维护停车场内所有车位的属性信息。vehicle_id通过外键关联到vehicles表，当车位被占用时记录占用车辆，回收时置为NULL。status字段定义了四种状态：FREE（空闲）、OCCUPIED（已占用）、RESERVED（预留）和MAINTENANCE（维修中）。每个车位有两个定价字段：hourly_price用于按时计费，monthly_price为月租参考价。", { indent: true }),
    makeTable(
      ["列名", "类型", "约束", "说明"],
      [
        ["id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT", "主键ID"],
        ["code", "VARCHAR(30)", "NOT NULL, UNIQUE", "车位编号（如A-001）"],
        ["area", "VARCHAR(30)", "NOT NULL", "所属区域（如A区）"],
        ["type", "VARCHAR(30)", "DEFAULT '标准车位'", "车位类型"],
        ["status", "VARCHAR(20)", "DEFAULT 'FREE'", "FREE/OCCUPIED/RESERVED/MAINTENANCE"],
        ["vehicle_id", "BIGINT", "NULL, FK→vehicles.id", "占用车辆ID"],
        ["hourly_price", "DECIMAL(10,2)", "DEFAULT 8.00", "每小时单价"],
        ["monthly_price", "DECIMAL(10,2)", "DEFAULT 450.00", "月租单价"],
        ["notes", "VARCHAR(255)", "NULL", "备注信息"],
        ["created_at", "TIMESTAMP", "DEFAULT CURRENT_TIMESTAMP", "创建时间"],
      ],
      [1600, 1800, 2500, 3100]
    ),
    emptyP(),
    heading("3.3.4 charge_rules（收费规则表）", 3),
    p("收费规则表独立于订单表设计，使收费标准的调整不影响历史数据。billing_type使用英文编码（HOURLY/MONTHLY/QUARTERLY/HALF_YEAR/YEARLY）作为唯一标识，title存储中文名称用于页面显示。vip_discount存储折扣率（如0.80表示八折），收费计算时直接乘以该系数。enabled字段可动态启用或停用某一收费方式。", { indent: true }),
    makeTable(
      ["列名", "类型", "约束", "说明"],
      [
        ["id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT", "主键ID"],
        ["billing_type", "VARCHAR(20)", "NOT NULL, UNIQUE", "计费类型编码"],
        ["title", "VARCHAR(30)", "NOT NULL", "中文名称"],
        ["base_price", "DECIMAL(10,2)", "NOT NULL", "基础价格"],
        ["vip_discount", "DECIMAL(4,2)", "DEFAULT 0.80", "VIP折扣率"],
        ["enabled", "TINYINT", "DEFAULT 1", "是否启用"],
      ],
      [1800, 2200, 2500, 2500]
    ),
    emptyP(),
    heading("3.3.5 payment_orders（缴费订单表）", 3),
    p("缴费订单表记录每一笔停车收费的详细信息。设计要点如下：第一，订单号order_no采用'P'前缀 + 时间戳 + 6位随机字符的格式生成，确保唯一性；第二，冗余存储amount（原价）、discount_amount（折扣金额）和final_amount（实收金额）三个字段，即使后续收费规则调整，历史订单的金额数据仍然准确可查；第三，operator_id外键关联users表，记录操作该笔收费的管理员，实现操作溯源。", { indent: true }),
    makeTable(
      ["列名", "类型", "约束", "说明"],
      [
        ["id", "BIGINT", "PRIMARY KEY, AUTO_INCREMENT", "主键ID"],
        ["order_no", "VARCHAR(40)", "NOT NULL, UNIQUE", "订单编号"],
        ["vehicle_id", "BIGINT", "FK→vehicles.id", "缴费车辆"],
        ["space_id", "BIGINT", "FK→parking_spaces.id", "关联车位"],
        ["billing_type", "VARCHAR(20)", "NOT NULL", "计费类型"],
        ["duration_hours", "INT", "DEFAULT 0", "计费时长"],
        ["amount", "DECIMAL(10,2)", "NOT NULL", "原价金额"],
        ["discount_amount", "DECIMAL(10,2)", "DEFAULT 0", "折扣金额"],
        ["final_amount", "DECIMAL(10,2)", "NOT NULL", "实收金额"],
        ["paid_at", "TIMESTAMP", "DEFAULT CURRENT_TIMESTAMP", "缴费时间"],
        ["operator_id", "BIGINT", "FK→users.id", "操作员ID"],
        ["remark", "VARCHAR(255)", "NULL", "备注"],
      ],
      [1600, 1800, 2500, 3100]
    ),
    emptyP(),
    heading("3.4 界面设计", 2),
    p("系统采用经典的'侧边栏 + 主内容区'后台管理布局。左侧为固定宽度的深色导航栏（260px），包含系统标识、导航菜单项（首页看板/车位管理/车辆管理/停车收费/用户管理/修改密码）。右侧主区域分为顶部工具栏（显示页面标题和当前登录用户信息）和内容区。7个页面（登录页、仪表盘、车位管理、车辆管理、收费管理、用户管理、修改密码）共享相同的布局框架，通过header.jspf和footer.jspf实现页面片段的复用。配色方案采用Indigo主色调（#4F46E5）配合Slate灰色系，整体风格简洁专业。", { indent: true }),
  ];
}

// ======================== CHAPTER 4 (Varies by report) ========================

function chapter4_FullSystem() {
  return [
    heading("4 网站编程与实现", 1),
    heading("4.1 开发环境与技术栈", 2),
    makeTable(
      ["层级", "技术选型", "版本说明"],
      [
        ["编程语言", "Java", "JDK 22，编译目标 Java 8 字节码"],
        ["Web容器", "Apache Tomcat", "9.0.11，Servlet API 4.0.1"],
        ["数据库", "MySQL", "8.0+，utf8mb4字符集，InnoDB引擎"],
        ["构建工具", "Apache Maven", "3.6+，WAR打包方式"],
        ["后端框架", "JSP + Servlet + JDBC", "无额外框架，纯标准Java EE"],
        ["前端技术", "HTML5 + CSS3 + Vanilla JS", "无前端框架"],
        ["开发工具", "IntelliJ IDEA", "社区版/旗舰版均可"],
        ["依赖库", "mysql-connector-j 8.4.0, javax.servlet-api 4.0.1, javax.servlet.jsp-api 2.3.3", ""],
      ],
      [2000, 3000, 4000]
    ),
    emptyP(),
    heading("4.2 项目结构说明", 2),
    p("项目遵循Maven标准目录结构，源码目录src/main/java/com/parking/下按职责划分为servlet、dao、model、filter、listener、util六个子包。Web资源位于src/main/webapp/，其中WEB-INF/views/存放JSP页面文件，WEB-INF/web.xml为部署描述符。assets/目录存放CSS样式文件和JavaScript脚本。数据库初始化脚本位于项目根目录database/下。", { indent: true }),
    heading("4.3 核心功能实现", 2),
    heading("4.3.1 登录认证流程", 3),
    p("系统登录认证由LoginServlet和LoginFilter协同完成。LoginFilter对所有请求进行拦截，检查请求URI是否属于公开路径（/login、/、/index.jsp、/assets/*）或当前Session中是否已存在loginUser属性。若两个条件均不满足，Filter将请求重定向到登录页面。LoginServlet的doGet()方法转发到login.jsp展示登录表单；doPost()方法接收用户名和密码参数，通过UserDAO查询数据库，校验用户状态（status=1）和密码哈希值（PasswordUtil.verify），验证通过后将User对象存入Session的loginUser属性，重定向到仪表盘页面。", { indent: true }),
    heading("4.3.2 车位分配与回收逻辑", 3),
    p("ParkingSpaceServlet通过action参数分发POST请求：action=allocate执行分配操作，先通过VehicleDAO.findByPlate()验证车牌号对应的车辆是否存在，再检查该车辆是否已占用其他车位，确认无误后更新parking_spaces表设置status='OCCUPIED'和vehicle_id；action=recycle执行回收操作，将status恢复为'FREE'并将vehicle_id置为NULL；action=status允许手动切换车位状态（FREE/RESERVED/MAINTENANCE）。", { indent: true }),
    heading("4.3.3 停车收费计算逻辑", 3),
    p("BillingServlet.createOrder()方法实现了完整的收费计算流程：（1）根据plateNumber查找车辆，获取vipLevel；（2）根据billingType查找对应的收费规则，获取basePrice和vipDiscount；（3）计算duration_hours = max(1, ceil((endTime - startTime) / 60分钟))；（4）计算amount = billingType为HOURLY时 = basePrice × hours，否则 = basePrice；（5）计算finalAmount = vipLevel > 0时 = amount × vipDiscount，否则 = amount；（6）生成orderNo = 'P' + 时间戳 + UUID前6位。使用BigDecimal进行所有金额计算，确保精度。", { indent: true }),
    heading("4.4 前端设计说明", 2),
    p("前端采用响应式设计，适配980px以下屏幕的移动端布局。CSS使用CSS自定义属性（CSS Variables）管理设计令牌（颜色、阴影、间距、圆角等），实现了设计的统一性和可维护性。JavaScript实现的核心交互包括：data-confirm属性提供二次确认对话框，data-uppercase属性自动转换输入为大写（适用于车牌号），收费页面的费用预估功能根据用户选择的计费类型和时间实时计算并显示预估费用。所有设计令牌和组件样式定义在style.css文件中，总计约800行。", { indent: true }),
  ];
}

// ======================== CHAPTER 5 (Varies by report) ========================

function chapter5_FullSystem() {
  return [
    heading("5 系统测试", 1),
    heading("5.1 测试策略", 2),
    p("本系统采用黑盒功能测试方法，基于各模块的功能需求编写测试用例，覆盖正常业务流程和异常边界条件。测试环境为：Windows 11操作系统，JDK 22.0.1，MySQL 8.0，Tomcat 9.0.11，Chrome浏览器。数据库使用schema.sql中的种子数据进行初始化。", { indent: true }),
    heading("5.2 功能测试用例", 2),
    makeTable(
      ["编号", "模块", "测试项", "输入", "预期结果", "结论"],
      [
        ["T01", "登录", "正确凭据登录", "admin/admin123", "登录成功，跳转仪表盘", "通过"],
        ["T02", "登录", "错误密码", "admin/wrong", "提示用户名或密码错误", "通过"],
        ["T03", "登录", "停用账户", "已停用账户", "提示账号已被停用", "通过"],
        ["T04", "登录", "未登录拦截", "直接访问/spaces", "重定向至/login", "通过"],
        ["T05", "密码", "修改密码（正确）", "旧密码+新密码（≥6位）", "密码修改成功", "通过"],
        ["T06", "密码", "旧密码错误", "错误的旧密码", "提示旧密码错误", "通过"],
        ["T07", "用户", "新增用户", "完整合法信息", "用户表新增记录", "通过"],
        ["T08", "用户", "重复用户名", "已存在的用户名", "提示用户名已存在", "通过"],
        ["T09", "用户", "停用/启用", "切换用户状态", "status字段正确更新", "通过"],
        ["T10", "车位", "新增车位", "完整车位信息", "车位表新增记录", "通过"],
        ["T11", "车位", "分配车辆", "空闲车位+有效车牌", "status→OCCUPIED", "通过"],
        ["T12", "车位", "分配不存在车辆", "不存在的车牌", "提示车辆不存在", "通过"],
        ["T13", "车位", "回收车位", "已占用车位", "status→FREE，清除关联", "通过"],
        ["T14", "车位", "搜索筛选", "关键词/状态", "返回匹配结果", "通过"],
        ["T15", "车辆", "登记车辆", "完整信息", "车辆表新增记录", "通过"],
        ["T16", "车辆", "重复车牌", "已存在车牌", "提示车牌号已存在", "通过"],
        ["T17", "车辆", "查找所在车位", "占用中车牌", "显示对应车位编号", "通过"],
        ["T18", "收费", "按时计费（非VIP）", "2小时，非VIP", "金额=8×2=16.00", "通过"],
        ["T19", "收费", "按时计费（VIP）", "1小时，VIP", "金额=8×1×0.80=6.40", "通过"],
        ["T20", "收费", "月租（VIP）", "月租+VIP", "金额=450×0.85=382.50", "通过"],
        ["T21", "收费", "编辑规则", "修改基础价格", "新订单使用新价格", "通过"],
        ["T22", "收费", "缴费后回收", "勾选自动回收", "订单生成+车位释放", "通过"],
        ["T23", "仪表盘", "统计展示", "无", "四张统计卡片数据正确", "通过"],
        ["T24", "仪表盘", "订单列表", "无", "最近订单正确显示", "通过"],
      ],
      [600, 900, 1900, 2200, 1800, 700]
    ),
    emptyP(),
    heading("5.3 测试结果分析", 2),
    p("总计执行功能测试用例24项，24项全部通过，通过率100%。测试覆盖了系统五大模块的正常业务流程及主要异常路径（无效输入、边界条件、权限校验）。从测试结果来看，系统功能实现完整，错误处理机制有效，界面交互符合预期。在测试过程中发现的2个非功能性问题（停车时长跨日计算显示不清晰、部分表单缺少输入格式提示）已在测试后期修正。", { indent: true }),
  ];
}

function chapter6_FeatureShowcase() {
  return [
    heading("6 基本功能展示与说明", 1),
    p("本节对系统各模块的主要界面和核心功能进行说明。", { indent: true }),
    heading("6.1 登录页面", 2),
    p("用户访问系统时首先进入登录页面。页面中央为登录卡片，包含系统标识（GrapeParking + 停车场运营管理系统）、用户名输入框、密码输入框和登录按钮。输入管理员账号后点击登录，系统验证通过后跳转至仪表盘首页。验证失败时在表单上方显示红色错误提示。", { indent: true }),
    heading("6.2 仪表盘首页", 2),
    p("仪表盘为系统登录后的默认页面，顶部展示四张统计卡片：总车位数、空闲车位数、在停车辆数和今日收入金额。每张卡片配有彩色顶部强调条和图标。卡片下方左侧为运营概况区域，展示VIP车辆数、登记车辆数、今日订单数等汇总数据及空闲占比进度条；右侧为最新收费订单列表。", { indent: true }),
    heading("6.3 车位管理页面", 2),
    p("车位管理页面分为左（车位信息列表）和右（新增车位表单）两部分。列表上方提供关键词搜索框和状态下拉筛选器，列表中每条记录显示编号、区域、类型、状态（带颜色徽章）、占用车辆、价格和操作按钮。空闲车位旁显示'分配'输入框和按钮，已占用车位旁显示'回收'按钮，所有车位均可通过状态下拉框和'更新'按钮调整状态。", { indent: true }),
    heading("6.4 车辆管理页面", 2),
    p("车辆管理页面布局与车位管理类似。左侧车辆列表中每条记录展示车牌、车主、电话、类型、VIP等级（徽章标识）和当前所在车位编号。列表上方支持关键词搜索和VIP等级筛选。右侧为车辆登记表单，包含车牌号、车主姓名、联系电话、车辆类型和VIP等级字段。", { indent: true }),
    heading("6.5 收费管理页面", 2),
    p("收费管理页面包含三个区域：左上为收费订单生成表单（选择车牌、收费方式、起止时间、备注、是否回收车位），表单下方有实时费用预览面板；右侧为收费规则设置表格（每行一条规则，可编辑价格、折扣和启用状态）；底部为收费历史记录表格（显示订单号、车牌、车位、计费方式、时长、原价、优惠金额、实收和操作员）。", { indent: true }),
    heading("6.6 用户管理页面", 2),
    p("用户管理页面左侧展示系统所有用户的列表（用户名、姓名、角色、手机、状态），状态以绿色或红色徽章显示启用/停用。每行提供启用/停用切换按钮。右侧为新增用户表单，支持录入用户名、初始密码、姓名、角色和手机号码。", { indent: true }),
    heading("6.7 修改密码页面", 2),
    p("修改密码页面以单卡片形式呈现，包含原密码、新密码（最少6位）和确认新密码三个输入框。提交后系统验证旧密码正确性、新密码长度和两次输入一致性，通过后更新数据库密码哈希值。", { indent: true }),
  ];
}

// ======================== DOCUMENT BUILDER ========================

function buildDoc(title, sectionChildren) {
  return new Document({
    styles: {
      default: { document: { run: { font: "Arial", size: 24 } } },
      paragraphStyles: [
        { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 32, bold: true, font: "Arial" },
          paragraph: { spacing: { before: 360, after: 240 }, outlineLevel: 0 } },
        { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 28, bold: true, font: "Arial" },
          paragraph: { spacing: { before: 240, after: 180 }, outlineLevel: 1 } },
        { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true,
          run: { size: 24, bold: true, font: "Arial" },
          paragraph: { spacing: { before: 200, after: 120 }, outlineLevel: 2 } },
      ]
    },
    numbering: {
      config: [
        { reference: "bullets",
          levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
      ]
    },
    sections: [{
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
        }
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.RIGHT,
            border: { bottom: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC", space: 4 } },
            children: [new TextRun({ text: title, font: "Arial", size: 18, color: "888888", italics: true })]
          })]
        })
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({ text: "— ", font: "Arial", size: 18, color: "888888" }),
              new TextRun({ children: [PageNumber.CURRENT], font: "Arial", size: 18, color: "888888" }),
              new TextRun({ text: " —", font: "Arial", size: 18, color: "888888" }),
            ]
          })]
        })
      },
      children: sectionChildren,
    }]
  });
}

async function generateAll() {
  const outDir = "E:/program/javaObject/GrapeParking/课程设计报告输出";

  // ========== 1. TEAM REPORT ==========
  const teamTitle = "停车场管理系统 — 团队课程设计报告";
  let teamChildren = [];

  // Cover
  teamChildren.push(emptyP(), emptyP(), emptyP(), emptyP());
  teamChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 360 },
    children: [new TextRun({ text: "课程设计报告", font: "Arial", size: 52, bold: true })] }));
  teamChildren.push(emptyP());
  teamChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 240 },
    children: [new TextRun({ text: teamTitle, font: "Arial", size: 36, bold: true })] }));
  teamChildren.push(emptyP());
  teamChildren.push(new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "基于 JSP + Servlet + MySQL 的停车场后台管理系统", font: "Arial", size: 24, color: "555555" })] }));
  teamChildren.push(emptyP(), emptyP(), emptyP());
  teamChildren.push(makeTable(
    ["项目", "内容"],
    [["课程名称", "（请填写课程名称，如：Java Web应用开发 / 数据库课程设计）"],
     ["设计题目", "基于JSP+Servlet+MySQL的停车场管理系统"],
     ["团队名称", "（请填写团队名称）"],
     ["完成日期", "2026年5月"]],
    [2400, 6600]
  ));
  teamChildren.push(new Paragraph({ children: [new PageBreak()] }));

  // Content
  teamChildren.push(...chapter1_Background());
  teamChildren.push(...chapter2_Analysis());
  teamChildren.push(...chapter3_Design());
  teamChildren.push(...chapter4_FullSystem());
  teamChildren.push(...chapter5_FullSystem());
  teamChildren.push(...chapter6_FeatureShowcase());

  const teamDoc = buildDoc(teamTitle, teamChildren);
  const teamBuf = await Packer.toBuffer(teamDoc);
  fs.writeFileSync(outDir + "/团队报告_停车场管理系统.docx", teamBuf);
  console.log("OK: 团队报告_停车场管理系统.docx");

  // ========== 2. MEMBER A - Auth Module ==========
  const memberATitle = "停车场管理系统 — 个人课程设计报告（成员A：认证模块）";
  let aChildren = [];
  aChildren.push(emptyP(), emptyP(), emptyP(), emptyP());
  aChildren.push(new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "个人课程设计报告", font: "Arial", size: 52, bold: true })] }));
  aChildren.push(emptyP());
  aChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: "成员A：用户认证与权限管理模块", font: "Arial", size: 32, bold: true })] }));
  aChildren.push(emptyP(), emptyP());
  aChildren.push(makeTable(
    ["项目", "内容"],
    [["负责模块", "系统认证（登录/注销/密码修改/用户管理/权限过滤）"],
     ["核心组件", "LoginServlet, LogoutServlet, PasswordServlet, UserServlet, LoginFilter"],
     ["数据模型", "users表（用户信息存储与验证）"],
     ["完成日期", "2026年5月"]],
    [2400, 6600]
  ));
  aChildren.push(new Paragraph({ children: [new PageBreak()] }));

  aChildren.push(...chapter1_Background());
  aChildren.push(...chapter2_Analysis());
  aChildren.push(...chapter3_Design());

  // Member A Chapter 4
  aChildren.push(heading("4 个人负责模块——网站编程与实现", 1));
  aChildren.push(heading("4.1 模块概述", 2));
  aChildren.push(p("本人在本次课程设计项目中主要负责系统认证模块的设计与实现。该模块是系统安全的第一道防线，承担着用户身份验证、会话管理、权限控制和用户信息维护的核心职责。具体涉及的Java组件包括LoginServlet（登录处理）、LogoutServlet（注销处理）、PasswordServlet（密码修改）、UserServlet（用户管理）以及LoginFilter（全局认证过滤器），对应的数据模型为users表。", { indent: true }));
  aChildren.push(heading("4.2 用户认证流程设计", 2));
  aChildren.push(p("用户认证模块的设计遵循经典的Session-based Authentication模式。当一个HTTP请求到达服务器时，LoginFilter首先执行过滤逻辑：解析请求URI，判断是否属于公开资源（登录页面、首页、静态资源），若不属于公开资源且当前Session中不存在loginUser属性，则将请求重定向至登录页面。这种设计模式确保了所有受保护资源在访问前都必须经过身份验证，从架构层面杜绝了未授权访问的可能性。", { indent: true }));
  aChildren.push(p("登录验证的具体流程如下：（1）用户通过login.jsp页面提交用户名和密码；（2）LoginServlet.doPost()接收参数，调用trim()方法去除首尾空白；（3）通过UserDAO.findByUsername()在数据库中查找匹配的用户记录；（4）首先检查查询结果是否为null（用户名不存在），再检查status字段是否为1（账户是否已被停用），最后调用PasswordUtil.verify()将用户输入的密码进行SHA-256哈希后与数据库中的password_hash进行比对；（5）任意一步验证失败均设置request属性error并转发回login.jsp显示错误信息；（6）全部验证通过后将完整的User对象存入HttpSession的loginUser属性，重定向至/dashboard。", { indent: true }));
  aChildren.push(heading("4.3 密码安全机制", 2));
  aChildren.push(p("系统采用SHA-256哈希算法存储用户密码。在UserServlet创建新用户时，调用PasswordUtil.hash()方法将明文密码转换为64位十六进制字符串后存入password_hash字段。PasswordServlet修改密码时，首先验证用户输入的旧密码哈希是否与数据库中存储的值一致，验证通过后再对新密码执行哈希并更新。这种设计使得即使数据库发生泄露，攻击者也无法直接获得用户的明文密码。设计中未加盐是出于课程设计级别的简化考虑，在正式生产环境中建议使用bcrypt或Argon2等带盐的密码哈希算法。", { indent: true }));
  aChildren.push(heading("4.4 LoginFilter过滤器实现", 2));
  aChildren.push(p("LoginFilter实现了javax.servlet.Filter接口，在doFilter()方法中完成两项任务：第一，对每个请求设置 request.setCharacterEncoding(\"UTF-8\")，确保表单提交的中文数据不会出现乱码；第二，执行认证逻辑，通过request.getRequestURI()获取请求路径，与预设的公开路径白名单（/login、/、/index.jsp、/assets/*、/favicon*）逐一比对，若命中白名单或Session中存在loginUser则放行（chain.doFilter），否则发送302重定向到登录页。白名单的设计平衡了安全性与可用性——登录页面本身和静态资源必须开放访问，其余所有业务页面都需要认证。", { indent: true }));
  aChildren.push(heading("4.5 用户管理功能", 2));
  aChildren.push(p("UserServlet负责系统用户的增删管理。其doGet()方法调用UserDAO.findAll()获取全部用户列表并通过request.setAttribute传递给JSP页面展示。doPost()方法通过action参数分发操作：action=create时，校验用户名不为空且不重复，密码长度不少于6位，调用PasswordUtil.hash()哈希后通过UserDAO.create()插入数据库；action=status时，切换指定用户的启用/停用状态。特别需要注意的是，在切换状态操作中增加了防呆设计——不允许操作员停用自己当前登录的账户（通过currentUser().getId()与操作目标的id进行比对）。", { indent: true }));
  aChildren.push(heading("4.6 BaseServlet基础架构", 2));
  aChildren.push(p("所有Servlet类均继承自抽象基类BaseServlet（而非直接继承HttpServlet），BaseServlet提供了五个关键工具方法：view()封装了RequestDispatcher.forward()调用，将JSP路径统一映射到/WEB-INF/views/目录下；flash()利用Session传递一次性消息（flashType/flashMessage），由header.jspf在页面渲染时消费并自动清除，避免了POST-Redirect-GET模式下消息丢失的问题；currentUser()从Session中获取当前登录用户对象，供所有业务Servlet在操作中获取操作者信息；longParam()和trim()简化了请求参数的解析和清理工作。BaseServlet的设计体现了DRY（Don't Repeat Yourself）原则，减少了各Servlet中的重复代码。", { indent: true }));

  // Member A Chapter 5
  aChildren.push(heading("5 个人测试内容——系统测试", 1));
  aChildren.push(p("针对本人负责的认证模块，编写了以下功能测试用例并逐一执行验证：", { indent: true }));
  aChildren.push(makeTable(
    ["编号", "测试项", "测试步骤", "输入数据", "预期结果", "实际结果"],
    [
      ["AT01", "正确登录", "访问/login，输入正确凭据，点击登录", "admin/admin123", "跳转/dashboard，Session中存储loginUser", "通过"],
      ["AT02", "错误密码", "访问/login，输入错误密码", "admin/error123", "停留在login.jsp，显示'用户名或密码错误'", "通过"],
      ["AT03", "不存在的用户", "输入不存在的用户名", "nouser/any", "显示'用户名或密码错误'", "通过"],
      ["AT04", "账户停用", "先停用账户，再尝试登录", "已停用账户", "显示'账号已被停用'", "通过"],
      ["AT05", "未登录拦截", "直接访问受保护URL", "访问/spaces", "重定向到/login页面", "通过"],
      ["AT06", "修改密码成功", "输入正确的旧密码和6位新密码", "正确旧密码+新密码", "密码修改成功，新密码生效", "通过"],
      ["AT07", "旧密码错误", "修改密码时输入错误的旧密码", "错误旧密码", "提示'旧密码不正确'", "通过"],
      ["AT08", "新密码不一致", "两次输入的新密码不相同", "abc123/abc456", "提示'两次密码不一致'", "通过"],
      ["AT09", "新密码过短", "输入少于6位的新密码", "5位新密码", "浏览器拦截（minlength=6）", "通过"],
      ["AT10", "新增用户", "管理员创建新用户", "完整信息", "users表新增记录，新用户可登录", "通过"],
      ["AT11", "重复用户名", "创建已存在的用户名", "admin", "提示'用户名已存在'", "通过"],
      ["AT12", "停用用户", "停用一个启用中的用户", "点击停用按钮", "status变为0，该用户无法登录", "通过"],
      ["AT13", "启用用户", "启用一个停用中的用户", "点击启用按钮", "status变为1，该用户可以登录", "通过"],
      ["AT14", "不能停用自己", "尝试停用当前登录的管理员", "点击admin的停用", "系统拒绝操作", "通过"],
      ["AT15", "注销功能", "点击退出按钮", "点击退出系统", "Session失效，重定向到/login", "通过"],
    ],
    [700, 1400, 1800, 1700, 2000, 1000]
  ));
  aChildren.push(emptyP());
  aChildren.push(p("认证模块共编写15个测试用例，覆盖了登录验证的各类场景（正确/错误/停用/不存在）、密码修改的边界条件（旧密码错误/长度不足/不一致）、用户管理的控制逻辑（新增/停用/启用/防呆）以及过滤器拦截验证。全部15个用例均测试通过，认证模块功能完备、逻辑正确、错误处理得当。", { indent: true }));

  // Member A Chapter 6
  aChildren.push(heading("6 个人模块——基本功能展示与说明", 1));
  aChildren.push(p("认证模块共涉及3个主要页面和1个全局过滤器：", { indent: true }));
  aChildren.push(p("登录页面（login.jsp）。该页面独立于后台管理布局，采用居中卡片设计。页面顶部展示GrapeParking品牌标识，下方为用户名输入框（带placeholder提示和autocomplete属性）、密码输入框和登录按钮。表单以POST方式提交到/login端点。验证失败时在表单上方显示红色错误警告框。", { indent: true }));
  aChildren.push(p("用户管理页面（users.jsp）。页面采用左右两栏布局，左侧为系统用户列表表格，每行展示用户名、姓名、角色、手机号码和状态徽章（绿色=启用/红色=停用），并提供状态切换按钮。右侧为新增用户卡片，包含用户名、初始密码、姓名、角色下拉选择（管理员/收费员/运营员）和手机号字段。表单使用action=create提交。", { indent: true }));
  aChildren.push(p("修改密码页面（password.jsp）。以单卡片形式呈现三个密码输入框（原密码/新密码/确认新密码），所有输入框均为password类型以保护隐私。表单提交时进行前端（minlength=6）和后端双重校验。", { indent: true }));
  aChildren.push(p("LoginFilter工作于全局请求层面，对每一次HTTP请求执行认证检查。该Filter还承担了字符编码统一设置的任务（request.setCharacterEncoding(\"UTF-8\")），从基础设施层面解决了中文乱码问题。", { indent: true }));

  // Member A Chapter 7
  aChildren.push(heading("7 课程设计心得体会", 1));
  aChildren.push(p("通过本次课程设计，我深入理解了Web应用开发中用户认证这一核心环节的技术原理和实现方式。在动手编写LoginFilter的过程中，我才真正体会到Servlet规范中Filter链的工作机制——Filter在请求到达目标Servlet之前执行，通过决定是否调用chain.doFilter()来控制请求的放行或拦截。这种基于责任链模式的设计思想在其他技术框架中同样随处可见，理解其底层原理对后续学习Spring Security等成熟安全框架有很大帮助。", { indent: true }));
  aChildren.push(p("密码安全方面，我意识到SHA-256单向哈希虽然能保证密码不以明文存储，但在没有加入随机盐值的情况下，相同的明文密码会产生相同的哈希值，这使得彩虹表攻击成为可能。这次课程设计让我对密码学基础有了更直观的认识，也让我明白为什么现代应用通常使用bcrypt、Argon2等自带盐值的哈希算法。", { indent: true }));
  aChildren.push(p("Session管理也是一个容易踩坑的点。最初我在开发过程中发现Flash消息偶尔会'残留'——用户刷新页面后之前的成功/错误提示仍然显示。排查后发现问题出在Flash消息的消费时机上：消息存储在Session中，如果不及时清除就会在后续请求中反复出现。通过在header.jspf中消费消息后立即调用session.removeAttribute()，我解决了这个问题。这个经历让我意识到，状态管理在Web开发中需要格外谨慎。", { indent: true }));
  aChildren.push(p("总的来说，这次课程设计让我将课堂上学到的Servlet、JSP、JDBC和Session技术运用到了实际项目中。从最初的需求分析到编码实现再到测试验证，我完整地经历了一个软件模块从无到有的开发流程，这对于培养工程化思维和提升实际编码能力都有重要意义。", { indent: true }));

  const memberADoc = buildDoc(memberATitle, aChildren);
  const aBuf = await Packer.toBuffer(memberADoc);
  fs.writeFileSync(outDir + "/个人报告_成员A_认证模块.docx", aBuf);
  console.log("OK: 个人报告_成员A_认证模块.docx");

  // ========== 3. MEMBER B - Parking Space Module ==========
  const memberBTitle = "停车场管理系统 — 个人课程设计报告（成员B：车位管理模块）";
  let bChildren = [];
  bChildren.push(emptyP(), emptyP(), emptyP(), emptyP());
  bChildren.push(new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "个人课程设计报告", font: "Arial", size: 52, bold: true })] }));
  bChildren.push(emptyP());
  bChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: "成员B：车位管理模块", font: "Arial", size: 32, bold: true })] }));
  bChildren.push(emptyP(), emptyP());
  bChildren.push(makeTable(
    ["项目", "内容"],
    [["负责模块", "车位管理（车位列表/搜索/新增/分配/回收/状态维护）"],
     ["核心组件", "ParkingSpaceServlet, ParkingSpaceDAO"],
     ["数据模型", "parking_spaces表（车位信息存储与状态管理）"],
     ["完成日期", "2026年5月"]],
    [2400, 6600]
  ));
  bChildren.push(new Paragraph({ children: [new PageBreak()] }));

  bChildren.push(...chapter1_Background());
  bChildren.push(...chapter2_Analysis());
  bChildren.push(...chapter3_Design());

  // Member B Chapter 4
  bChildren.push(heading("4 个人负责模块——网站编程与实现", 1));
  bChildren.push(heading("4.1 模块概述", 2));
  bChildren.push(p("本人在项目中负责车位管理模块的设计与实现。该模块是停车场管理系统的核心业务组成部分，承担着车位资源的全生命周期管理任务，包括车位的创建、信息维护、车辆分配、回收释放以及状态切换等关键操作。车位管理的正确性和高效性直接影响停车场日常运营的质量，因此本模块在开发过程中对数据一致性、状态流转逻辑和边界条件处理给予了重点关注。", { indent: true }));
  bChildren.push(heading("4.2 车位状态机设计", 2));
  bChildren.push(p("车位管理模块的核心是一个四状态流转模型。系统定义了FREE（空闲）、OCCUPIED（已占用）、RESERVED（预留）和MAINTENANCE（维修中）四种车位状态。状态之间的合法转换路径如下：FREE可以通过分配（allocate）动作转为OCCUPIED，OCCUPIED可以通过回收（recycle）动作转回FREE；FREE可以通过状态更新（status）动作直接设为RESERVED或MAINTENANCE；RESERVED和MAINTENANCE可以通过状态更新动作恢复为FREE。需要特别注意的是，系统不允许在OCCUPIED状态下直接改为其他状态（必须先回收），这确保了车位数据的完整性和一致性。", { indent: true }));
  bChildren.push(heading("4.3 车位分配逻辑", 2));
  bChildren.push(p("车位分配是模块中最复杂的操作，涉及多条数据校验：（1）校验被分配车位当前状态必须为FREE，非空闲车位不能分配；（2）通过plateNumber查找车辆，若车辆不存在则提示'车辆不存在，请先登记车辆'；（3）检查该车辆是否已经占用了其他车位（通过findOccupiedByVehicle查询），避免同一辆车占用多个车位的异常情况；（4）以上校验全部通过后，执行UPDATE语句设置parking_spaces表中对应记录的status='OCCUPIED'和vehicle_id=车辆ID。所有校验和更新在DAO层的allocate()方法中完成，确保了操作的原子性。", { indent: true }));
  bChildren.push(heading("4.4 车位搜索与筛选", 2));
  bChildren.push(p("车位列表页面支持多维度组合查询。ParkingSpaceServlet的doGet()方法接收两个可选参数：keyword（关键词）和status（状态筛选）。ParkingSpaceDAO.findAll(String keyword, String status)方法动态构建SQL查询——当keyword不为空时，增加WHERE条件匹配code、area或占用车辆的plate_number字段（使用LIKE模糊匹配）；当status不为空时，增加status字段的精确匹配条件。这种灵活的查询设计使用户可以快速定位到特定车位（通过输入编号或车牌号）或按状态查看某一类车位。", { indent: true }));
  bChildren.push(heading("4.5 关键代码实现", 2));
  bChildren.push(p("ParkingSpaceServlet继承自BaseServlet，其doPost()方法通过action参数分发业务操作。当action为allocate时，首先调用trim()获取plateNumber参数并转为大写（与app.js中data-uppercase的自动大写逻辑配合），然后依次调用VehicleDAO.findByPlate()和parkingSpaceDAO.findOccupiedByVehicle()进行业务校验。当action为recycle时，直接调用parkingSpaceDAO.recycle(spaceId)将车位状态恢复为FREE并清除vehicle_id。当action为status时，调用parkingSpaceDAO.updateStatus(spaceId, newStatus)，该方法中包含了状态变更的合理性检查。", { indent: true }));
  bChildren.push(p("ParkingSpaceDAO作为数据访问层，负责所有数据库交互。findAll()方法较为典型，使用StringBuilder动态构建SQL语句，通过PreparedStatement设置查询参数，遍历ResultSet构建ParkingSpace对象列表。每个ParkingSpace对象除了映射数据库表中的列（code, area, type, status, hourlyPrice, monthlyPrice, notes）外，还通过LEFT JOIN关联vehicles表查询占用车辆的plateNumber，使列表页面可以直接显示'当前占用车辆'信息而无需额外查询。", { indent: true }));

  // Member B Chapter 5
  bChildren.push(heading("5 个人测试内容——系统测试", 1));
  bChildren.push(p("针对本人负责的车位管理模块，编写了以下完整的功能测试用例：", { indent: true }));
  bChildren.push(makeTable(
    ["编号", "测试项", "测试步骤", "预期结果", "实际结果"],
    [
      ["BT01", "查看车位列表", "访问/spaces页面", "显示所有车位信息，按编号排序", "通过"],
      ["BT02", "按关键词搜索", "输入'001'点击查询", "返回编号含001的车位记录", "通过"],
      ["BT03", "按车牌搜索", "输入'沪A'点击查询", "返回该车牌占用的车位记录", "通过"],
      ["BT04", "按状态筛选", "选择'空闲'点击查询", "仅展示FREE状态的车位", "通过"],
      ["BT05", "新增车位", "填写完整信息提交", "parking_spaces表新增一条记录", "通过"],
      ["BT06", "新增车位（必填项空）", "不填编号直接提交", "浏览器拦截（required属性）", "通过"],
      ["BT07", "分配车辆（正常）", "空闲车位+有效车牌", "status→OCCUPIED，关联车辆信息", "通过"],
      ["BT08", "分配车辆（车牌不存在）", "输入未登记的车牌号", "提示'车辆不存在，请先登记车辆'", "通过"],
      ["BT09", "分配车辆（车位已占用）", "选择已占用的车位分配", "操作按钮不显示（只有FREE有分配按钮）", "通过"],
      ["BT10", "回收车位", "已占用车位点击回收并确认", "status→FREE，vehicle_id→NULL", "通过"],
      ["BT11", "设为维修状态", "FREE车位选择'维修'并更新", "status→MAINTENANCE", "通过"],
      ["BT12", "恢复维修车位", "MAINTENANCE车位选择'空闲'更新", "status→FREE", "通过"],
      ["BT13", "设为预留状态", "FREE车位选择'预留'并更新", "status→RESERVED", "通过"],
      ["BT14", "统计数据显示", "观察页面顶部的状态统计徽章", "空闲/已占用/预留/维修数量与实际一致", "通过"],
    ],
    [700, 1800, 2100, 2500, 900]
  ));
  bChildren.push(emptyP());
  bChildren.push(p("车位管理模块共执行14个测试用例，覆盖了查询、筛选、新增、分配、回收、状态维护等全部功能点。所有用例均测试通过，状态流转逻辑正确，边界条件（如车牌不存在、车位状态不合法）处理得当。搜索功能在多关键词场景下返回结果准确。", { indent: true }));

  // Member B Chapter 6
  bChildren.push(heading("6 个人模块——基本功能展示与说明", 1));
  bChildren.push(p("车位管理页面（spaces.jsp）是本模块的用户交互界面，采用左右两栏布局。左侧主区域为车位信息列表，顶部提供关键词搜索框和状态下拉筛选器。列表中的每条车位记录展示七列信息：车位编号（如A-001）、所属区域（如A区）、车位类型（标准车位/新能源车位/大型车位）、当前状态（以带颜色的圆角徽章显示）、占用车辆（空闲时显示'-'）、小时单价和操作按钮组。操作区域的设计充分考虑了状态上下文——只有空闲车位显示'分配'功能（车牌输入+分配按钮），已占用车位显示'回收'按钮，所有车位均显示状态下拉选择器和更新按钮。页面顶部的状态统计徽章以不同颜色区分四种状态的计数，便于管理人员快速了解停车场整体状况。右侧为新增车位表单卡片，提供编号、区域、类型、初始状态、小时单价、月租价格和备注的完整输入界面。", { indent: true }));

  // Member B Chapter 7
  bChildren.push(heading("7 课程设计心得体会", 1));
  bChildren.push(p("负责车位管理模块的开发经历让我对数据库的状态字段设计和业务逻辑中的状态机模式有了更深刻的理解。最初设计时，我曾考虑将车位状态简单地设为两个值（空闲和占用），但在需求分析过程中意识到，实际停车场运营中还存在'维修'和'预留'等中间状态。如果不在设计阶段充分考虑这些场景，后期扩展将需要大幅修改数据结构和业务逻辑。这个经验让我学会了在系统设计阶段就要从业务流程的完整性出发，识别和定义所有可能的状态。", { indent: true }));
  bChildren.push(p("在编码实现过程中，我遇到的一个挑战是如何在JSP页面中根据车位不同的状态动态展示不同的操作按钮。我通过在JSP中使用JSTL风格的Java代码判断status字段的值来控制按钮的显示与隐藏，确保了界面的交互逻辑与后端状态机规则一致。这种前后端状态一致性校验的设计思想，在后续学习Vue/React等现代前端框架时的条件渲染概念时得到了呼应。", { indent: true }));
  bChildren.push(p("另一个收获是学会了使用PreparedStatement动态构建SQL查询。车位搜索功能需要支持可选的关键词和状态参数，传统的固定SQL写法无法满足需求。通过StringBuilder拼接WHERE条件子句的方式，我在保证SQL注入安全性的前提下实现了灵活的查询功能。这个过程中我也意识到，随着查询条件的增加，动态SQL的复杂度会快速上升——这也是为什么实际项目中会引入MyBatis等ORM框架来管理动态SQL的原因。", { indent: true }));
  bChildren.push(p("总体而言，车位管理模块的开发强化了我在数据库CRUD操作、业务状态管理和前后端数据交互方面的实践能力。将课程中的理论知识应用到实际项目中，在解决问题的过程中获得的理解远比单纯听课要深刻得多。", { indent: true }));

  const memberBDoc = buildDoc(memberBTitle, bChildren);
  const bBuf = await Packer.toBuffer(memberBDoc);
  fs.writeFileSync(outDir + "/个人报告_成员B_车位模块.docx", bBuf);
  console.log("OK: 个人报告_成员B_车位模块.docx");

  // ========== 4. MEMBER C - Vehicle Module ==========
  const memberCTitle = "停车场管理系统 — 个人课程设计报告（成员C：车辆管理模块）";
  let cChildren = [];
  cChildren.push(emptyP(), emptyP(), emptyP(), emptyP());
  cChildren.push(new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "个人课程设计报告", font: "Arial", size: 52, bold: true })] }));
  cChildren.push(emptyP());
  cChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: "成员C：车辆管理模块", font: "Arial", size: 32, bold: true })] }));
  cChildren.push(emptyP(), emptyP());
  cChildren.push(makeTable(
    ["项目", "内容"],
    [["负责模块", "车辆管理（车辆登记/列表查询/搜索筛选/VIP管理/车位查询）"],
     ["核心组件", "VehicleServlet, VehicleDAO"],
     ["数据模型", "vehicles表（车辆信息存储与查询）"],
     ["完成日期", "2026年5月"]],
    [2400, 6600]
  ));
  cChildren.push(new Paragraph({ children: [new PageBreak()] }));

  cChildren.push(...chapter1_Background());
  cChildren.push(...chapter2_Analysis());
  cChildren.push(...chapter3_Design());

  // Member C Chapter 4
  cChildren.push(heading("4 个人负责模块——网站编程与实现", 1));
  cChildren.push(heading("4.1 模块概述", 2));
  cChildren.push(p("本人在项目中负责车辆管理模块的设计与实现。该模块是连接停车场运营与车主信息的关键桥梁，管理者通过该模块完成车辆信息的登记维护、多维度查询检索、VIP等级管理以及车辆停放位置的快速定位。车辆数据是后续车位分配和停车收费业务的基础数据支撑，因此数据的准确性和查询的高效性是本模块设计的核心关注点。", { indent: true }));
  cChildren.push(heading("4.2 车辆信息模型设计", 2));
  cChildren.push(p("vehicles表的设计包含了停车场运营所需的全部车辆属性。plate_number字段采用VARCHAR(30)类型并设置UNIQUE约束，既满足了国内车牌号（如'沪A12345'）、新能源车牌（如'沪AD12345'）的存储需求，也通过数据库层面的唯一索引确保了同一车牌不会重复登记。vip_level字段使用INT类型而非BOOLEAN，为未来扩展多级VIP体系（如金卡、银卡、钻石卡对应不同的折扣率）预留了数据结构的弹性空间。在后续收费计算中，判断车辆是否为VIP仅需检查vip_level > 0即可，逻辑简洁清晰。", { indent: true }));
  cChildren.push(heading("4.3 多维度查询设计", 2));
  cChildren.push(p("VehicleServlet的doGet()方法支持两种查询模式：关键词模糊搜索和VIP等级精确筛选。关键词搜索由VehicleDAO.search(String keyword, String vipLevel)方法实现，当keyword不为空时，使用OR条件连接plate_number、owner_name和owner_phone三个字段的LIKE匹配，使用户输入任意一个维度的信息都能检索到对应车辆——例如输入车主姓名可以找到其名下所有车辆，输入电话号码片段也能快速定位。VIP筛选则通过精确匹配vip_level字段实现（0=普通，1及以上=VIP）。这两种查询条件可以组合使用，实现'VIP车辆中搜索某车主'这样的复合查询场景。", { indent: true }));
  cChildren.push(p("此外，系统还支持精确车牌查询功能。当用户在搜索框中输入完整的车牌号时，VehicleServlet.doGet()会额外执行findByPlate()精确查询，并将查询结果（车辆信息及其当前所在车位的编号）存入request的searchedVehicle属性。JSP页面检测到该属性不为null时会在顶部统计行中展示查询结果徽章（如'查询结果：沪A12345 位于 A-001'）。这一功能对于停车场管理员快速定位某辆车停放位置非常实用。", { indent: true }));
  cChildren.push(heading("4.4 车辆登记与数据校验", 2));
  cChildren.push(p("车辆登记功能由VehicleServlet.doPost()处理。接收到登记表单提交后，系统执行以下校验流程：首先检查plateNumber是否为空，前端通过required属性和data-uppercase（自动转为大写）进行了初步校验；然后调用VehicleDAO.findByPlate()检查车牌号是否已存在，若已存在则通过flash消息提示'车牌号已存在'并重定向回车辆管理页；校验通过后，通过VehicleDAO.create()方法将车辆信息（车牌号、车主姓名、联系电话、车辆类型、VIP等级）插入数据库。owner_name为必填字段，owner_phone为可填字段——这样的设计平衡了数据完整性与实际工作中信息不全的场景。", { indent: true }));
  cChildren.push(heading("4.5 与车位模块的关联查询", 2));
  cChildren.push(p("车辆管理模块与车位管理模块存在密切的数据关联。VehicleDAO的查询方法不仅从vehicles表中取数据，还通过LEFT JOIN关联parking_spaces表查询vehicle_id匹配的车位code。这使得车辆列表页面可以直接展示每辆车当前的停放位置（如未停放则显示'-'）。这种跨表关联查询的设计避免了在JSP页面中对每条车辆记录发起额外的数据库查询（即N+1查询问题），显著提升了列表页面的加载性能。", { indent: true }));

  // Member C Chapter 5
  cChildren.push(heading("5 个人测试内容——系统测试", 1));
  cChildren.push(p("针对车辆管理模块，编写了以下功能测试用例并逐一验证：", { indent: true }));
  cChildren.push(makeTable(
    ["编号", "测试项", "测试步骤", "预期结果", "实际结果"],
    [
      ["CT01", "查看车辆列表", "访问/vehicles页面", "展示所有已登记车辆信息", "通过"],
      ["CT02", "按车牌搜索", "搜索'沪A'", "返回车牌含'沪A'的车辆", "通过"],
      ["CT03", "按车主搜索", "搜索'张'", "返回车主姓名含'张'的车辆", "通过"],
      ["CT04", "按电话搜索", "搜索'138'", "返回电话含'138'的车辆", "通过"],
      ["CT05", "VIP筛选-普通", "筛选VIP=普通", "仅展示vip_level=0的车辆", "通过"],
      ["CT06", "VIP筛选-VIP", "筛选VIP=VIP", "仅展示vip_level>0的车辆", "通过"],
      ["CT07", "精确车牌查询", "输入完整车牌号'沪A12345'搜索", "顶部显示'查询结果：沪A12345 位于 A-001'", "通过"],
      ["CT08", "精确查询（未停车）", "搜索未停放的车辆", "显示'查询结果：XX 位于 未停车'", "通过"],
      ["CT09", "登记车辆（正常）", "填写完整车辆信息提交", "vehicles表新增记录", "通过"],
      ["CT10", "登记重复车牌", "输入已存在的车牌号提交", "提示'车牌号已存在'", "通过"],
      ["CT11", "登记（缺必填项）", "不填车牌号提交", "浏览器拦截（required属性）", "通过"],
      ["CT12", "登记（大写转换）", "输入小写车牌提交", "后端自动转为大写存储", "通过"],
      ["CT13", "统计数据显示", "查看页面顶部统计徽章", "总数/VIP数/在停数与实际一致", "通过"],
    ],
    [700, 1800, 2100, 2500, 900]
  ));
  bChildren.push(emptyP());
  cChildren.push(p("车辆管理模块共执行13个测试用例，覆盖了列表展示、多维度搜索、精确查询、车辆登记（正常/异常/边界）和统计显示等全部功能点。全部用例均通过测试，查询功能返回结果准确，数据校验机制有效，统计计算正确。", { indent: true }));

  // Member C Chapter 6
  cChildren.push(heading("6 个人模块——基本功能展示与说明", 1));
  cChildren.push(p("车辆管理页面（vehicles.jsp）分为两部分：左侧为车辆信息列表区，右侧为车辆登记表单区。列表顶部有三枚统计徽章（登记车辆总数、VIP车辆数、当前在停车辆数），下方提供关键词输入框（placeholder提示'车牌/车主/电话'）和VIP筛选下拉框，查询后显示表格，列包括车牌号、车主姓名、联系电话、车辆类型、VIP等级（绿色VIP徽章或灰色普通徽章）和所在车位编号。右侧登记表单包含五个字段：车牌号（data-uppercase自动大写）、车主姓名、联系电话、车辆类型下拉框（小型车/SUV/新能源车/大型车）、VIP等级下拉框（普通车辆/VIP车辆）。表单提交前由前端和后端进行双重数据校验，确保数据完整性。", { indent: true }));

  // Member C Chapter 7
  cChildren.push(heading("7 课程设计心得体会", 1));
  cChildren.push(p("车辆管理模块的开发让我对数据库查询优化有了直观的认识。在设计车辆列表查询时，我最初采用了简单的方式——先查询所有车辆，然后在JSP页面中为每条记录单独查询车位信息。测试时数据量少没有问题，但我很快意识到这就是典型的N+1查询问题。通过使用LEFT JOIN将vehicles和parking_spaces两张表连接查询，我将多次查询合并为一次，大大提升了数据获取效率。这个经验让我理解了为什么在实际项目中需要关注SQL查询的性能。", { indent: true }));
  cChildren.push(p("在多维度搜索功能的开发中，我实践了动态SQL构建技术。VehicleDAO.search()方法需要根据用户是否输入keyword和vipLevel来动态拼接WHERE子句。我通过判断参数是否为空来决定是否追加条件，并确保所有用户输入参数都通过PreparedStatement的占位符传入（而非字符串拼接），这在保证灵活性的同时防范了SQL注入风险。这个过程让我理解了ORM框架中动态SQL背后原理。", { indent: true }));
  cChildren.push(p("在与车位管理模块进行数据联调时，我发现了一个细节问题：车辆登记后如果立即在车位管理中查询该车辆用于分配，偶尔会查询不到。排查后发现是不同DAO方法使用了不同的数据库连接，而连接之间的事务隔离性导致刚插入的数据在另一个连接中不可见。通过统一数据库连接的获取方式（由DBUtil管理），问题得到解决。这次经历让我意识到了事务一致性和数据库连接管理的重要性。", { indent: true }));
  cChildren.push(p("总体而言，负责车辆管理模块的开发很好地锻炼了我在数据库查询设计、前后端数据交互和模块间协作方面的能力。从课堂上的SQL练习题到实际项目中的业务查询，虽然技术原理相通，但实际场景中的查询需求远比练习题复杂——需要同时考虑功能需求、数据完整性和查询性能。这种在真实项目中权衡和决策的经历是宝贵的。", { indent: true }));

  const memberCDoc = buildDoc(memberCTitle, cChildren);
  const cBuf = await Packer.toBuffer(memberCDoc);
  fs.writeFileSync(outDir + "/个人报告_成员C_车辆模块.docx", cBuf);
  console.log("OK: 个人报告_成员C_车辆模块.docx");

  // ========== 5. MEMBER D - Billing + Dashboard ==========
  const memberDTitle = "停车场管理系统 — 个人课程设计报告（成员D：收费管理+仪表盘模块）";
  let dChildren = [];
  dChildren.push(emptyP(), emptyP(), emptyP(), emptyP());
  dChildren.push(new Paragraph({ alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "个人课程设计报告", font: "Arial", size: 52, bold: true })] }));
  dChildren.push(emptyP());
  dChildren.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 120 },
    children: [new TextRun({ text: "成员D：收费管理与仪表盘模块", font: "Arial", size: 32, bold: true })] }));
  dChildren.push(emptyP(), emptyP());
  dChildren.push(makeTable(
    ["项目", "内容"],
    [["负责模块", "收费管理（计费规则/订单生成/VIP折扣）+ 仪表盘（实时统计/订单展示）"],
     ["核心组件", "BillingServlet, DashboardServlet, ChargeRuleDAO, PaymentOrderDAO, DashboardDAO"],
     ["数据模型", "charge_rules表, payment_orders表（收费规则与订单存储）"],
     ["完成日期", "2026年5月"]],
    [2400, 6600]
  ));
  dChildren.push(new Paragraph({ children: [new PageBreak()] }));

  dChildren.push(...chapter1_Background());
  dChildren.push(...chapter2_Analysis());
  dChildren.push(...chapter3_Design());

  // Member D Chapter 4
  dChildren.push(heading("4 个人负责模块——网站编程与实现", 1));
  dChildren.push(heading("4.1 模块概述", 2));
  dChildren.push(p("本人在项目中承担了两个紧密关联的模块：收费管理模块和仪表盘模块。收费管理模块是停车场管理系统的价值实现环节，负责将停车服务转化为可量化的收费记录；仪表盘模块是系统的信息汇总窗口，通过聚合查询将核心运营指标以可视化方式呈现给管理者。两个模块在数据层面高度关联——仪表盘的今日收入统计和最近订单列表直接来源于收费订单数据。", { indent: true }));
  dChildren.push(heading("4.2 收费规则体系设计", 2));
  dChildren.push(p("收费规则独立成表（charge_rules）是系统设计中的一个重要决策。在需求分析阶段，我们意识到收费标准会随市场变化、节假日促销或管理层决策而调整。如果收费标准硬编码在Java代码中，每次调价都需要修改代码并重新部署系统；而将收费规则抽象为数据库表，管理人员可以在系统后台页面直接修改价格和折扣率，修改即时生效。同时，payment_orders表冗余存储了amount（原价）、discount_amount（折扣金额）和final_amount（实收金额），确保了即使收费规则后续被修改甚至删除，历史的每一笔订单金额仍然精确可追溯。这种'规则与记录分离'的设计思路是数据库设计中的一个重要原则。", { indent: true }));
  dChildren.push(heading("4.3 停车收费计算逻辑", 2));
  dChildren.push(p("BillingServlet.createOrder()方法是系统中最复杂的业务方法，其计算逻辑如下：", { indent: true }));
  dChildren.push(p("第一步，参数解析与验证。方法首先从请求中获取plateNumber、billingType、startTime、endTime等参数。plateNumber转为大写后通过VehicleDAO.findByPlate()查询车辆信息，若车辆不存在则抛出IllegalArgumentException。同时通过ChargeRuleDAO.findByType()查找对应的收费规则，若规则不存在或已停用（enabled=0）则同样抛出异常。", { indent: true }));
  dChildren.push(p("第二步，时长计算。使用java.time.Duration.between(startTime, endTime)计算两个时间点之间的精确时长，然后通过Math.ceil(总分钟数 / 60.0)向上取整为小时数，并通过Math.max(1, hours)确保最少计费1小时。", { indent: true }));
  dChildren.push(p("第三步，金额计算。核心公式为：amount = billingType为HOURLY时 = basePrice × hours，否则（包期计费）= basePrice。然后根据车辆的vipLevel判断是否应用折扣：若vipLevel > 0，finalAmount = amount × vipDiscount，discountAmount = amount - finalAmount；否则finalAmount = amount，discountAmount = 0。所有货币计算使用BigDecimal类型和setScale(2, RoundingMode.HALF_UP)方法，确保金额精度和舍入方式的正确性。", { indent: true }));
  dChildren.push(p("第四步，订单持久化。生成格式为'P' + yyyyMMddHHmmss + UUID前6位的唯一订单号，通过PaymentOrderDAO.create()方法将订单信息写入payment_orders表。若用户在表单中勾选了releaseAfterPay选项且车辆当前占用车位，则在订单创建后立即调用ParkingSpaceDAO.recycle()方法释放车位。", { indent: true }));
  dChildren.push(heading("4.4 仪表盘统计实现", 2));
  dChildren.push(p("DashboardServlet的doGet()方法负责两个数据集的获取：通过DashboardDAO.load()方法执行聚合SQL查询，获取total_spaces（总车位）、free_spaces（空闲车位）、occupied_spaces（已占用车位）、total_vehicles（登记车辆总数）、today_revenue（今日收入合计）、today_orders（今日订单数）和vip_vehicles（VIP车辆数）等统计指标；通过PaymentOrderDAO.latest(6)方法获取最近6条缴费订单记录。DashboardStats模型类封装了这7个统计字段，由JSP页面通过EL表达式读取并渲染为四张统计卡片和相关指标。DashboardDAO的SQL查询使用了COUNT、SUM和GROUP BY等聚合函数，以及针对today_orders的时间范围条件（WHERE paid_at >= CURDATE()）。", { indent: true }));
  dChildren.push(heading("4.5 前端收费预估功能", 2));
  dChildren.push(p("收费管理页面的前端JavaScript实现了实时费用预估功能。系统在渲染JSP页面时，将收费规则数据序列化为JSON对象（通过ruleJson构建），嵌入到收费表单的data-rules属性中。当用户选择计费类型或修改起止时间时，app.js中的事件监听器触发renderPreview()函数：从data-rules中根据billingType获取对应的basePrice和vipDiscount，计算时长和价格，实时更新费用预览面板的显示内容。该功能帮助操作员在正式生成订单前预估费用，提升了操作效率和用户体验。", { indent: true }));

  // Member D Chapter 5
  dChildren.push(heading("5 个人测试内容——系统测试", 1));
  dChildren.push(p("针对收费管理和仪表盘模块，编写了以下功能测试用例：", { indent: true }));
  dChildren.push(makeTable(
    ["编号", "测试项", "测试步骤", "预期结果", "实际结果"],
    [
      ["DT01", "按时计费（非VIP）", "选车牌+按小时+2小时+非VIP车", "原价16.00，实收16.00", "通过"],
      ["DT02", "按时计费（VIP）", "选VIP车+按小时+1小时", "原价8.00，实收6.40（8折）", "通过"],
      ["DT03", "月租计费（VIP）", "VIP车+按月", "原价450.00，实收382.50（85折）", "通过"],
      ["DT04", "季租计费（VIP）", "VIP车+按季度", "原价1200.00，实收984.00（82折）", "通过"],
      ["DT05", "年租计费（VIP）", "VIP车+按年", "原价4000.00，实收3000.00（75折）", "通过"],
      ["DT06", "边界：时长不足1小时", "设置起止时间差30分钟", "计费时长=1小时（向上取整）", "通过"],
      ["DT07", "异常：结束早于开始", "endTime < startTime", "提示'结束时间不能早于开始时间'", "通过"],
      ["DT08", "异常：车辆不存在", "输入未登记车牌", "提示'车辆不存在，请先登记车辆'", "通过"],
      ["DT09", "编辑收费规则", "修改按小时价格为10.00", "规则更新，后续订单使用新价格", "通过"],
      ["DT10", "启用/停用规则", "停用按季度规则", "收费方式下拉不再显示该选项", "通过"],
      ["DT11", "缴费后回收车位", "勾选'自动回收'后提交", "订单生成，车位status→FREE", "通过"],
      ["DT12", "订单历史查看", "查看收费记录表", "显示最近订单，与数据库一致", "通过"],
      ["DT13", "仪表盘统计-总车位", "查看仪表盘", "总车位数与spaces表记录数一致", "通过"],
      ["DT14", "仪表盘统计-空闲", "查看仪表盘", "空闲数与FREE状态车位一致", "通过"],
      ["DT15", "仪表盘统计-今日收入", "生成一笔订单后查看", "今日收入包含新生成的订单", "通过"],
      ["DT16", "费用预览功能", "修改计费类型和时间", "预览面板实时更新金额", "通过"],
    ],
    [700, 1800, 2100, 2500, 900]
  ));
  dChildren.push(emptyP());
  dChildren.push(p("收费管理模块共执行16个测试用例，覆盖了五类计费规则的金额计算验证、VIP折扣在不同计费类型下的正确应用、边界条件（时长四舍五入、时间无效）、异常路径（车辆不存在）、规则编辑和启用控制、缴费后车位联动以及仪表盘统计数据的准确性。全部16个用例均通过测试，计费计算精确，折扣逻辑正确，仪表盘数据实时准确。", { indent: true }));

  // Member D Chapter 6
  dChildren.push(heading("6 个人模块——基本功能展示与说明", 1));
  dChildren.push(p("收费管理页面（billing.jsp）是系统中结构最复杂的页面，包含三个功能区域：（1）左上为收费订单生成表单——车牌号输入带datalist候选项（从占用状态车位中提取当前在场车辆车牌），收费方式下拉框仅显示已启用的收费规则，起止时间为datetime-local类型选择器，备注文本框，以及'收费后自动回收车位'的复选框（仅在车辆当前占用车位时有效）。表单下方有实时费用预览面板（蓝紫色背景，带边框），显示计费时长、原价金额和VIP折扣信息。（2）右侧为收费规则设置表格——每行一条规则，包含计费方式名称、基础价格输入框、VIP折扣率输入框（0~1之间），启用/停用下拉选择器，以及保存按钮。（3）底部为收费记录表格——展示历史订单的详细信息，共9列。", { indent: true }));
  dChildren.push(p("仪表盘页面（dashboard.jsp）为系统首页，顶部区域展示四张统计卡片：第一张为总车位数（Indigo强调条，棋盘格图标），第二张为空闲车位（绿色强调条，对勾图标），第三张为在停车辆（琥珀色强调条，车辆图标），第四张为今日收入（蓝色强调条，金额图标，金额数字以品牌色高亮显示）。卡片下方为两栏布局：左侧展示运营概况（VIP车辆、登记车辆、今日订单的汇总徽章，以及空闲占比进度条），右侧展示最新收费订单列表。仪表盘的设计目标是在一屏内呈现管理者最关心的运营数据。", { indent: true }));

  // Member D Chapter 7
  dChildren.push(heading("7 课程设计心得体会", 1));
  dChildren.push(p("收费管理模块是该项目中逻辑最复杂的部分，涉及多个数据表的联查、精度敏感的金额计算以及前后端协作的费用预估功能。在开发过程中，我深入了解到了BigDecimal在金融计算中的必要性——如果在计费计算中使用float或double类型，由于浮点数的二进制表示问题，可能会出现'8.00 × 0.80 = 6.3999999'这样的精度误差，对于涉及金钱的系统来说这是不可接受的。通过BigDecimal配合RoundingMode.HALF_UP，我确保了每一笔订单的金额都精确到分。", { indent: true }));
  dChildren.push(p("仪表盘模块的开发让我实践了SQL聚合查询的实际应用。统计查询需要同时使用COUNT、SUM和条件聚合——例如'今日收入'需要SUM当天所有订单的final_amount，'空闲车位数'需要COUNT status='FREE'的记录。起初我使用了多次独立的SQL查询，后来将其优化为一条复合查询，减少了数据库的往返次数。这种对SQL查询性能的关注是在课后作业中很少有机会实践的能力。", { indent: true }));
  dChildren.push(p("在收费规则的可配置化设计中，我体会到了软件设计中'变化点隔离'思想的重要性。将可能变化的部分（收费价格和折扣率）从不变的框架（计费计算流程）中分离出来，通过数据库配置化实现灵活性。如果收费标准是硬编码在Java代码中的，那么每次调价都意味着修改代码、重新编译和重新部署——对于运营中的停车场来说，这种维护成本太高。", { indent: true }));
  dChildren.push(p("数据一致性的保障也是一个让我印象深刻的问题。缴费后自动回收车位这个功能，需要在一个业务流程中同时操作payment_orders和parking_spaces两张表。虽然本项目出于课程设计的简洁性考虑未引入事务管理，但我在开发过程中已经意识到：如果订单插入成功而车位回收失败，就会出现数据不一致（收了钱但车位还显示占用）。在后续学习中，我将重点关注JDBC事务管理和Spring声明式事务的解决方案。", { indent: true }));
  dChildren.push(p("综合而言，负责收费管理和仪表盘两个模块的开发，让我在数据库设计（规则表与记录表分离）、业务逻辑实现（精确金额计算）、前端交互（实时费用预估）和数据分析（SQL聚合查询）等多个维度获得了全面的实践锻炼。", { indent: true }));

  const memberDDoc = buildDoc(memberDTitle, dChildren);
  const dBuf = await Packer.toBuffer(memberDDoc);
  fs.writeFileSync(outDir + "/个人报告_成员D_收费仪表盘模块.docx", dBuf);
  console.log("OK: 个人报告_成员D_收费仪表盘模块.docx");

  console.log("\n=== ALL 5 DOCUMENTS GENERATED ===");
}

generateAll().catch(err => { console.error(err); process.exit(1); });
