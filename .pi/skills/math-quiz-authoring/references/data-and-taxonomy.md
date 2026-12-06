# Data & taxonomy

## 套卷输入（Skill v1）
assets/set.schema.json 描述生产输入，并非已经迁移全库。set: id, title, description, stage, grade, curriculum, difficulty, topic, minutes, version, source_type, source, questions. questions: id, tag, prompt, options (4 strings), answer (0-based), explanation, source_ref; optional diagram {alt,data_uri} (PNG).
id 使用稳定 ASCII kebab-case；question ID 在套内唯一，建议带套卷 ID 前缀；source_ref 例如“原卷第 10 题（3），PDF 第 1 页”或“原创 Q01”。count 由 questions 长度确定。不要用 HTML 作为输入文本；公式使用 × ÷ ² ³ 等 Unicode，复杂公式另行审核。
tag 是课堂展示知识点；source_ref 在题干标签显示，不能包含答案。diagram 需有替代文本、来源和授权，编码前核对图片内容。选项图如需使用须扩展模板并验证，不把图片 URL 填进普通选项文本。

## 目录策略
按根 AGENTS 的学段路径或 topics 路径分类。跨年级内容不强制放入某年级。教材、学年、学期不明确时不要捏造，可用 general/undated 等明确的未知分类，并在 catalog 描述。竞赛按实际学段或跨年级专题组织。
套卷内先基础认知、运算、条件转化、综合，再按目标调整。没有用户指定时小套卷建议 10–20 题，计时按题型估算（概念 30–60 秒、计算 1–2 分钟、应用 2–3 分钟），不是固定标准。

## catalog.json
schema_version=1，sets 列表；字段沿用现有格式。新增题集从生产 JSON 导出对应元数据，count 用实际题数，path 用真实仓库相对路径。保持唯一 id/path、版本一致；更新首页搜索范围/统计及 README 链接与徽章。
版本变更：答案、顺序、题量、时长变更必须提升 version，防止历史状态误映射。单纯文字样式修正可保持版本。现有页面不自动迁移。

## V1.1 结构化历史镜像
套卷 catalog 新增 data_path，指向 bank/sets/{id}.json。该镜像与纯文本生产输入不同，保留精确历史渲染片段（包括公式、图示）。使用仓库脚本生成缺失镜像、校验全部镜像与已发布 HTML 的逐题一致性；原 HTML 仍是运行时来源。详见 bank/README.md。不要手工改镜像而不校验。


## V1.2 优先契约
V1.1 仅为历史迁移说明。catalog + bank 是发布源；新增经审核题目使用 add-set.mjs 导入，build-site.mjs 生成全部页面、筛选项及 README。稳定 ID 不因排序调整而重建；变更答案/题序/时长更新版本和 storage_key。详见 bank/README.md。


## V1.3 题目级元数据
每题可在生产 JSON 提供 tags（知识点数组）及 difficulty（基础/进阶/挑战/待标注）；正式 bank 必须具有这两个字段。复用已有知识点命名，按题目实际能力标注，新知识点自动加入组卷筛选。相同题干须保留图形差异，精确重复题组卷去重，答案冲突阻断。难度为估计，非实测统计。