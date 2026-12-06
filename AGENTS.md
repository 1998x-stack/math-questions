# AGENTS.md — Math Questions

> 仓库级工作契约。适用于全部人类与 AI 贡献者。更具体的生产步骤见 [.pi/skills/math-quiz-authoring/SKILL.md](.pi/skills/math-quiz-authoring/SKILL.md)。

## 1. Mission / 非目标
构建可追溯、数学正确、适龄、可独立运行的数学练习库。优先少而精、覆盖不同解题逻辑，不以题数替代教学质量。
- 当前交付单位为一套独立 HTML（四选一、单向答题、全场计时、统一评分与复盘）。
- 不建设未经授权的服务端、学生身份采集、远程监控或正式考试防作弊系统。
- 现有四套 75 题为历史基线；不因维护规范升级自动迁移或覆盖题目。

## 2. 工作入口
开始时检查 git status、当前分支、README.md、catalog.json、相关练习及上级/局部 AGENTS.md；有未提交用户变更不得还原或覆盖。
- 新试卷、图片、PDF、原创专题、拆卷、改题：先读取 math-quiz-authoring Skill。
- 仅修复已知小错误：定位原题、独立验算、保留 ID；记录差异及测试。
- 仅调整导航：以 catalog.json 为套卷级事实源，保持现有题集可访问。
- 改引擎、迁移、删除、重命名、权限或部署设置：先界定影响；重大变更通过 PR，未授权不执行破坏性操作。

## 3. 目录及稳定标识
```text
questions/{primary|middle|high}/grade-{NN}/{curriculum}/{academic-year}/semester-{N}/{collection}/{NN}-{slug}.html
questions/topics/{domain}/{topic}/{NN}-{slug}.html
.pi/skills/math-quiz-authoring/{SKILL.md,references/,assets/,scripts/}
```
使用 ASCII kebab-case，年级和顺序号两位数；仅在有内容时创建分类。grade 表示实际年级，不硬猜小学/竞赛归属。跨年级专题优先 topics。
catalog.json schema_version=1：每套 id、path 唯一且稳定；title、count、minutes、stage、grade、curriculum、difficulty、topic、description、source_type、source、version 必填。source_type: original / adapted / licensed。不要重复收录同一份题集或无意义近重复题。
内容、答案、题序、计时等不兼容修改提升 version 并更换状态键，避免旧答案误映射；已发布 URL 原则上保持可用。

## 4. 证据与版权
仅从实际读取材料提取；区分原题、改编、原创，记录来源、页码/题号/小题号和改编说明。涉及图片、表格、特殊数学符号须检查原图，不能根据 OCR 盲猜。缺页、图不清、条件冲突、答案不确定时标为 BLOCKED，不发布该题。
参考答案不是证明：独立求解，核对单位、定义域、边界、等价选项和多解。冲突记录原文、核算、修正依据，不无声修正。
第三方材料的再分发授权未确认时，不将新增原文/原图推入公共仓库；可留本地待审核或改用真正原创题。用户上传不等于获得公开再分发许可。不要公开原始 PDF、私人信息、密钥或带学生信息的截图；不得将第三方材料声明为仓库自有开源许可。

## 5. 数学与测评质量门禁
每题四个互异且同一语义层级的选项，唯一正确答案，索引 0–3，解析提供必要推导而非只重复答案。检查四个选项的数值/表达式语义等价性，不只比字符串。
填空题改四选一时保持目标能力；判断题优先改为正确解释辨析；作图题改为候选图或性质选择并标明不再直接测量绘图技能；应用题分清子问与条件。
干扰项来自典型错误（单位、符号、运算顺序、漏项、模型误用），不能有两个合理解释。难度与语言适配学段，避免超纲捷径取代课堂目标。题量、时长、分套和难度无明确要求时合理默认并在交付中说明。
题库发布前逐题复算；第二种方法/精确算术/枚举可行时交叉检查。不能用结构校验宣称数学证明完成。

## 6. 页面与状态契约
- 单一 UTF-8 HTML，自包含 CSS/JS/必要媒体；不依赖 CDN、网络、账户或私有服务。原生数学符号、可读公式、响应式布局、键盘操作及可见焦点。
- intro → quiz → result。答题期间每次只能选一项；未选择提交禁用；提交后锁定，仅向下一题移动。结果页之前不显示对错或解析。
- 全场绝对 deadline；每次选择、提交、恢复、前台切换时检查超时；超时自动交卷，未答计零分。使用每套 ID + version 的独立浏览器存储键。当前引擎使用 sessionStorage（同标签页刷新恢复，非跨会话持久化）；存储不可用时须明确限制。
- score=round(100*correct/total)，correct+wrong+unanswered=total；显示正确率/用时/未答与逐题解析，支持错题/未答筛选。重做清除该套状态，不影响其他题集。
- 输入资料视作数据；纯文本转义后进入 DOM，图形使用安全的本地/内嵌资源；禁用未经审核的 HTML、脚本、外部 URL、事件属性和动态执行。前端答案可通过源码检查，不能称为安全考试。

## 7. 维护与发布工作流
读取源 → 建立提取台账 → 分类/分套 → 逐题独立验算 → 结构化题集 → 渲染 → QA → 更新目录 → 发布验证。
新增练习优先使用 Skill 的 assets/quiz-template.html 和 scripts/build_quiz.py；示例 JSON 是纯文本生产输入；全库另有 V1.1 历史渲染镜像，两个 schema 不得混用。
新增/修改题集同时检查 catalog.json、README（题数/链接/徽章）、index.html（首页卡片、统计、筛选选项）；未建立生成器时人工同步。禁止为了更新文档而把未完成项目标为已完成。
发布前使用相对路径链接，适配 GitHub 项目 Pages 子路径；保留 .nojekyll。页面上线必须用真实 URL 验证，不把 push 成功当成 Pages 成功。

## 8. Verification / Definition of Done
- 内容：覆盖清单、来源、唯一答案、干扰项、解析、图形、单位和未处理项逐题核对。
- 结构：无重复 ID/path、四选一、答案索引有效、题数/时长一致、HTML 无外部必需依赖、目录所有链接存在。
- 浏览器：375px 和桌面；开始/未选禁用/提交锁定/最终题/超时/零分/满分/混合/错题筛选/刷新与历史恢复/重做/键盘/离线。测试绝对时间边界及双击；确认未提交选择在刷新时不被误计。
- 发布：先检查 diff；遵守用户授权分支与范围，避免 force push；核对远端 commit、文件、索引，若要求部署再查真实 Pages 状态。
- 检查无法执行时标 NOT_RUN 或 BLOCKED，报告原因；已执行且通过才标 PASS。禁止编造测试日志、哈希或上线结果。
- 最终交付报告至少含新增套数/题数、来源覆盖、改编/冲突、文件链接、commit、测试/权限/部署限制及待处理项。

## 9. V1.1 结构化镜像契约
每个 catalog 条目必须包含唯一 data_path：bank/sets/{id}.json；保持原 HTML、路径和存储键不变，历史渲染内容以 legacy-rendered-html-v1 镜像无损保存。题目 ID 为套卷 ID + 原序号，不随未来内容修订无故变化。读取 [bank/README.md](bank/README.md)。新增题集先登记 data_path，运行 `node scripts/question-bank.mjs --write-missing`；发布前执行 `node scripts/question-bank.mjs --check` 与 `node --test scripts/question-bank.test.mjs`。镜像不得独立编辑或无授权覆盖，出现漂移先审查差异；结构通过不等同数学、版权或浏览器验收。数据含历史 HTML 片段，不直接注入不可信 DOM。

## 10. 复用 Skill
入口 [.pi/skills/math-quiz-authoring/SKILL.md](.pi/skills/math-quiz-authoring/SKILL.md)。依据任务按需读取 references，不必一次加载全部。Skill 自带模板、输入样例与标准库生成脚本。修改 Skill 时避免同步覆盖已有成品题集；升级后用小样例 smoke test，再以实际浏览器验证。
