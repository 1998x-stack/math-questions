# Structured question bank · V1.2

`catalog.json`（套卷元数据、path、data_path）与 `bank/sets/{set-id}.json` 是唯一发布事实源。题目 ID、ordinal、选项顺序、answer_index、来源及历史渲染片段保存于数据层。旧 HTML 路径和 storage_key 保留；不兼容内容、答案、顺序或时长变动必须提升 version 并相应更新 storage_key，避免旧答题状态错配。

历史 schema 继续使用 legacy-rendered-html-v1，以无损保留公式和八张图；新题从 Skill 的纯文本 authoring JSON 通过 add-set.mjs 转义导入。片段严格白名单：指定 span 数学类、br、内嵌 PNG（固定属性）；不接受任意 HTML、脚本、事件属性或外部资源。PNG 白名单检查数据 URI 形式，并非图像内容、数学或版权审计。未确认公开权利不能登记新增材料。不要把公开仓库当作安全考试。

## Extend
1. 编写符合 Skill 示例的 authoring JSON，独立验算和确认公开权利。
2. `node scripts/add-set.mjs input.json questions/topics/domain/topic/01-practice.html --rights-confirmed`（拒绝覆盖已有 ID/路径）。
3. `node scripts/build-site.mjs --write` 重新生成全部练习、首页、README 自动目录。
4. `node scripts/build-site.mjs --check` 与 `node --test scripts/*.test.mjs`；浏览器回归见工作流。
5. 审查 diff 后提交。Pages 只发布 `dist/` 白名单文件，首次管理员选择 GitHub Actions 发布源。

老的 `question-bank.mjs --write-missing` 是 V1.1 历史提取工具，不再用于新题发布；新数据以 canonical JSON 为准。脚本验证结构和再现性，不能证明答案正确。

## V1.3 · 题目级元数据
每道题新增 tags（1–12 个知识点标签）和 difficulty（基础/进阶/挑战/待标注）。标签为内容分类，难度为教学估计。题干、图示、选项、解析、ID 和版本均未改变。自动生成 explorer.html 作为题库检索与组卷入口；全部必要内容内嵌，不依赖网络。重复检测为归一化题干和排序选项比较，保留图像 URI 与数学结构，不识别语义等价；答案冲突阻断，重复题组卷只取一题。新增题在 authoring JSON 提供 tags/difficulty，缺省 tag/待标注。
