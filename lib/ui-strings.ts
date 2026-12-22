// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  dropQuestion:'工资降回原数，为什么扣税还高？',
  dropAnswer:'1 月和 3 月的应发工资都是 16,000 元，但 3 月新增的 10,000 元税基已全部落在 10% 档，所以应扣 1,000 元，比 1 月多 700 元。',
  sampleBasis:'用工资个税计算器核对同一单位的 1 至 3 月工资：每月个人缴费 1,000 元，常规减除费用 5,000 元，无其他扣除。',
  bracket:'1 月税基 10,000 元，按 3% 扣 300 元。2 月新增税基 30,000 元，其中 26,000 元仍按 3% 算，超过累计 36,000 元的 4,000 元按 10% 算，合计应扣 1,180 元。跨档后，之前的收入不会全部改按 10% 计算。',
  priorQuestion:'上月多扣了20元，本月怎么核对？',
  priorAnswer:'把 2 月实扣改为工资条上的 1,200 元。到 3 月累计应预扣仍是 2,480 元，减去前两月实扣 300 + 1,200 元，3 月应扣就从 1,000 元降为 980 元。',
  checkDelta:'差额看当月实扣减应扣。若 3 月仍实扣 1,000 元，差额为 +20 元；若实扣 980 元，差额就是 0。两个月的差额不能直接相加，因为 3 月应扣已经考虑了此前实扣。',
  normalCaption:'逐月核对：实扣与应扣一致（元）',priorCaption:'逐月核对：2 月实扣 1,200 元（单位：元）',
  loadNormal:'载入跨档示例试算',loadPrior:'载入多扣示例试算',restore:'返回原输入',trial:'示例试算中',trialHint:'试算时保留原输入，返回后放弃示例修改。',updated:'算例更新于',contribution:'个人缴费',

  email:'回复邮箱',message:'留言内容',submit:'提交留言',sending:'正在提交',sent:'留言已保存。',failed:'留言未保存，请检查邮箱和留言后重试。',limited:'提交过于频繁，请稍后再试。',monthly:'月付',annual:'年付',free:'免费核对工资',paused:'订阅暂未开放',contents:'本页内容',

  month:'月',monthUnit:'个月',year:'2026 年',start:'任职起月',end:'核对月',gross:'应发工资',social:'个人社保公积金',extra:'专项附加扣除',paid:'实扣个税',exempt:'免税收入',special:'计税专项扣除',other:'其他法定扣除',relief:'减免税额',adjust:'实发增减',expense:'确认累计减除费用',estimate:'历史缺项',keep:'保留缺项',byDue:'按应扣补算',options:'更多扣除与实发调整',yuan:'元',none:'没有填 0',optional:'未知可留空',defaultSpecial:'默认个人实缴',defaultExpense:'默认每月累计 5,000 元',signed:'增为正，减为负',
  run:'核对个税',missing:'请先填写',fix:'请更正',working:'正在核对',progress:'已核对',required:'请填写金额，没有填 0',format:'请填数字，整数最多十位，小数最多两位',negative:'不能为负数',excess:'不能超过当月应发工资',order:'核对月不能早于任职起月',
  due:'本月应扣',net:'预计到手',actual:'累计已扣',known:'已填合计',over:'多扣',under:'少扣',match:'一致',gap:'缺项',pending:'待补实扣',estimated:'含补估',compare:'预扣核对',tax:'累计应预扣',base:'累计税基',prior:'此前已扣',priorEst:'此前已扣（含补估）',subtotal:'累计应发',details:'查看逐月税档与算式',edit:'修改',recurring:'的工资、五险一金和专项附加扣除已按原核对月预填，请逐月核实并填写实扣。',copyPrior:'沿用上月金额',paidMissing:'实扣缺项：',gapNotice:'补全此前实扣或在更多选项中选择按应扣补算。',editHint:'核对扣除项',reset:'清空重算',before:'实扣',expected:'应扣',
  skip:'跳至正文',menu:'菜单',nav:'主导航',close:'关闭菜单',credit:'由 ShipSite 构建',faq:'常见问题',home:'个人所得税计算器',back:'返回核对个税',
  floor:'（最低为零）',csv:'导出复核表 CSV', basis:'2026 年居民工资累计预扣估算（元）', sample:'载入公开算例', replace:'将替换当前填写的所有月份。',diff:'实扣差额',rule:'2026 年标准累计预扣',zero:'默认 0', saved:'已生成下载文件，请妥善保管。',open:'展开扣除明细',adjusted:'包含实发增减',
  // toolErrorTooLarge: "This file is over {limit}. Trim it or pick a smaller one.",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
