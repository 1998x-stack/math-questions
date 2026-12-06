<div align="center">

# Math Questions · 数学练习题库

**从纸面习题到可交互、自评估、可持续扩展的数学训练。**

![Static HTML](https://img.shields.io/badge/HTML-standalone-E34F26)
![Language](https://img.shields.io/badge/language-简体中文-blue)
![Question sets](https://img.shields.io/badge/sets-4-16805b)
![Questions](https://img.shields.io/badge/questions-75-16805b)

[练习目录](index.html) · [题库清单](catalog.json) · [贡献与扩展规范](AGENTS.md) · [题库生产 Skill](.pi/skills/math-quiz-authoring/SKILL.md)

</div>

## 项目简介

Math Questions 面向学生、教师与课程设计者，提供无需安装、支持离线运行的单页数学练习。题库按学段、年级、课程版本和知识专题分层，既适合日常专项练习，也适合限时测验与课后复盘。

每份练习为独立 HTML：四选一、单题提交、进度条、倒计时、统一交卷、自动评分、逐题解析与错题筛选。提交后不能返回前题；考试结束前不显示正确答案。

## 练习目录

| 学段 / 类型 | 练习 | 题数 | 限时 | 入口 |
|---|---|---:|---:|---|
| 小学 / 五年级下 / 上海沪教版 | 数与代数 · 概念辨析 | 20 | 15 分钟 | [HTML](questions/primary/grade-05/shanghai-hujiao/2023-2024/semester-2/final-prediction/01-number-algebra.html) |
| 小学 / 五年级下 / 上海沪教版 | 计算能力 · 专项训练 | 20 | 20 分钟 | [HTML](questions/primary/grade-05/shanghai-hujiao/2023-2024/semester-2/final-prediction/02-computation.html) |
| 小学 / 五年级下 / 上海沪教版 | 几何与应用 · 综合训练 | 20 | 25 分钟 | [HTML](questions/primary/grade-05/shanghai-hujiao/2023-2024/semester-2/final-prediction/03-geometry-applications.html) |
| 跨年级 / 数学拓展 | 累乘符号 · 专项练习 | 15 | 12 分钟 | [HTML](questions/topics/sequences/product-notation/01-practice.html) |

当前收录 4 套、75 题。上海系列 60 题由用户提供的五年级下学期预测卷拆分改编；累乘专题为独立练习，不属于该预测卷。

> GitHub 的文件预览不是运行中的网页。下载 HTML 后在浏览器打开，或按下文启用 GitHub Pages。

## 使用方式

- **学生：**选择专题 → 开始计时 → 每题选择一个答案并提交 → 完成或超时交卷 → 查看成绩及错题。
- **教师：**按训练目标选择练习，分发独立 HTML；无需账号、无需后端。
- **开发者：**克隆仓库，在本地启动静态服务器：

```bash
git clone https://github.com/1998x-stack/math-questions.git
cd math-questions
python3 -m http.server 8000
# 打开 http://localhost:8000/
```

也可以直接双击 index.html 或各练习文件。答题状态保存在浏览器本地；不同练习具有独立状态键。浏览器隐私设置可能限制存储。

## 目录设计

```text
math-questions/
├── README.md                 # 项目说明与快速入口
├── AGENTS.md                 # 教师、开发者与自动化代理的扩展契约
├── catalog.json              # 机器可读的练习清单
├── index.html                # 静态导航首页
├── .nojekyll                 # 静态资源按原样提供
└── questions/
    ├── primary/
    │   └── grade-05/
    │       └── shanghai-hujiao/
    │           └── 2023-2024/semester-2/final-prediction/
    │               ├── 01-number-algebra.html
    │               ├── 02-computation.html
    │               └── 03-geometry-applications.html
    └── topics/
        └── sequences/product-notation/
            └── 01-practice.html
```

未来可按相同规则新增 primary、middle、high 等学段，或在 topics 下新增跨年级专题。未收录的学段不创建空壳目录。

## 内容与工程原则

1. 原题、改编题和原创题应明确区分；保留可追溯来源与原题号（如有）。
2. 四个选项互异，唯一正确答案，计算、单位、图形及解析逐题复核。
3. 每套页面可独立运行；不依赖 CDN、账户或私有服务。
4. 一次提交即锁定答案，使用截止时间而非仅依赖计时器递减；超时统一交卷。
5. 新增练习时同步更新 catalog.json、README 和首页，检查路径、计时、题数及独立存储键。
6. 题库以学习为目的，不宣称具备服务端防作弊能力。

## GitHub Pages

仓库根目录已按静态网站组织。仓库管理员可进入 **Settings → Pages → Build and deployment → Deploy from a branch**，选择 `main` 和 `/ (root)` 后保存。部署成功后，预期站点为 https://1998x-stack.github.io/math-questions/ 。未确认部署成功前，该网址仅为预期地址。

## 自动化题库生产 Skill

仓库内置 [math-quiz-authoring](.pi/skills/math-quiz-authoring/SKILL.md)：从源题提取、数学审校、分类、结构化输入到独立 HTML 渲染与发布检查。包含可复用模板、JSON Schema、原创输入样例及 Python 标准库生成脚本。新增试卷先遵循 AGENTS.md；既有成品无需迁移。生成脚本只执行结构校验及渲染，不等同数学审校或浏览器验收。

## V1.1 · 结构化题库

已将全部 75 道历史习题无损迁移为 [结构化 JSON 镜像](bank/README.md)，保留四份原 HTML、原题序、答案、公式及八张内嵌图。catalog.json 的 data_path 可用于机器检索；通过 `node scripts/question-bank.mjs --check` 校验镜像与 HTML 一致。当前仍以原 HTML 为运行时来源；下一阶段再进行数据驱动生成和 CI。

## 路线图

- [x] 首批小学五年级专题与累乘符号专项
- [x] 可扩展的目录、首页与机器可读目录
- [x] V1.1 历史题目级 JSON 镜像、无损迁移与结构校验
- [ ] V1.2 统一数据驱动生成器与发布门禁
- [ ] 自动内容校验与浏览器端回归 CI
- [ ] 按年级、知识点、难度组合组卷
- [ ] 初中、高中与数学竞赛专题

## 来源与版权

上海系列来源：用户提供的《2023-2024 学年五年级下学期小升初数学期末预测卷（沪教版）》（原 PDF 标注学科网），为四选一改编，包含原卷几何图示；原始 PDF 不随仓库分发。个别原卷答案解析与题干存在单位或算式不一致，练习解析已注明。累乘符号专项源自本次教学练习的扩展设计。

第三方试题、图示及原材料的权利归原权利人所有；本仓库不对其主张开源授权。公开传播或再次分发前请确认适用授权；如有权利问题，请通过仓库 Issues 联系维护者。暂不为全库声明统一许可证。

