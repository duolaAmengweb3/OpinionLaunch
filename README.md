# OpinionLaunch

> Token Launch Intelligence Platform  
> 基于 Opinion 预测市场的代币发行情报平台

![OpinionLaunch](./logoduolai.png)

---

## 🚀 项目简介

OpinionLaunch 是一个**发币/空投预测聚合工具**，通过抓取 Opinion Protocol 上的预测市场数据，帮助用户：

- 追踪热门项目的发币概率
- 了解市场对 FDV（完全稀释估值）的预期
- 规划空投策略，优化时间投入

**核心价值**：用真实的市场交易数据替代 KOL 的主观判断，让你的决策有据可依。

---

## ✨ 功能特性

### 📊 Dashboard（仪表盘）

首页展示所有发币相关的预测市场：

- **热门发币预测**：概率 > 50% 的高热度市场
- **统计概览**：活跃市场数量、总交易量、有效数据数
- **市场卡片**：每个市场显示概率、交易量、类别、最高概率选项
- **实时缓存**：首次加载后缓存数据，后续访问秒开

### 📅 Calendar（发币日历）

按时间轴展示所有带到期日的市场：

- **月份分组**：清晰的时间线视图
- **关键节点**：一眼看到哪些项目快到期
- **概率标注**：每个事件都标注当前概率
- **快速跳转**：点击直达项目详情

### 📁 Projects（项目库）

表格视图展示所有市场：

- **搜索功能**：快速查找特定项目
- **分类筛选**：L1/L2、DeFi、Infra、GameFi、Meme、TradFi
- **排序支持**：按交易量、概率排序
- **详情入口**：查看完整市场信息

### � FDV Tracker（估值追踪）

专门追踪 FDV 相关的预测市场：

- **估值分布图**：可视化展示市场对不同估值区间的概率判断
- **横向对比**：多个项目的 FDV 预期一目了然
- **交易量参考**：高交易量 = 高可信度

### 🐋 Whale Radar（巨鲸雷达）

追踪大资金动向：

- **高交易量市场**：找到资金活跃的市场
- **买卖方向**：判断聪明钱的倾向
- **实时更新**：发现市场异动

### 📋 Project Detail（项目详情）

单个市场的完整信息：

- **概率分布**：多选市场的各选项概率对比
- **交易数据**：总交易量、截止日期
- **直接交易**：一键跳转 Opinion 进行交易

---

## 🛠️ 技术栈

### 前端
- **Next.js 16** (App Router)
- **TypeScript**
- **Tailwind CSS v4**
- **Lucide Icons**

### 后端
- **Python FastAPI**
- **Opinion CLOB SDK**
- **内存缓存**（5分钟 TTL）

### 数据源
- **Opinion Protocol** - 所有数据来自真实的预测市场交易

---

## 🚀 快速开始

### 环境要求
- Node.js 18+
- Python 3.10+
- npm 或 yarn

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/your-username/opinionlaunch.git
cd opinionlaunch/launchradar

# 2. 安装后端依赖
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 3. 启动后端
uvicorn app.main:app --host 0.0.0.0 --port 8000 &

# 4. 安装前端依赖
cd ../frontend
npm install

# 5. 启动前端
npm run dev
```

### 访问地址
- 前端：http://localhost:3000
- 后端 API：http://localhost:8000

---

## � 项目结构

```
opinionlaunch/
├── launchradar/
│   ├── frontend/           # Next.js 前端
│   │   ├── app/            # 页面路由
│   │   │   ├── page.tsx         # Dashboard
│   │   │   ├── calendar/        # 发币日历
│   │   │   ├── projects/        # 项目库
│   │   │   ├── fdv/             # FDV 追踪
│   │   │   └── whales/          # 巨鲸雷达
│   │   ├── types/          # TypeScript 类型
│   │   ├── lib/            # 工具函数
│   │   └── public/         # 静态资源
│   │
│   └── backend/            # FastAPI 后端
│       └── app/
│           ├── main.py          # 入口
│           ├── config.py        # 配置
│           ├── services/        # 业务逻辑
│           └── routes/          # API 路由
│
└── docs/                   # 文档
    └── product-design.md   # 产品设计文档
```

---

## � API 接口

| 端点 | 描述 |
|------|------|
| `GET /api/markets/` | 获取所有发币相关市场（带缓存） |
| `GET /api/markets/refresh` | 强制刷新缓存 |
| `GET /api/markets/{id}` | 获取单个市场详情 |

---

## 📊 数据说明

### 筛选逻辑
只展示符合以下条件的市场：
1. 包含发币相关关键词（token, launch, airdrop, TGE, FDV, IPO 等）
2. 状态为活跃（未结束、未到期）
3. 有有效的价格数据

### 概率计算
- **二元市场**：直接使用 YES 代币价格
- **多选市场**：调用 `get_categorical_market` 获取各选项价格，取最高值

### 缓存策略
- 首次访问：完整获取所有价格（约 1 分钟）
- 后续访问：返回缓存数据（毫秒级）
- 自动刷新：5 分钟 TTL
- 手动刷新：点击"刷新数据"按钮

---

## 🎨 UI 设计

- **深色主题**：护眼、专业
- **玻璃态卡片**：现代感强
- **渐变配色**：蓝紫粉渐变
- **动态效果**：悬浮发光、淡入动画
- **概率着色**：绿色 ≥70%、黄色 40-70%、红色 <40%

---

## 📝 License

MIT

---

## 🙏 致谢

- [Opinion Protocol](https://opinion.trade) - 数据来源
- [Next.js](https://nextjs.org) - 前端框架
- [FastAPI](https://fastapi.tiangolo.com) - 后端框架
