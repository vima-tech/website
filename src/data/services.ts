// 服务与价格：服务页和首页共用。
type T = (zh: string, en: string) => string;

export interface ServiceItem {
  id: string;
  name: string;
  shortFit: string;
  fit: string;
  deliver: string;
  exclude: string;
  period: string;
  price: string;
}

export function servicesFor(t: T): ServiceItem[] {
  return [
    {
      id: 'tools',
      name: t('AI 提效小工具', 'Small internal tools'),
      shortFit: t(
        '把团队每天重复手工处理、容易出错的固定操作做成顺手的小工具。',
        'Automate one repetitive, error-prone manual workflow for your team.',
      ),
      fit: t(
        '有高频重复操作希望自动化的小团队，例如多部门表格汇总核对、邮件询价提取、会议纪要待办整理等固定流程。',
        'Small teams looking to automate a recurring daily workflow, such as merging and checking spreadsheets, extracting inquiries from emails or turning meeting notes into action items.',
      ),
      deliver: t(
        '1 个业务流程、1 个数据源的可直接运行小工具（网页或桌面程序），交付试用后含 1 轮调整及使用说明。',
        'A ready-to-use tool (web page or desktop app) covering one workflow and one data source, plus one revision round after trial use and user instructions.',
      ),
      exclude: t(
        '多系统对接、长期驻场支持。',
        'Multi-system integrations or long-term on-site staffing.',
      ),
      period: t('3–7 天', '3–7 days'),
      price: t('9,800 元起', 'From ¥9,800'),
    },
    {
      id: 'integration',
      name: t('系统对接与二次开发', 'System integration & custom features'),
      shortFit: t(
        '现有系统（HIS、ERP、小程序等）需扩展功能或对接新接口，不便等待原厂商排期。',
        'Extend features or connect new APIs for existing systems (HIS, ERP, mini programs).',
      ),
      fit: t(
        '现有系统（HIS、ERP、小程序等）需对接新接口或扩展功能，不便等待原厂商排期，或希望按实际业务独立推进定制。',
        'Organizations running an existing system (HIS, ERP or mini program) that need a new interface or custom feature on a predictable schedule.',
      ),
      deliver: t(
        '1 个标准接口（或约定功能包）、2 轮联调、测试与上线部署支持；内网环境另提供离线安装包与回滚方案。',
        'One standard interface (or agreed feature package), two rounds of joint integration testing, and deployment support, including offline installers and rollback plans for private networks.',
      ),
      exclude: t(
        '约定范围外的额外接口（另行报价）、第三方系统本身的故障修复。',
        'Extra interfaces beyond the agreed scope (quoted separately) or fixing defects inside third-party systems.',
      ),
      period: t('1–3 周', '1–3 weeks'),
      price: t('19,800 元起', 'From ¥19,800'),
    },
    {
      id: 'mvp',
      name: t('行业系统 MVP', 'Business system MVP'),
      shortFit: t(
        '将明确的业务流程落地为可上线运行的首版系统，先小范围验证，确认有效后再扩展。',
        'Turn a defined business workflow into a live first release, then expand once proven.',
      ),
      fit: t(
        '计划将明确的业务流程落地为可正式上线的首版系统，希望先交付核心可用版本，在实际运行中验证有效后再逐步扩展。',
        'Teams turning a defined business workflow into a production-ready first system, starting with a focused release before expanding.',
      ),
      deliver: t(
        '核心业务流程可用版本、可逐条核对的验收清单、上线部署支持与操作培训材料。',
        'Core business workflows in a production-ready build, an itemized acceptance checklist, deployment support and user training materials.',
      ),
      exclude: t(
        '未经确认的范围蔓延、云资源与第三方通道采购费、长期驻场。',
        'Unapproved scope additions, cloud or third-party service fees, and long-term on-site staffing.',
      ),
      period: t('4–8 周', '4–8 weeks'),
      price: t('49,800 元起', 'From ¥49,800'),
    },
    {
      id: 'assessment',
      name: t('现有系统接管评估', 'Legacy system assessment'),
      shortFit: t(
        '存量系统缺乏维护或文档不全，在决定续改还是重构前，先通过代码体检理清风险、路线与成本。',
        'Code and risk checkup for unmaintained systems to clarify whether to refactor or rebuild.',
      ),
      fit: t(
        '存量系统缺乏维护、文档缺失或改动频出故障，希望在投入正式改造预算前，先客观评估系统现状、可行路线与预估成本。',
        'An existing system lacks active maintenance or documentation, and you need an objective view of technical risks, remediation options and estimated costs before committing budget.',
      ),
      deliver: t(
        '架构与代码体检报告、现存隐患与风险清单、分阶段改造路线及后续工作量与成本估算。',
        'Architecture and code health report, risk checklist, phased remediation roadmap, and effort and cost estimates.',
      ),
      exclude: t(
        '评估阶段直接修改生产环境代码或紧急故障抢修（确认改造方案后另行报价实施）。',
        'Modifying production code or emergency repairs during the assessment (remediation is quoted separately after review).',
      ),
      period: t('3–5 天', '3–5 days'),
      price: t('9,800 元起', 'From ¥9,800'),
    },
    {
      id: 'medical',
      name: t('医院专科模块合作', 'Hospital specialty modules'),
      shortFit: t(
        '基于 MedAtlas 接入审方、输血、随访、临床营养与绩效等专科能力，与医院现有医护工作站打通。',
        'Integrate MedAtlas modules for prescription review, transfusion, follow-up and nutrition into existing clinical workstations.',
      ),
      fit: t(
        'HIS 厂商、医疗信息化服务商和医院信息科，需要补齐专科业务能力并与现有医护工作站打通。',
        'HIS vendors, healthcare IT providers and hospital IT teams integrating specialist clinical capabilities into existing workstations.',
      ),
      deliver: t(
        'MedAtlas 旗下的审方、输血、随访、临床营养、绩效等专科模块；软件授权、部署实施、接口联调、操作培训分别计价，按接入范围评估。',
        'MedAtlas modules for prescription review, transfusion, follow-up, clinical nutrition and performance. Licensing, deployment, interface integration and training are itemized by scope.',
      ),
      exclude: t(
        '医院原有 HIS/LIS/EMR 系统侧的接口改造费用（需原厂商配合开放接口）。',
        'Interface development inside the hospital’s existing HIS/LIS/EMR (requires interface support from the existing vendor).',
      ),
      period: t('按接入范围评估', 'Scoped by module'),
      price: t('按项目报价', 'Quoted per project'),
    },
  ];
}

export function serviceTermsFor(t: T) {
  return [
    {
      k: t('质保与维护', 'Warranty'),
      items: [
        t(
          '上线后 6 个月内，免费修复交付范围内的软件缺陷。',
          'Free fixes for defects within the delivered scope for 6 months after launch.',
        ),
        t(
          '新功能、业务流程变化、第三方接口变动不属于免费质保，先评估报价、双方确认后再开发。',
          'New features, workflow changes and third-party API changes are outside free warranty; they are quoted and confirmed before work begins.',
        ),
        t(
          '质保期满后维护可选，不强制捆绑：基础维护 3,000 元/年起，标准维护为项目金额的 10%–15%/年；不购买维护包也可按次付费处理。',
          'Ongoing maintenance is optional, never bundled: basic plans start at ¥3,000/year, standard plans at 10%–15% of contract value/year, or pay per incident without a retainer.',
        ),
      ],
    },
    {
      k: t('付款与发票', 'Payment & tax'),
      items: [
        t(
          '小项目分两期：50% 启动、50% 验收；较大项目分三期：50% 启动、30% 联调或试运行、20% 验收。',
          'Small projects pay in two milestones (50% kickoff, 50% acceptance); larger projects in three (50% kickoff, 30% integration or pilot, 20% acceptance).',
        ),
        t(
          '页面所列均为不含税起步价，周期自需求确认及接口、数据就绪起算；可开具增值税普通发票或专用发票，税率与税额在报价单中列明。',
          'Listed prices are tax-exclusive starting points, and timelines start once requirements, data and access are ready. Official VAT invoices (regular or special) are available, with tax rate and amount itemized on the quote.',
        ),
        t(
          '服务器、云资源、硬件设备、第三方接口与短信等费用另计。',
          'Servers, cloud resources, hardware, third-party APIs and SMS fees are billed separately.',
        ),
      ],
    },
    {
      k: t('合作方式', 'How we work'),
      items: [
        t(
          '直接与开发者本人沟通，没有销售和项目经理层层转达；首次可免费沟通 30 分钟，结合现有实际操作评估可行性与大致预算。',
          'You communicate directly with the developer, with no sales reps or project managers relaying messages. Start with a free 30-minute consultation to assess feasibility and budget against your current workflow.',
        ),
        t(
          '合同、发票、部署文档及定制项目源码的交付范围，均在立项前写进报价单。远程合作为主，石家庄和京津冀地区可上门对接。',
          'Contract terms, invoicing, deployment docs and source-code handover scope for custom builds are written into the quote upfront. Mostly remote, with on-site visits available in Shijiazhuang and the Beijing–Tianjin–Hebei area.',
        ),
      ],
    },
    {
      k: t('不承接', 'Not a fit'),
      items: [
        t(
          '预算低于 9,800 元的定制开发、无明确对接负责人和验收标准的项目、要求无限改稿或长期驻场的项目。',
          'Custom builds with budgets under ¥9,800, projects without a clear point of contact or acceptance criteria, unlimited revisions, or long-term on-site staffing.',
        ),
      ],
    },
  ];
}

export function serviceFaqsFor(t: T) {
  return [
    {
      q: t('网上两千块也能做一套系统，报价差异主要在哪里？', 'Systems are sometimes advertised online for ¥2,000. Where does the price difference come from?'),
      a: [
        t(
          '两千块买到的通常是一套能跑的现成模板或代码骨架。系统真正投入日常业务，还需要部署到你的环境、导入历史数据、与现有系统联调、给使用人员做培训，以及上线后出问题有人响应处理。这些交付责任不会因为 AI 写代码变快而消失。这里的报价包含开发、部署、联调和 6 个月质保，范围与验收标准写进报价单，交付的是“能上线、能验收、有人负责”的可用系统。',
          '¥2,000 typically buys an off-the-shelf template or runnable code skeleton. Putting software into daily operations still requires environment deployment, data migration, integration testing, staff training and post-launch accountability. AI speeds up coding, not those delivery responsibilities. My quotes cover development, deployment, integration and a 6-month warranty with written acceptance criteria, so you receive a live, supported system.',
        ),
        t(
          '如果现阶段只是快速验证一个概念、暂不考虑后续维护，低价模板会更划算；如果系统需要稳定承载实际业务，欢迎进一步沟通。',
          'If you only need a quick concept mockup without ongoing maintenance, a low-cost template is often more economical. If the software needs to run real daily operations reliably, feel free to get in touch.',
        ),
      ],
    },
    {
      q: t('开发过程中需要调整细节或增加新功能怎么处理？', 'How are adjustments or new features handled mid-project?'),
      a: [
        t(
          '报价单约定范围内的界面文案与交互细节微调，已包含在试用调整轮次内，不额外收费。若涉及新增业务流程、新接外部接口或原定规则变更，会先单独评估周期与费用，经双方确认后再实施，不会事后临时加价。',
          'Copy tweaks and minor usability adjustments within the agreed scope are covered in the included revision round. If you need new workflows, extra interfaces or rule changes, I estimate the added time and cost upfront and proceed only after confirmation.',
        ),
      ],
    },
    {
      q: t('交付时是否包含源码？后续不买维护包能否自行维护？', 'Do I receive the source code, and can my team maintain it without a retainer?'),
      a: [
        t(
          '定制开发项目按报价单约定交付完整源码、数据结构说明、部署文档与操作指南，团队技术人员可随时独立接手。医院专科模块合作按产品授权与接口文档方式交付。年度维护包完全自愿，无任何后续绑定条款。',
          'Custom builds include full source code, database notes, deployment documentation and user guides as specified in the quote, so your own engineers can take over anytime. Hospital specialty modules are delivered under module licensing with integration docs. Annual maintenance retainers are completely optional with no lock-in.',
        ),
      ],
    },
  ];
}

export function processFor(t: T) {
  return [
    {
      name: t('沟通', 'Consult'),
      text: t('结合现有实际操作梳理使用角色与耗时环节，确认需要解决的问题与完成标准。', 'Review the current workflow, identify bottlenecks and agree on what counts as done.'),
    },
    {
      name: t('报价', 'Scope & quote'),
      text: t('将功能范围、交付物和验收标准列成清单，双方确认总价与分期节点后启动。', 'Put scope, deliverables and acceptance criteria in writing, then confirm fixed price and milestones before kickoff.'),
    },
    {
      name: t('开发验收', 'Build & verify'),
      text: t('先交付核心可用版本，在真实环境按验收清单逐条核对，完成联调后上线。', 'Deliver a working build early, verify each item against the checklist, and complete integration testing before launch.'),
    },
    {
      name: t('交接维护', 'Hand over'),
      text: t('部署上线并移交文档与培训材料；上线后 6 个月质保期内免费修复缺陷，后续维护按需可选。', 'Deploy, hand over documentation and training materials, cover in-scope defects free for 6 months, with optional maintenance afterwards.'),
    },
  ];
}
