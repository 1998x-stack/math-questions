# Structured question bank · V1.1

本目录保存现有四套 HTML 的无损结构化镜像：75 道四选一习题、原顺序、原答案索引、原解析、八张内嵌 PNG 及累乘符号的原渲染标记。catalog.json 每套新增 data_path 指向对应 JSON。旧 HTML、URL、存储键保持不变。

- `sets/{set-id}.json`：每套独立文件；全局唯一 question id 由 set id + 原序号生成；ordinal 从 1 开始；answer_index 从 0 开始。
- `set.schema.json`：结构化镜像规范。source_ref 仅从原标签中提取明确的原卷题号；没有明确编号时为 null，不补造出处。
- content_format = legacy-rendered-html-v1：历史题目字段保留 HTML 片段以避免公式/几何失真。数据仅用于受控审计或后续迁移，不能直接把任意来源 HTML 注入 DOM；外部导入必须通过安全渲染/审核。图片继续内嵌，不新引入外部依赖。公开库原有第三方材料的权利状态没有因迁移而改变。
- 原 HTML 仍为运行时及历史内容的依据，JSON 是可检索、可审计的结构化镜像；V1.2 再切换为结构化数据驱动的唯一发布源。不得独立修改镜像造成漂移。
- Skill 的生产输入 schema 与此镜像 schema 是两个不同契约：前者接受纯文本及安全图示；后者保留已渲染历史内容。

## 校验与追加
需要 Node.js 18+（无额外 npm 依赖）。
```sh
node scripts/question-bank.mjs --check
node --test scripts/question-bank.test.mjs
```
新增经授权的独立 HTML 后，先在 catalog 中登记 data_path，再运行 `node scripts/question-bank.mjs --write-missing` 生成缺失镜像。脚本只创建缺失文件，不覆盖旧数据；若已有镜像与 HTML 不一致，先审阅差异、明确版本变化，再显式重建该镜像，不能绕过审计。提取器支持当前 JSON 数组及受限的累乘 P/M/D 语法，不执行源代码；不支持的语法应明确报错并扩展测试。
结构校验覆盖目录唯一性、题量、时长、四个不同字符串选项、索引、全局 ID/存储键、逐元组一致性；不等同独立数学验算、HTML 安全审计、浏览器测试或再分发授权。