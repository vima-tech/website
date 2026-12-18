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
      sections: [
        {
          title: t("采购商怎么从产品找到厂家", "From a product name to a shortlist of factories"),
          text: t("采购商通常先知道要买什么，再了解哪些地方擅长生产这类产品。河北工厂网把产品、产业带、区县和企业关联起来。以丝网为例，采购商可以先看安平的产业分布，再打开企业条目比较主营产品，选中厂家后直接联系。", "Buyers usually know what they need before they know where to find it. I linked products, clusters, counties and companies. A buyer looking for wire mesh can explore Anping, compare local manufacturers and contact a supplier directly."),
        },
        {
          title: t("我怎么整理产业资料", "How I organized the directory"),
          text: t("立项时，我按河北 167 个区县梳理了 495 条区县产业记录。产品和产业资料用于建立检索入口，企业资料则单独维护。网站公开说明资料来源和核实程度，也提供企业入驻和自助维护入口，方便厂家更新主营产品和联系方式。", "I started with 495 industry records across 167 counties and districts in Hebei. Product and industry data drive the search. Companies maintain their profiles separately. The directory explains where the data came from and what has been verified."),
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
      detail: t("我和 HIS 厂商一起开发医院专科软件。以审方为例，医生开方后，药师可以在工作台核对用药问题，审核意见直接回到医生工作站。院内营养系统已上线，出院随访系统已在测试环境联调接口，并到医院现场测试设备。", "I work with hospital information system (HIS) vendors. When a doctor writes a prescription, a pharmacist can review it and send comments back to the same workstation. The inpatient nutrition system is live. We have tested the follow-up integration and tried the hardware on site."),
      sections: [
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
          text: t("部署前先核对现有医院信息系统（HIS）的对接清单，再在测试环境走通关键流程。2026 年 11 月，随访系统先完成 HIS 测试环境接口联调，随后到医院测试随访硬件。", "Before deployment, we review the HIS integration checklist and run the main workflows in a test environment. In November 2026, we tested the follow-up interfaces there before taking the equipment to the hospital for on-site testing."),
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
          status: '已实现',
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
        },
        {
          name: t("usesoon 海外站", "usesoon · International website"),
          status: '已实现',
          summary: t("向海外采购商介绍咖啡、茶包和食用油等领域的滤纸产品与应用。", "Introduces overseas buyers to filter papers for coffee, tea bags and cooking oil."),
        },
        {
          name: t("海南生态管理大屏", "Hainan environmental dashboard"),
          status: '已上线',
          summary: t("通过图表集中展示海南各项生态管理指标。", "A single dashboard for comparing environmental indicators across Hainan."),
        },
      ],
    },
  ];
  return { cases, projectGroups };
}

const chinese = catalog(translator(false));
const english = catalog(translator(true));
export const { cases } = chinese;

export function projectsFor(en: boolean) {
  return en ? english : chinese;
}
