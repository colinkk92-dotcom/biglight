# 企服工作台 · 部署说明（Cloudflare Pages，免费）

> 这个目录是"真正能跑"的工作台骨架：前端 + 飞书 API 代理。
> 数据来自你飞书的「价格主表」，密钥放 Cloudflare 环境变量（不进代码）。

## 为什么用 Cloudflare Pages

- 免费额度足够内部用；静态前端 + Serverless 函数一起托管，不用买服务器。
- 全球可访问（中国/印尼都能开），可绑你 `lemoconsult.com` 的子域名，无需备案。

## 目录结构

```
app/
├── functions/api/prices.js   ← 飞书 API 代理（读价格主表）
├── public/                   ← 前端工作台（待接：把原型的写死数据换成 fetch /api/prices）
└── README-部署.md            ← 本文件
```

## 一、先准备（你）

1. 建好飞书自建应用，拿到 **App ID / App Secret**，并给它「多维表格读写」权限。
2. 建好飞书多维表格，把应用加为该表**可编辑协作者**。
3. 取两个 ID（从多维表格网址里看）：
   - 网址形如 `https://xxx.feishu.cn/base/{APP_TOKEN}?table={TABLE_ID}&view=...`
   - `APP_TOKEN` = `/base/` 后面那串　→ 填 `FEISHU_APP_TOKEN`
   - `TABLE_ID` = `table=` 后面那串（价格主表）→ 填 `FEISHU_PRICE_TABLE_ID`

## 二、部署到 Cloudflare（一次性）

1. 注册免费 Cloudflare 账号 → 进 **Workers & Pages** → **Create** → **Pages** → 连接这个 Git 仓库（或直接上传 `app/` 目录）。
2. 构建设置：无需构建命令；**输出目录填 `public`**（函数目录 `functions/` 会被自动识别）。
3. 在 Pages 项目 → **Settings → Environment variables** 添加 4 个变量（加密保存）：
   | 变量 | 值 |
   |---|---|
   | `FEISHU_APP_ID` | 你的 App ID |
   | `FEISHU_APP_SECRET` | 你的 App Secret |
   | `FEISHU_APP_TOKEN` | 多维表格 app_token |
   | `FEISHU_PRICE_TABLE_ID` | 价格主表 table_id |
4. 部署完成后访问 `https://<项目名>.pages.dev/api/prices`，能看到返回 JSON 价格数据就成功了。

## 三、绑定你的域名（可选，免费）

- Pages 项目 → **Custom domains** → 添加 `crm.lemoconsult.com` → 按提示在 `lemoconsult.com` 的 DNS 加一条 CNAME。

## 四、访问控制（内部用）

- 用 Cloudflare Access（免费版支持少量用户）或前端加一个简单密码，只让你和 Nancy 进。

## 待办（我接下来做）

- [ ] 把原型 `企业服务工作台.html` 的写死数据，改成开页时 `fetch('/api/prices')` 拉飞书真实数据（拉不到时回退到示例数据，保证页面不空）。
- [ ] 加 `/api/quote`：把生成的报价单写回飞书「报价单表」。
- [ ] 加 `/api/customers`：看板读写飞书「客户表」。
- [ ] 一键导出「Lark 格式」给 DBP。
