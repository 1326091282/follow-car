# mattskills 使用总结
  > 一句话：它管「决定」与「依赖顺序」，不管电路设计。
  > 三层分工——
  > · low-power-iot-hardware-design → 判断：合不合理、怎么改、缺什么
  > · easyeda-api → 执行：改哪个图元、怎么批量、怎么导出
  > · mattskills（deck）→ 收敛与追踪：定了没有、谁卡谁、验收过没有
  > 三者不互相替代。

## 一、对齐项目内部信息
  > 目标：让代理在动手前知道「票放哪、标签叫什么、词怎么讲、工具怎么跑」。一个仓库做一次。
- A 什么时候做／什么时候重做
    > 这一步产出的不是知识，是「约定」——代理开工前必须知道、且很少变化的那部分。
  - 第一次使用其它工程技能之前（做一次，不是每次）
  - 换议题跟踪器、换仓库、新增上下文（如新增一个子项目目录）
  - 日常维护不必重跑：直接改 docs/agents/*.md
- B 会用到的命令
  - /setup-matt-pocock-skills —— 唯一的配置命令
      > 技能是提示词驱动的，不是确定性脚本：它会先探查、再问你、最后落笔。
    - 四步：探查仓库 → 逐部分提问 → 给出草稿确认 → 写入
    - 只问三个问题：A 议题跟踪器 / B 分诊标签 / C 领域文档
    - A：GitHub、GitLab、本地 Markdown，或你自己描述的其他跟踪器
    - B：是否保留五个默认标签（没装 triage 技能则整段跳过）
    - C：默认单上下文；只有检出多包信号才提供多上下文
    - 跟踪器是 GitHub/GitLab 时，还会用 gh/glab 把标签真建出来
  - /domain-modeling —— 词汇表与 ADR 的内容靠它
      > setup 只建位置（决定 GLOSSARY 放哪、怎么读），里面的词靠 domain-modeling 一场一场聊出来。
  - writing-for-agents —— 怎么写给代理读的文档
      > 没有斜杠命令，代理可自动调用。L1 与 L5 的写法都归它管。
  - 只读的消费方：/to-spec、/totickets、/triage、/wayfinder
      > 它们不修改这些文件，只按它们的约定行事。
- C 五层：命令、文件、判据
    > 只有前三层有命令；后两层没有。把五层当成一件事，就会用「重跑 setup」去解决一个根本不是配置的问题。
  - L1 入口层：AGENTS.md / CLAUDE.md
    - 命令：/setup-matt-pocock-skills 写「## Agent skills」节；写法归 writing-for-agents
    - 文件：AGENTS.md 或 CLAUDE.md（有 CLAUDE.md 就编辑它；都没有要你决定建哪个；已有该节就原地更新）
    - 内容：命令、禁止项、目录结构
    - 判据：命令写出来的，可重跑、可复原
  - L2 流程层：跟踪器 + 标签
    - 命令：/setup 的 A、B 两段；GitHub/GitLab 时 gh label create / glab label create 真建标签
    - 文件：docs/agents/issue-tracker.md 与 docs/agents/triage-labels.md（后者仅装了 triage 时才有）
    - 读它的命令：/triage、/to-spec、/to-tickets、/wayfinder；五个标签 needs-triage、needs-info、ready-for-agent、ready-for-human、wontfix
    - 判据：命令写出来的，可重跑、可复原
  - L3 语言层：词汇表 + ADR
    - 命令：位置由 /setup 的 C 段定；内容靠 /domain-modeling 一场场聊出来
    - 文件：GLOSSARY.md（多上下文时另有 GLOSSARY-MAP.md + 每个上下文一份）+ docs/adr/
    - 判据：一半命令、一半积累
  - L4 事实层：设计笔记、基线、选型表
    - 命令：没有配置命令
    - 文件：随项目而定的笔记目录；由日常记录与 /research 的产出累积
    - 判据：没有命令，只能靠日常往里写
  - L5 能力层：工具通道与环境
    - 命令：没有 deck 命令（属于环境事实，不是配置项）
    - 文件：落成 AGENTS.md（或 CLAUDE.md）里「怎么跑」的一节，写法归 writing-for-agents
    - 判据：没有命令——五层里最该手工补的两层之一

## 二、用票规划项目流程
- A 什么时候用哪张票
    > 两种票不在同一层：地图子票=一个决定，实施票=一段工作。混用会让地图退化成待办清单。
  - 能说清「做成什么样」→ 直接冻结规格
    -  `/to-spec` ⬅ 微软雅黑/加粗/红
  - 只能说出在纠结什么 → 建一张地图
    -  `/wayfinder` ⬅ 微软雅黑/加粗/红
  - 第二个判据：这张票的答案是「决定」还是「工作」
- B 会用到哪些命令
    > 这批命令几乎都只能手打（disable-model-invocation: true），代理不会自作主张启动它们。
  -  `/wayfinder` ⬅ 微软雅黑/加粗/红
    - 建图 / 沿图一张张推进
  -  `/to-spec` ⬅ 微软雅黑/加粗/红
    - 把讨论冻结成一份规格
  -  `/to-tickets` ⬅ 微软雅黑/加粗/红
    - 拆成垂直切片
  -  `/triage` ⬅ 微软雅黑/加粗/红
    - 新票进来先过状态机
  -  `/implement、/implement-spec` ⬅ 微软雅黑/加粗/红
    - 按规格实现
  -  `/retro、/handoff` ⬅ 微软雅黑/加粗/红
    - 复盘与交接
  -  `/ask-matt` ⬅ 微软雅黑/加粗/红
    - 不知道该用哪个技能时问它
  -  `/grill-me、/wait-what` ⬅ 微软雅黑/加粗/红
    - 旁支：拷问自己 / 刚才那条没接住
- C 七环：从建图到收口
    > 每环只回答一个问题；跳环就会出现「图还没建完就开始布板」这类错位。
  - 0 建图
    -  `/wayfinder` ⬅ 微软雅黑/加粗/红
    - 地图五块：Destination 目的地 / Notes 说明 / Decisions so far 已定 / Not yet specified 迷雾 / Out of scope 范围外
    - 迷雾 vs 立票：判据是「能不能精确说出问题」，不是「能不能回答它」
    - 一个会话的活，不顺带解决任何东西
  - 1 逐张解决
    - 工单四类型：research（AFK）/ prototype（HITL）/ grilling（HITL，默认）/ task（HITL 或 AFK）
    - 标签：地图 wayfinder:map；工单 wayfinder:research|prototype|grilling|task；绝不带 ready-for-agent
    - 认领早于动手：先指派给自己，别人才会跳过
    - 一个会话最多一张（research 除外）
    - 发 Answer 评论 → 关闭 → 回填 Decisions so far；答案让哪些迷雾清楚了，就升格成新票
  - 2 收尾：路清楚了就交接出去
  - 3 冻结规格
    -  `/to-spec` ⬅ 微软雅黑/加粗/红
    - 七节：问题陈述 / 解决方案 / 用户故事 / 实现决策 / 测试决策 / 不在范围内 / 补充说明
    - 不做访谈，只综合已经讨论过的内容
  - 4 拆票
    -  `/to-tickets` ⬅ 微软雅黑/加粗/红
    - 垂直切片：穿过每一层，切完能演示，放得进一个上下文窗口
    - 每张声明被谁阻塞；阻塞方先建，好引用真实 id
    - 发布前先跟你确认粒度与依赖边
    - 不关闭、不修改父议题
  - 5 执行
    -  `/implement、/implement-spec` ⬅ 微软雅黑/加粗/红
  - 6 收口
    -  `/retro、/handoff` ⬅ 微软雅黑/加粗/红
  - 旁支
    -  `/triage、/ask-matt` ⬅ 微软雅黑/加粗/红
    - 新票分诊 / 不知用哪个技能时问它
- D 纪律与边界
  - 一次会话只解决一张票（research 除外）
  - 认领早于动手：先指派，别人才会跳过
  - 决定只存在票里，地图只放指针
  - 不读 EDA、不查间距、不算线宽
  - 不替代设计闸门的 G0–G5 确认码
  - 不替你产生信息：信息不够，票会一直挂着
- E 示例：硬件项目怎么切
    > 示例只给形状，不点名具体项目：任何硬件项目都能套这四种切法。
  - 地图 = 一个还没定的方案（选型、供电与续航、板框与安装孔位）
  - 实施票 = 一次改版，切出来能演示
  - bug 票 = 评审报告里的 P0/P1
  - 规格 = 投板前冻结，之后再改就新建一版
