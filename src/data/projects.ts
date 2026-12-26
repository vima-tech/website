import { translator } from '../lib/i18n';

export const medAtlasUrl = 'https://medatlas.dev/';

function catalog(t: ReturnType<typeof translator>) {
  const cases = [
    {
      id: 'factory',
      status: '已上线',
      name: t("河北工厂网", "Hebei Factory Directory"),
      subtitle: t("用产地和产品组织源头工厂名录", "Finding manufacturers by product and location"),
      href: 'https://hebeigongchang.cn/',
      summary: t("按产品、产业带和区县查找河北源头工厂，直接联系厂家洽谈采购。", "Buyers can search by product, industrial cluster or county and contact manufacturers in Hebei directly."),
      detail: t("采购商搜索“丝网”，就能找到安平丝网产业带，按主营产品筛选工厂，再向选中的企业发出采购需求。工厂可以自己维护产品和联系方式。", "Search for wire mesh to find the Anping cluster, compare what local factories make and send a request to selected suppliers. Each factory can update its own product listings and contact details."),
      facts: [
        { k: t("谁在用", "Users"), v: t("找货源的采购商，以及河北的生产企业", "Buyers looking for suppliers, and manufacturers in Hebei") },
        { k: t("周期", "Timeline"), v: t("2026 年 9 月立项，10 月启用正式域名，之后持续迭代", "Started September 2026, launched on its own domain in October, updated since") },
        { k: t("技术栈", "Stack"), v: 'React 19 · Node 24 · SQLite · Python' },
        { k: t("现状", "Status"), v: t("已上线，名录免费开放", "Live and free to browse") },
      ],
      results: [
        { n: '15,090', label: t("家企业收录", "companies listed") },
        { n: '167', label: t("个区县", "counties and districts") },
        { n: '497', label: t("条区县产业记录", "county industry records") },
      ],
      shot: { src: '/images/factory-directory.webp', alt: t("河北工厂网的安平丝网产业档案：产业概况、产值来源和本地工厂入口", "The Anping wire mesh cluster page on the Hebei Factory Directory: overview, output with sources and a link to local factories") },
      sections: [
        {
          title: t("原来的问题", "The problem"),
          text: t("采购清单上写着“丝网”“法兰”，采购商知道要买什么，却不知道河北哪个县在做、当地有哪些厂。搜索引擎里多是贸易商和广告，厂家自己的信息分散、过时，想直接找到源头工厂很费时间。", "A shopping list says “wire mesh” or “flanges”. Buyers know what they need but not which county in Hebei makes it or which factories are there. Search results are full of traders and ads, and factory information is scattered and out of date."),
        },
        {
          title: t("采购商怎么从产品找到厂家", "From a product name to a shortlist of factories"),
          text: t("采购商通常先知道要买什么，再了解哪些地方擅长生产这类产品。河北工厂网把产品、产业带、区县和企业关联起来。以丝网为例，采购商可以先看安平的产业分布，再打开企业条目比较主营产品，选中厂家后直接联系。", "Buyers usually know what they need before they know where to find it. I linked products, clusters, counties and companies. A buyer looking for wire mesh can explore Anping, compare local manufacturers and contact a supplier directly."),
        },
        {
          title: t("我怎么整理产业资料", "How I organized the directory"),
          text: t("立项时，我按河北 167 个区县梳理区县产业，目前有 497 条记录。产品和产业资料用于建立检索入口，企业资料则单独维护。网站公开说明资料来源和核实程度，也提供企业入驻和自助维护入口，方便厂家更新主营产品和联系方式。", "I mapped industries across 167 counties and districts in Hebei; there are now 497 records. Product and industry data drive the search. Companies maintain their profiles separately. The directory explains where the data came from and what has been verified."),
        },
        {
          title: t("采购需求怎么送到厂家", "How requests reach suppliers"),
          text: t("采购商可以通过采购工作台把需求发给选定的厂家。网站负责转达，采购双方自行确认规格、起订量和交货要求。企业名录免费开放，展示顺序与付费无关。", "The procurement workspace forwards requests to the factories a buyer selects. Both parties agree on specifications, minimum orders and delivery dates directly. The directory is free to browse, and companies cannot pay for a higher ranking."),
        },
      ],
      links: [
        { name: t("查看安平丝网产业档案", "Explore wire mesh production in Anping"), href: 'https://hebeigongchang.cn/cluster/hengshui/anping-wiremesh' },
        { name: t("查看资料来源与核实说明", "Data sources and verification"), href: 'https://hebeigongchang.cn/about#data' },
      ],
    },
    {
      id: 'medatlas',
      status: '部分已上线',
      name: 'MedAtlas',
      subtitle: t("把医院专科流程接进现有工作站", "Connecting specialist workflows to existing hospital software"),
      href: medAtlasUrl,
      summary: t("面向医院科室的专业软件，覆盖处方审查、输血管理、临床营养和出院随访。", "Hospital software for prescription review, transfusion management, clinical nutrition and follow-up after discharge."),
      detail: t("我和 HIS 厂商一起开发医院专科软件。以审方为例，医生开方后，药师可以在工作台核对用药问题，审核意见直接回到医生工作站。审方、输血、随访、营养、绩效已在 5 个医院上线点交付。", "I work with hospital information system (HIS) vendors. When a doctor writes a prescription, a pharmacist can review it and send comments back to the same workstation. Prescription review, transfusion, follow-up, nutrition and performance modules are running at five hospital sites."),
      facts: [
        { k: t("谁在用", "Users"), v: t("医院药剂科、输血科、营养科、随访中心，以及合作的 HIS 厂商", "Hospital pharmacy, transfusion, nutrition and follow-up teams, and partner HIS vendors") },
        { k: t("周期", "Timeline"), v: t("2026 年 8 月审方开工，10 月框架立项，11 月下旬起在医院陆续上线", "Prescription review started in August 2026, the framework in October, hospital launches from late November") },
        { k: t("技术栈", "Stack"), v: 'Java 21 · Spring Boot · PostgreSQL · Vue 3' },
        { k: t("现状", "Status"), v: t("部分产品已在医院上线，其余在联调和试点", "Some modules are live in hospitals; others are in integration or pilots") },
      ],
      results: [
        { n: '5', label: t("个医院上线点", "hospital sites") },
        { n: '7', label: t("个专科产品", "specialty modules") },
      ],
      sections: [
        {
          title: t("原来的问题", "The problem"),
          text: t("医院的 HIS 管住了挂号、医嘱和收费，药剂、输血、营养、随访这些专科工作却常常靠纸单、电话和 Excel。HIS 厂商人手有限，专科模块排不上期；单独买一套专科软件，又要重新对接一遍接口和账号。", "A hospital information system (HIS) handles registration, orders and billing, but pharmacy, transfusion, nutrition and follow-up work often still runs on paper, phone calls and spreadsheets. HIS vendors rarely have time for specialist modules, and separate products mean another round of integration and accounts."),
        },
        {
          title: t("一张处方怎样在医生和药师之间流转", "How a prescription moves between a doctor and a pharmacist"),
          text: t("在医生工作站保存处方时，审方系统按本院配置的规则检查用药。需要人工处理的问题进入药师待审队列，药师结合处方信息核对后提交审核意见，结果回到医生工作站。接口联调时，要把发起审查、返回结果和人工复核串起来验证。", "When a doctor saves a prescription, the system checks it against the hospital’s rules. Flagged items go to a pharmacist for review. The decision returns to the doctor’s workstation. We test the request, response and manual review together."),
        },
        {
          title: t("各科室使用哪些功能", "What each department uses"),
          text: t("审方处理处方审查与点评，输血管理记录用血申请到床旁输注的各次核对，临床营养支持筛查与诊疗，随访系统按出院后计划生成任务并记录通话和问卷。医院可以按需部署，账号、人员目录和权限由平台统一管理。", "Pharmacists review prescriptions. Transfusion teams record checks from the initial request to bedside administration. Dietitians screen patients and plan care. Follow-up staff manage scheduled calls and questionnaires. Hospitals can deploy modules separately and share accounts, staff directories and permissions."),
        },
        {
          title: t("院内交付需要验证什么", "Testing at the hospital"),
          text: t("部署前先核对现有医院信息系统（HIS）的对接清单，再在测试环境走通关键流程。内网医院用离线安装包，升级前先备份，每次交付都记进上线台账，出问题可以按台账回滚。2026 年 11 月下旬起，审方、输血、随访陆续在医院首次上线，12 月营养系统上线。", "Before deployment, we review the HIS integration checklist and run the main workflows in a test environment. Private-network hospitals get an offline installer; every upgrade starts with a backup and is logged so it can be rolled back. From late November 2026, prescription review, transfusion and follow-up went live at hospitals, followed by nutrition in December."),
        },
      ],
      links: [
        { name: t("查看处方审查流程", "Explore prescription review"), href: 'https://medatlas.dev/scenarios/prescription/' },
        { name: t("查看部署与对接清单", "Deployment and integration checklist"), href: 'https://medatlas.dev/deployment/' },
      ],
    },
    {
      id: 'autoforge',
      status: '已开源',
      name: 'AutoForge',
      subtitle: t("让 AI 编码代理按需求交付可审查的代码", "From approved requirements to reviewable code"),
      href: 'https://auto-forge.dev/',
      summary: t("开源的 AI 开发工具。编码代理负责实现和测试，开发者审核需求与代码。", "An open-source tool for AI development. Agents write and test code. Developers review requirements and changes."),
      facts: [
        { k: t("谁在用", "Users"), v: t("我自己的日常开发，源码公开，任何人可用", "My daily development; the source is public") },
        { k: t("技术栈", "Stack"), v: 'Tauri · Rust · React · Git worktree' },
        { k: t("现状", "Status"), v: t("已开源", "Open source") },
      ],
      detail: t("我用 AutoForge 管理多个 AI 编码代理。确认需求和验收标准后，每个代理在独立的工作目录里修改代码、运行测试。我对照改动和测试结果，决定是否合并。", "I use AutoForge to manage several coding agents. Once I approve the requirements and acceptance criteria, each agent works and runs tests in its own directory. I compare the changes with the test results before deciding what to merge."),
      sections: [
        {
          title: t("先审需求，再安排代理实现", "Review the requirements first"),
          text: t("需求进入工作台后，先写清要解决的问题、涉及的范围和可验证的验收条件，由负责人决定是否执行。这样代理收到的是一项能检查结果的工作，例如先确定采购筛选要接受哪些条件，再修改界面与查询。", "Each request describes a problem, its scope and a way to verify the result. The person responsible decides whether to start. For example, we agree on the filters buyers need before an agent changes a search screen or query."),
        },
        {
          title: t("每项改动在独立工作区运行", "A separate workspace for each change"),
          text: t("AutoForge 用 Git worktree 为任务建立独立工作区，由编码代理修改代码、运行测试并留下变更摘要。多个任务可以同时推进，各自保留测试结果和修改记录，负责人可以逐项回看。", "AutoForge creates a Git worktree for each task. Agents edit files, run tests and summarize their changes. Several tasks can run in parallel, each with its own history and test results."),
        },
        {
          title: t("交付前复核哪些证据", "What I check before merging"),
          text: t("第二次人工审核对照验收条件检查代码差异和测试结果。负责人可以要求返工，或确认改动后合并。需求审核决定做什么，代码审核决定这一版是否达到交付条件。", "I compare the diff and test results against the acceptance criteria. I can request changes or approve the merge. Reviewing the requirements sets the scope. Reviewing the code tells me whether the work meets it."),
        },
      ],
      links: [
        { name: t("查看 GitHub 源码", "Source on GitHub"), href: 'https://github.com/vima-tech/AutoForge' },
        { name: t("阅读 AI Agent 工程实践手记", "Notes on building AI agents"), href: '/blog/ai-agent-thinking-1' },
      ],
    },
  ];


  // 行业探索：首页推荐的三个项目的详情页，不进精选案例
  const stories = [
    {
      id: 'vigil',
      status: '开发中',
      name: 'Vigil Edge',
      subtitle: t("钢厂运料机车的车载提醒", "Onboard alerts for steelworks locomotives"),
      summary: t("装在钢厂运料机车上。司机在停止信号下起步、接近停止信号没减速、口令和信号对不上或犯困时，车上提醒他。车由司机自己开，软件只提醒、不碰刹车。", "Software on steelworks locomotives that alerts the driver when moving off at a stop signal, approaching one too fast, calling a signal that does not match, or showing signs of fatigue. The driver stays in control; the software never touches the brakes."),
      facts: [
        { k: t("谁在用", "Users"), v: t("机车司机；安全管理人员回看告警和视频", "Locomotive drivers; safety staff review alerts and video") },
        { k: t("技术栈", "Stack"), v: 'Python 3.11 · SQLite · systemd' },
        { k: t("现状", "Status"), v: t("车上软件闭环已在本地实现，相机、模型和现场标定待试点接入", "The onboard loop runs locally; cameras, models and calibration wait for a pilot") },
      ],
      results: [
        { n: '95', label: t("项自动化测试", "automated tests") },
        { n: '7', label: t("种受控提醒文案", "approved alert messages") },
        { n: '8', label: t("条安全约束", "safety invariants") },
      ],
      sections: [
        { title: t("原来的问题", "The problem"), text: t("机车上的视频只用来看和录，车上没有实时核对，也没有主动提醒，出了事只能翻录像。厂区是多股道、双向行驶，信号机样式不统一，振动大、粉尘多。", "Cab video was only watched and recorded. Nothing checked signals in real time or warned the driver, and incidents meant searching footage. The yard has many tracks, two-way traffic, mixed signal types, heavy vibration and dust.") },
        { title: t("怎么提醒", "How the alerts work"), text: t("信号灯状态用多帧投票确认，再做四类判断：发车防护、行进中防冒进、口呼与信号冲突、疲劳分级。告警分三级，文案只能从白名单里选，同类提醒有冷却时间，每条提醒都留回执。", "Signal states are confirmed by voting across frames, then checked in four ways: departure protection, overrun prevention, call-versus-signal conflicts and fatigue levels. Alerts have three levels, use only approved wording, cool down between repeats and each one leaves a receipt.") },
        { title: t("断网也能提醒，事后能回放", "Works offline, replays afterwards"), text: t("事件存在车上的本地库里，可以原样回放，也能打包成带校验值的事件包交给安全管理人员。网络断了，车上提醒照常工作。", "Events are stored locally on the train, can be replayed exactly and exported as checksummed packages for safety staff. Losing the network does not stop the onboard alerts.") },
        { title: t("还差什么", "What is still missing"), text: t("现场相机驱动、识别模型、麦克风、灯位表和阈值，要在单机车试点时接入和标定。在这之前，不对外宣称识别准确率。", "Camera drivers, recognition models, microphones, the signal map and thresholds need to be connected and calibrated during a single-locomotive pilot. Until then I make no accuracy claims.") },
      ],
      links: [] as { name: string; href: string }[],
    },
    {
      id: 'clearworks',
      status: '开发中',
      name: 'ClearWorks',
      subtitle: t("电池回收厂的扫码报工与溯源账本", "Scan-based reporting and a traceable ledger for battery recycling"),
      summary: t("工人用手机扫码报工，每个动作记成一条签名、只能追加的记录。事后能证明一批黑粉来自哪些电芯，也能给代工客户交数据包。", "Workers report each step by scanning with a phone, and every action becomes a signed, append-only record. The plant can prove which cells went into a batch of black mass and hand data packages to its customers."),
      facts: [
        { k: t("谁在用", "Users"), v: t("电池拆解厂的产线负责人、工人和质检", "Line managers, workers and quality staff at battery dismantling plants") },
        { k: t("技术栈", "Stack"), v: 'Java 21 · Spring Boot · Rust · Vue 3 · PostgreSQL' },
        { k: t("现状", "Status"), v: t("本地 Alpha 业务链跑通；时间戳服务、工序模板和防爆核对待现场确认", "The local alpha runs end to end; timestamping, process templates and explosion-safety checks await on-site confirmation") },
      ],
      results: [
        { n: '88/88', label: t("契约测试通过", "contract tests passing") },
        { n: '20', label: t("类业务事件", "event types") },
        { n: '72/77', label: t("条上线标准达标", "launch criteria met") },
      ],
      sections: [
        { title: t("原来的问题", "The problem"), text: t("来料杂，工艺路线经常切换；一个工序只有一台工控机，不灵活。产品下线要逐颗电芯扫码，市面上的轻量工单软件做不到；给电池厂代工，还要交电芯码和制程数据。", "Incoming material varies and process routes change often. Each step had a single industrial PC. Every cell must be scanned at the end of the line, which light work-order apps cannot handle, and contract work requires cell codes and process data.") },
        { title: t("怎么报工", "How reporting works"), text: t("先扫工位码、再扫工牌码登录，批量报工时每个对象各记一条。业务链从到货登记、赋码、检测分级、放电、拆解、称重，一直到投料建账和质量平衡。", "Workers scan the station code, then their badge. Batch reports still create one record per item. The chain runs from receiving and labelling through testing, discharge, dismantling and weighing to material accounting and mass balance.") },
        { title: t("账本为什么只追加", "Why the ledger is append-only"), text: t("厂内网关给每条记录签名，断网可以缓冲 72 小时以上；账本带时间戳锚定，可以用离线命令行验证。给客户的数据包是 zip 加签名清单，对方自己就能核对有没有被改过。", "A gateway in the plant signs every record and buffers at least 72 hours offline. The ledger is timestamp-anchored and can be verified with an offline command-line tool. Customer packages are a zip with a signed manifest, so recipients can check nothing was altered.") },
        { title: t("还差什么", "What is still missing"), text: t("第三方时间戳服务需要开通，多产出批清单、防爆核对清单和全部工序模板，要到现场逐项核实。", "A third-party timestamp service still needs to be set up, and multi-output batches, the explosion-safety checklist and the full process templates must be confirmed on site.") },
      ],
      links: [] as { name: string; href: string }[],
    },
    {
      id: 'fundtrace',
      status: '已实现',
      name: 'FundTrace',
      subtitle: t("在本机运行的资金穿透审计", "Fund tracing that runs entirely offline"),
      summary: t("把一个对象的支付宝、微信和各家银行流水在本机合并对账，画出资金流向，一层层追到取现或消费，每一笔都能回看原始凭证。数据不出网，判断风险不用 AI。", "Merges one subject’s Alipay, WeChat and bank statements on a local machine, maps where the money went layer by layer to cash withdrawals or spending, and links every transaction to its source document. Data never leaves the machine and risk rules do not use AI."),
      facts: [
        { k: t("谁在用", "Users"), v: t("审计事务所、司法会计鉴定机构的录入员、分析师和主审审计师", "Data entry staff, analysts and lead auditors at audit and forensic accounting firms") },
        { k: t("技术栈", "Stack"), v: 'Rust · SolidJS · Python · PostgreSQL' },
        { k: t("现状", "Status"), v: t("本地已实现，核心流程用 16 类样本验证", "Built and verified locally against 16 sample types") },
      ],
      results: [
        { n: '16', label: t("类验收样本逐一比对一致", "sample types matched exactly") },
        { n: '88', label: t("个后端测试", "backend tests") },
        { n: '1 万+', label: t("条模拟流水压测", "simulated transactions in load tests") },
      ],
      sections: [
        { title: t("原来的问题", "The problem"), text: t("流水来自 PDF、扫描件和 Excel，格式各不相同，现在靠人工对账，错一分就失真；层级一多，对手方组合成倍增长。结果要进司法程序，必须算得对、查得到出处；数据又敏感，不能上传，也不能交给云端 AI。", "Statements arrive as PDFs, scans and spreadsheets in different formats. Manual reconciliation breaks with a single cent of error, and counterparties multiply with every layer. Results go to court, so they must be correct and traceable, and the data is too sensitive to upload or send to a cloud AI.") },
        { title: t("怎么对账", "How reconciliation works"), text: t("文本型 PDF、扫描件和 Excel 分三层解析，扫描件用本机 OCR。金额用余额勾稽和跨账户对账两道核对；明显重复的自动去重，疑似重复进人工复核队列；风险识别用确定的规则，不用 AI。", "Text PDFs, scans and spreadsheets are parsed separately, with on-device OCR for scans. Amounts are checked twice, by running balances and across accounts. Clear duplicates are removed, possible ones go to a review queue, and risk flags come from fixed rules rather than AI.") },
        { title: t("每一步都能追溯", "Every step is traceable"), text: t("逐层穿透要过两道人工确认。所有操作记成带哈希链的只追加事件，可以撤销、可以重放；敏感字段加密存储。整套程序离线安装，在审计人员自己的电脑或内网里运行。", "Each layer of tracing passes two manual checkpoints. Every action is an append-only, hash-chained event that can be undone or replayed, and sensitive fields are encrypted. The software installs offline and runs on the auditors’ own machines or network.") },
      ],
      links: [] as { name: string; href: string }[],
    },
  ];

  type ProjectGroup = {
    id: string;
    title: string;
    featured?: (typeof cases)[number];
    projects: {
      id?: string;
      name: string;
      status?: '已上线' | '已开源' | '已实现' | '开发中' | '研究与原型';
      summary: string;
      href?: string;
      demos?: { name: string; href: string; qr: string }[];
    }[];
  };

  const projectGroups: ProjectGroup[] = [
    {
      id: 'healthcare',
      title: t("医疗信息化", "Healthcare"),
      featured: cases.find(p => p.id === 'medatlas'),
      projects: [
        {
          name: t("Amber EMR · 电子病历文书", "Amber EMR · Clinical documents"),
          status: '开发中',
          summary: t("病历编辑器、打印和 PDF 导出共用一套排版引擎，用同一批文书逐页比对浏览器和本地程序的分页结果。", "One layout engine handles editing, printing and PDF export. I compare the same set of records page by page in the browser and the native app."),
        },
        {
          name: t("医共体中心药房", "Regional central pharmacy"),
          status: '已实现',
          summary: t("中心药房统一维护药品目录，处理采购、入库、配送和结算。库房人员可用手持终端扫码作业。", "A shared formulary, purchasing, inventory, distribution and settlement system for a network of healthcare providers. Warehouse staff can scan items on handheld devices."),
        },
        {
          name: t("CareLink · 医院患者服务", "CareLink · Patient services"),
          status: '已实现',
          summary: t("患者从微信公众号进入，按住院日期核对每日费用，查询检验报告、体检结果和电子影像。", "Patients can use WeChat to check daily hospital charges, lab results, health reports and medical images."),
        },
        {
          name: t("NutriCare · 院外营养管理", "NutriCare · Nutrition after discharge"),
          status: '已实现',
          summary: t("用户在小程序记录饮食、体重等信息，营养师在另一端查看反馈、下发营养方案并安排回访。", "Patients log meals and weight in a mini program. Dietitians review updates, share nutrition plans and schedule follow-ups."),
        },
      ],
    },
    {
      id: 'industry',
      title: t("工业与新能源", "Industry & energy"),
      projects: [
        {
          id: 'vigil',
          name: t("Vigil Edge · 钢厂机车辅助", "Vigil Edge · Steelworks rail"),
          status: '开发中',
          summary: t("车载软件比对司机口令和信号灯状态，发现冲突时提醒司机，由司机判断和操作。现场设备接入、模型和参数标定仍待验证。", "Onboard software compares spoken calls with signal lights and alerts drivers to discrepancies. Drivers retain control. Equipment integration, models and calibration still need field testing."),
        },
        {
          id: 'clearworks',
          name: t("ClearWorks · 电池回收 MES", "ClearWorks · Battery recycling"),
          status: '开发中',
          summary: t("工人扫码记录拆解与加工过程，按产出批次追溯来源电芯。主要流程已在本地跑通，工序模板和产出物清单仍待现场核实。", "Staff scan items as they dismantle and process batteries, so output batches can be traced back to individual cells. The main workflow runs locally. Process templates and outputs await on-site verification."),
        },
        {
          name: t("电芯集采平台", "Group purchasing for battery cells"),
          status: '研究与原型',
          summary: t("梳理多家采购方如何汇总同规格电芯的需求、组织拼团和确认订单，已整理业务流程图与功能清单。", "I mapped how buyers can pool orders for cells with matching specifications, organize a group purchase and confirm orders. The work includes a process diagram and feature list."),
        },
        {
          name: t("电池包交易平台", "Battery pack marketplace"),
          status: '研究与原型',
          summary: t("研究采购方如何按电池包规格筛选货源，以及买卖双方在确认交易前需要核对哪些信息。", "Research into how buyers can find packs by specification and what both parties need to verify before confirming a trade."),
        },
        {
          name: t("电池护照（DPP）系统", "Digital battery passport (DPP)"),
          status: '研究与原型',
          summary: t("围绕同一块电池的履历，分别制作公众、维修回收方与买家、主管机构三个演示页面，展示不同角色可以查阅的信息。", "Three demo pages show how the same battery’s history looks to the public, repairers and recyclers or buyers, and regulators."),
          demos: [
            { name: t("公众", "Public"), href: 'https://dpp.mengkai.ren/01/09506000134352/21/SB26030000417', qr: '/images/dpp/public.svg' },
            { name: t("维修回收方与买家", "Repairer, recycler or buyer"), href: 'https://dpp.mengkai.ren/service', qr: '/images/dpp/service.svg' },
            { name: t("主管机构", "Authority"), href: 'https://dpp.mengkai.ren/authority', qr: '/images/dpp/authority.svg' },
          ],
        },
      ],
    },
    {
      id: 'commerce',
      title: t("产业互联网", "B2B platforms"),
      featured: cases.find(p => p.id === 'factory'),
      projects: [
        {
          id: 'uniform',
          name: t("校服SHOP", "School Uniform Shop"),
          status: '开发中',
          summary: t("校服直售小程序及管理后台，支持家长选购、学校集采和供应商备货发货。正在对接微信支付和物流，尚未上线。", "A mini program and back office for parent orders, bulk school purchases and supplier fulfillment. WeChat Pay and shipping integrations are in progress."),
        },
        {
          name: t("Vocant 言商", "Vocant"),
          status: '已实现',
          summary: t("小微企业用语音、文字或照片记录业务，AI 整理成草稿，员工确认后保存。后续进展按时间汇入同一笔订单。", "Small businesses record orders by voice, text or photo. AI prepares a draft for staff to confirm. Later updates appear on the same order timeline."),
        },
        {
          name: t("CornerStone · 企业管理系统", "CornerStone · Business management"),
          status: '已实现',
          summary: t("统一维护中、英、法三语官网和产品目录，跟进客户询价，管理石材余料库存。已完成本地实现，尚待生产部署。", "A website and catalog in Chinese, English and French, with inquiry tracking and an inventory of stone offcuts. The local implementation is ready for production deployment."),
        },
      ],
    },
    {
      id: 'developer-tools',
      title: t("AI 与开发工具", "AI & developer tools"),
      featured: cases.find(p => p.id === 'autoforge'),
      projects: [
        {
          name: 'Innate',
          status: '已开源',
          summary: t("从过往任务中选出与本次工作相关的做法，交给编码代理使用，再根据执行反馈修正规则。", "Selects relevant practices from earlier tasks for a coding agent and revises the rules based on feedback."),
          href: 'https://github.com/vima-tech/Innate',
        },
        {
          name: 'Deck',
          status: '开发中',
          summary: t("在桌面工作台查看多个 Claude Code 会话的进度，集中处理等待确认的问题，核对代码改动与验收记录。", "A desktop workspace for tracking Claude Code sessions, answering pending questions and reviewing changes and test results."),
        },
        {
          name: 'Steward',
          status: '开发中',
          summary: t("为多个项目安排任务和执行顺序，分配给编码代理，跟踪运行记录和需要人工处理的通知。", "Schedules work across projects, assigns tasks to coding agents and tracks runs and notifications that need a human response."),
        },
        {
          name: 'Vima CLI',
          status: '开发中',
          summary: t("把业务需求、实现约定和验收证据放在一起，方便开发者检查 AI 生成的系统是否符合约定。第四版处于 Alpha 阶段。", "Connects business requirements, implementation decisions and test results so developers can check AI-generated systems. Version 4 is in alpha."),
        },
        {
          name: 'Telos',
          status: '已实现',
          summary: t("从有用的对话中提炼可复用的技能，遇到相似任务时再交给 AI 助手使用。", "Turns useful conversations into skills an AI assistant can reuse on similar tasks."),
        },
        {
          name: 'Loom',
          status: '已实现',
          summary: t("在本机记录每天的工作和产出，回看时间花在哪些项目上、哪些经验后来又用到了。", "A local record of daily work and output that shows where time went and which lessons came in handy again."),
        },
        {
          name: t("Andon 安灯", "Andon"),
          status: '开发中',
          summary: t("系统切换上线后，一线人员可以就地提交问题。实施人员接单、分类处理，再把需要修改软件的反馈整理成需求。", "When a new system goes live, staff can report issues where they occur. The rollout team takes ownership, sorts reports and turns software changes into requirements."),
        },
        {
          name: 'Shelf',
          status: '已实现',
          summary: t("集中查阅项目交付文档，支持邀请指定人员在线预览，也可以按文件生成可撤销的分享链接。", "A document portal for project handoffs. Invite reviewers to preview files online or create a revocable link to a single file."),
        },
      ],
    },
    {
      id: 'public-services',
      title: t("政务与专业应用", "Public services & audit"),
      projects: [
        {
          id: 'fundtrace',
          name: t("FundTrace · 资金穿透审计", "FundTrace · Transaction auditing"),
          status: '已实现',
          summary: t("在本地归并表格、PDF 和扫描件中的流水，核对重复记录和金额差异。审计人员可沿转账关系追查资金去向，逐笔回看原始凭证。核心流程已用样本验证。", "Reconciles spreadsheets, PDFs and scanned statements locally. Auditors can check duplicates and discrepancies, trace transfers and inspect the source records. The core workflow has been tested with sample data."),
        },
        {
          name: t("未成年人保护综合管理平台", "Child protection services"),
          status: '已上线',
          summary: t("工作人员通过小程序记录帮扶进展，管理人员在电脑端按职责查看档案、跟进服务和汇总工作情况。", "Caseworkers log support visits in a mini program. Managers use a desktop portal to review records, follow up on services and summarize work within their area of responsibility."),
        },
      ],
    },
    {
      id: 'business',
      title: t("其他商业项目", "Other client work"),
      projects: [
        {
          name: t("武鑫健康官网与运营后台", "Wuxin Health · Website and operations"),
          status: '已上线',
          summary: t("通过运营后台维护中英文官网的产品资料和新闻，跟进合作咨询。配套小程序见院外营养管理项目 NutriCare。", "Staff manage a bilingual catalog, news and partnership inquiries. NutriCare is the companion mini program for nutrition after discharge."),
          href: 'https://wuxinjk.com/',
        },
        {
          name: t("usesoon 海外站", "usesoon · International website"),
          status: '已上线',
          summary: t("向海外采购商介绍咖啡、茶包和食用油等领域的滤纸产品与应用。", "Introduces overseas buyers to filter papers for coffee, tea bags and cooking oil."),
          href: 'https://usesoonfilter.com/',
        },
        {
          name: t("海南生态管理大屏", "Hainan environmental dashboard"),
          status: '已上线',
          summary: t("通过图表集中展示海南各项生态管理指标。", "A single dashboard for comparing environmental indicators across Hainan."),
        },
      ],
    },
  ];
  return { cases, stories, projectGroups };
}

const chinese = catalog(translator(false));
const english = catalog(translator(true));
export const { cases, stories } = chinese;

export function projectsFor(en: boolean) {
  return en ? english : chinese;
}
