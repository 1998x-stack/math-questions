# AGENTS.md · 题库维护规范

## 目标
只在有可核验题目、正确答案和解析时新增练习。优先保持现有页面稳定，不批量覆盖历史训练。

## 分类与命名
- 学段目录：questions/primary、questions/middle、questions/high；跨年级：questions/topics。
- 地区课程路径：questions/{stage}/grade-{NN}/{curriculum}/{academic-year}/semester-{N}/{collection}/{NN}-{topic}.html。
- 跨年级路径：questions/topics/{domain}/{topic}/{NN}-{slug}.html。
- ASCII 小写 kebab-case；年级两位数；同系列编号两位数。
- catalog.json 的 id 永久唯一，路径唯一；修订 version 递增，避免覆盖不兼容的作答状态。
- 新增题集必须标注 stage、grade、curriculum、topic、difficulty、count、minutes、source_type、source、version。

## 题目规范
1. 从实际可读取的来源提取；注明原题号、题目类型和必要图示。区分 original、adapted、licensed。
2. 每题四个互异选项，唯一正确选项，说明解题步骤；检查单位、边界条件、等价选项、图示清晰度及题意。
3. 参考答案不一致时独立复核，显式记录修订，不默默替换。
4. 选项应有合理干扰项；避免连续大量同一正确选项。不得将答案泄漏到题干或题前 UI。
5. 确认图文及试题来源的再分发授权；不得把第三方内容声明为自有许可证。原则上不上传整份第三方原 PDF 或个人信息。

## 页面契约
独立 HTML，原生 CSS/JS，UTF-8，移动端适配，不依赖网络。每套练习单独的本地存储键，使用绝对截止时间计时；答题状态由 intro → quiz → result 单向流转，只有结果页提供重新挑战。每题提交后锁定，不展示即时正确性，最后一题或超时统一评分。未答题计入分母。结果含正确、错误、未答、耗时及逐题解析。

## 发布检查
- 在原题与答案间逐题复核；验证题数、选项数、答案索引。
- 浏览器测试开始、未选禁用、提交、无法回退、超时、满分/零分/未答、复盘、重做、刷新恢复。
- 检查 375px 移动端与桌面；独立 HTML 离线打开。
- catalog.json、index.html、README 同步更新；确保入口存在、无重复 id/path、标题题数限时一致。
- 新增目录前考虑已有分类，避免重复。大规模结构变更优先走 PR。
- 不宣称未实际执行的测试或部署已成功。

## 当前边界
独立 HTML 仍是内容载体；统一题目级 JSON、生成器、自动 CI 为未来工作。catalog.json 为套卷级清单。浏览器本地状态并非防作弊机制。
