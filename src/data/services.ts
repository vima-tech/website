// 服务与价格：服务页和首页共用。起步价 2026-12-18 按负责人要求在成本加成价（2 万/4 周、4 万/7 周）基础上对半砍。
type T = (zh: string, en: string) => string;

export function servicesFor(t: T) {
  return [
    {
      id: 'tools',
      name: t('AI 提效小工具', 'Small internal tools'),
      fit: t('团队每天在重复同一个操作：汇总几张表、从邮件里抄询价、会后整理待办。', 'Your team repeats the same task every day: merging spreadsheets, copying inquiries from emails or listing tasks after meetings.'),
      deliver: t('一个能直接用的小工具（网页或本机程序）和使用说明。先交给一位同事试用几天，按反馈再改一轮。', 'A working tool (web page or desktop program) with instructions. One colleague tries it for a few days, then I revise it once based on feedback.'),
      period: t('约 1 周', 'About 1 week'),
      price: t('1 万元起', 'From ¥10,000'),
    },
    {
      id: 'integration',
      name: t('系统对接与二次开发', 'Integrations and custom features'),
      fit: t('已经有系统（HIS、ERP、小程序等），要加功能或接接口，原厂商排不上期。', 'You already run a system such as a HIS, ERP or mini program and need new features or interfaces your vendor cannot schedule.'),
      deliver: t('接口联调、新功能、测试环境验收，以及部署说明和回滚方案。内网环境另出离线安装包。', 'Interface testing, new features and acceptance in a test environment, plus deployment notes and a rollback plan. Offline installers for private networks.'),
      period: t('约 2 周', 'About 2 weeks'),
      price: t('2 万元起', 'From ¥20,000'),
    },
    {
      id: 'medical',
      name: t('医院专科模块合作', 'Hospital specialty modules'),
      fit: t('HIS 厂商、医疗信息化服务商和医院信息科，需要补齐专科功能。', 'HIS vendors, healthcare IT providers and hospital IT teams who need specialist workflows.'),
      deliver: t('把 MedAtlas 的审方、输血、随访、营养、绩效等模块接进现有医生和护士工作站，一起做接口联调和现场测试。', 'MedAtlas modules for prescription review, transfusion, follow-up, nutrition and performance, connected to existing workstations, with joint integration and on-site testing.'),
      period: t('周期看接入的模块', 'Timeline depends on modules'),
      price: t('按项目报价', 'Quoted per project'),
    },
  ];
}

export function serviceTermsFor(t: T) {
  return [
    { k: t('第一步', 'First step'), v: t('免费沟通 30 分钟：你讲一次现在的实际操作，我告诉你能不能做、大概多久、多少钱。', 'A free 30-minute call. Walk me through the task as it is done today and I will tell you whether it can be done, how long it takes and roughly what it costs.') },
    { k: t('报价', 'Quote'), v: t('需求拆成能验收的条目后出正式报价单，含上线实施。', 'After we list the acceptance criteria, you get a formal quote that includes deployment.') },
    { k: t('质保', 'Warranty'), v: t('上线后 12 个月内免费修复缺陷；之后可选年度运维，每年为合同额的 15%。', 'Defects are fixed free for 12 months after launch. Annual maintenance is optional afterwards at 15% of the contract value per year.') },
    { k: t('需求变更', 'Changes'), v: t('超出约定范围的改动按 1,200 元/人天计。', 'Work beyond the agreed scope is billed at ¥1,200 per person-day.') },
    { k: t('地点', 'Location'), v: t('远程为主；石家庄和京津冀可以上门。', 'Mostly remote. On-site visits in Shijiazhuang and the Beijing–Tianjin–Hebei area.') },
  ];
}

export function processFor(t: T) {
  return [
    { name: t('沟通', 'Talk'), text: t('看一次实际操作，确认谁在用、哪一步最费时间、做到什么程度算完成。', 'Watch the task once and agree on who uses it, where time is lost and what counts as done.') },
    { name: t('报价', 'Quote'), text: t('把需求写成能验收的条目，给出周期和报价单，双方确认后开工。', 'Turn the needs into acceptance criteria, then agree on the schedule and quote.') },
    { name: t('开发验收', 'Build and test'), text: t('分批交付，每批在浏览器里按验收条目走一遍，业务规则的取舍随时找你确认。', 'Deliver in batches and check each one in a browser against the criteria. Business-rule decisions come back to you.') },
    { name: t('交接维护', 'Hand over'), text: t('部署上线，交付部署说明和操作演示；质保期内的问题免费修。', 'Deploy, hand over the deployment notes and a walkthrough, and fix defects free during the warranty.') },
  ];
}
