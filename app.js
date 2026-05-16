// ============================================================
// Cashflow — simple monthly cash flow visualizer
// ============================================================

const STORAGE_KEY = "cashflow.v1";

const CATEGORY_KEYWORDS = {
  // Extra income — checked first so "salary"/"income" don't fall through.
  income: [
    "bonus", "income", "side income", "freelance", "gift", "salary", "paycheck",
    "보너스", "수입", "부수입", "프리랜스", "용돈", "월급",
  ],
  saving: ["saving", "save", "savings", "저축"],
  investment: ["invest", "investment", "stock", "stocks", "주식", "투자"],
  rent: ["rent", "월세"],
  subscriptions: ["netflix", "spotify", "subscription", "구독"],
  car: [
    "car", "gas", "insurance", "maintenance",
    "자동차", "기름", "보험"
  ],
};

const CATEGORY_KEY_TO_T = {
  rent: "catRent",
  subscriptions: "catSubs",
  car: "catCar",
  other: "catOther",
  saving: "catSaving",
  investment: "catInvestment",
  income: "catIncome",
};

// Translated category labels via t()
function categoryLabel(cat) { return t(CATEGORY_KEY_TO_T[cat] || cat); }

// ----- i18n -----
const LANGUAGES = ["zh", "en", "fr", "de", "ja", "ko", "es"];
const LOCALE_MAP = {
  en: "en-US", ko: "ko-KR", zh: "zh-CN", ja: "ja-JP",
  es: "es-ES", fr: "fr-FR", de: "de-DE",
};

const TRANSLATIONS = {
  en: {
    cashflow: "Cashflow", myAssets: "My Assets",
    setIncomeTitle: "Set this month's income", setIncomeBtn: "Set income",
    editIncome: "Edit income", monthlyCashflow: "Monthly Cash Flow",
    addBtn: "Add", thisMonth: "This month",
    noTx: "No transactions yet. Add one above.",
    previousMonths: "Previous months",
    catRent: "Rent", catSubs: "Subscriptions", catCar: "Car / Maintenance",
    catOther: "Other Spending", catSaving: "Saving", catInvestment: "Investment", catIncome: "Income",
    editTransaction: "Edit transaction", amount: "Amount",
    description: "Description", category: "Category",
    delete: "Delete", cancel: "Cancel", save: "Save",
    financialAccounts: "Financial Accounts", physicalAssets: "Physical Assets",
    checking: "Checking", savingAccount: "Saving Account",
    investment: "Investment", cashEmergency: "Cash / Emergency",
    realEstate: "Real Estate",
    currentValue: "Current Value", principal: "Principal",
    investmentBreakdown: "Investment Breakdown",
    brokerage: "Brokerage", rothIra: "Tax-Advantaged Account", otherRetirement: "Other Retirement",
    totalAssets: "Total Assets", saveSnapshot: "Save snapshot",
    investmentGrowth: "Investment Growth", snapshots: "Snapshots",
    needTwoSnapshots: "Save at least two snapshots to see investment growth.",
    noSnapshots: 'No snapshots yet. Click "Save snapshot" to record your current asset state.',
    date: "Date", note: "Note", noteOptional: "optional, max 30 chars",
    total: "Total", language: "Language", currency: "Currency",
    welcome: "Welcome", gotIt: "Got it",
    welcomeBody:
      "This app is designed to help you understand your monthly cash flow " +
      "based on the income you enter. Spending becomes faded coins in the " +
      "Spending Basket, while saving and investing move money into separate " +
      "pockets. You can include only your paycheck, or include extra income " +
      "if that better matches your tracking style.",
    calendarLog: "Calendar Log", income: "Income", more: "more",
    prevMonth: "Previous month", nextMonth: "Next month", guide: "Guide",
    close: "Close", untitled: "Untitled",
    setIncomeHint: "Enter your paycheck — or paycheck plus extra income, whichever fits how you'd like to track.",
    txInputPlaceholder: 'e.g. "20.67 dinner", "1200 rent", "500 invest"',
    txHint: "Type an amount and a description. We'll guess the category.",
    myAssetsHint: "Set your current balances here. These are not connected to the monthly cashflow yet — just an overview of where your money sits.",
    spent: "Spent", saved: "Saved", invested: "Invested", remaining: "Remaining",
    noTxThisMonth: "No transactions for this month.",
    timeInfo: "{remaining} left / {n} days remaining",
    pouchMeta: "of {amount} income",
    deleteSnapshotConfirm: "Delete this snapshot?",
  },
  ko: {
    cashflow: "캐시플로우", myAssets: "내 자산",
    setIncomeTitle: "이번 달 수입 설정", setIncomeBtn: "수입 설정",
    editIncome: "수입 수정", monthlyCashflow: "월 현금 흐름",
    addBtn: "추가", thisMonth: "이번 달",
    noTx: "거래 내역이 없습니다. 위에서 추가해 보세요.",
    previousMonths: "이전 달",
    catRent: "월세", catSubs: "구독", catCar: "자동차/정비",
    catOther: "기타 지출", catSaving: "저축", catInvestment: "투자", catIncome: "수입",
    editTransaction: "거래 수정", amount: "금액",
    description: "설명", category: "카테고리",
    delete: "삭제", cancel: "취소", save: "저장",
    financialAccounts: "금융 계좌", physicalAssets: "실물 자산",
    checking: "입출금", savingAccount: "저축 계좌",
    investment: "투자", cashEmergency: "현금/비상금",
    realEstate: "부동산",
    currentValue: "현재 가치", principal: "원금",
    investmentBreakdown: "투자 내역",
    brokerage: "증권 계좌", rothIra: "절세계좌", otherRetirement: "기타 퇴직 연금",
    totalAssets: "총 자산", saveSnapshot: "스냅샷 저장",
    investmentGrowth: "투자 성장", snapshots: "스냅샷",
    needTwoSnapshots: "투자 성장을 보려면 최소 두 개의 스냅샷이 필요합니다.",
    noSnapshots: '스냅샷이 없습니다. "스냅샷 저장"을 눌러 현재 자산 상태를 기록하세요.',
    date: "날짜", note: "메모", noteOptional: "선택, 최대 30자",
    total: "총", language: "언어", currency: "통화",
    welcome: "환영합니다", gotIt: "확인",
    welcomeBody:
      "이 앱은 입력한 수입을 기준으로 월간 현금 흐름을 시각적으로 이해할 수 있도록 도와줍니다. " +
      "지출은 흐릿한 동전이 되어 지출 바구니에 담기고, 저축과 투자는 각각 별도의 주머니로 이동합니다. " +
      "월급만 입력해도 되고, 추가 수입을 포함해도 됩니다.",
    calendarLog: "캘린더 기록", income: "수입", more: "더보기",
    prevMonth: "이전 달", nextMonth: "다음 달", guide: "가이드",
    close: "닫기", untitled: "제목 없음",
    setIncomeHint: "월급이나 추가 수입을 포함해 입력하세요.",
    txInputPlaceholder: '예: "20.67 저녁", "1200 월세", "500 투자"',
    txHint: "금액과 설명을 입력하면 카테고리를 자동으로 분류합니다.",
    myAssetsHint: "현재 잔액을 여기에서 설정하세요. 월간 현금 흐름과는 연결되지 않으며, 자산 현황을 한눈에 보기 위한 페이지입니다.",
    spent: "지출", saved: "저축", invested: "투자", remaining: "잔액",
    noTxThisMonth: "이번 달 거래 내역이 없습니다.",
    timeInfo: "잔액 {remaining} · {n}일 남음",
    pouchMeta: "수입 {amount} 중",
    deleteSnapshotConfirm: "이 스냅샷을 삭제할까요?",
  },
  zh: {
    cashflow: "现金流", myAssets: "我的资产",
    setIncomeTitle: "设置本月收入", setIncomeBtn: "设置收入",
    editIncome: "编辑收入", monthlyCashflow: "月度现金流",
    addBtn: "添加", thisMonth: "本月",
    noTx: "暂无交易。请在上面添加。",
    previousMonths: "过往月份",
    catRent: "房租", catSubs: "订阅", catCar: "汽车/维护",
    catOther: "其他支出", catSaving: "储蓄", catInvestment: "投资", catIncome: "收入",
    editTransaction: "编辑交易", amount: "金额",
    description: "描述", category: "类别",
    delete: "删除", cancel: "取消", save: "保存",
    financialAccounts: "金融账户", physicalAssets: "实物资产",
    checking: "活期账户", savingAccount: "储蓄账户",
    investment: "投资", cashEmergency: "现金/应急金",
    realEstate: "房地产",
    currentValue: "当前价值", principal: "本金",
    investmentBreakdown: "投资明细",
    brokerage: "证券账户", rothIra: "税收优惠账户", otherRetirement: "其他退休账户",
    totalAssets: "总资产", saveSnapshot: "保存快照",
    investmentGrowth: "投资增长", snapshots: "快照",
    needTwoSnapshots: "至少保存两个快照才能查看投资增长。",
    noSnapshots: '暂无快照。点击"保存快照"记录当前资产状态。',
    date: "日期", note: "备注", noteOptional: "可选，最多30字符",
    total: "总计", language: "语言", currency: "货币",
    welcome: "欢迎", gotIt: "好的",
    welcomeBody:
      "本应用帮助你基于输入的收入直观地理解每月的现金流。" +
      "支出会变成褪色的硬币放入支出篮，储蓄和投资则会进入各自独立的口袋。" +
      "你可以只记录工资，也可以加入额外收入。",
    calendarLog: "日历记录", income: "收入", more: "更多",
    prevMonth: "上个月", nextMonth: "下个月", guide: "指南",
    close: "关闭", untitled: "未命名",
    setIncomeHint: "请输入工资，或工资加上额外收入。",
    txInputPlaceholder: '例如："20.67 晚餐"、"1200 房租"、"500 投资"',
    txHint: "输入金额和描述，我们会自动分类。",
    myAssetsHint: "在这里设置当前余额。这些数值不会与月度现金流相连，仅作为资产总览。",
    spent: "已支出", saved: "已储蓄", invested: "已投资", remaining: "剩余",
    noTxThisMonth: "本月暂无交易记录。",
    timeInfo: "剩余 {remaining} / 还剩 {n} 天",
    pouchMeta: "占收入 {amount}",
    deleteSnapshotConfirm: "确定删除此快照？",
  },
  ja: {
    cashflow: "キャッシュフロー", myAssets: "資産",
    setIncomeTitle: "今月の収入を設定", setIncomeBtn: "収入を設定",
    editIncome: "収入を編集", monthlyCashflow: "月間キャッシュフロー",
    addBtn: "追加", thisMonth: "今月",
    noTx: "取引がありません。上に追加してください。",
    previousMonths: "過去の月",
    catRent: "家賃", catSubs: "サブスク", catCar: "車・整備",
    catOther: "その他の支出", catSaving: "貯蓄", catInvestment: "投資", catIncome: "収入",
    editTransaction: "取引を編集", amount: "金額",
    description: "説明", category: "カテゴリ",
    delete: "削除", cancel: "キャンセル", save: "保存",
    financialAccounts: "金融口座", physicalAssets: "実物資産",
    checking: "当座預金", savingAccount: "貯蓄口座",
    investment: "投資", cashEmergency: "現金・緊急資金",
    realEstate: "不動産",
    currentValue: "現在価値", principal: "元本",
    investmentBreakdown: "投資内訳",
    brokerage: "証券口座", rothIra: "税制優遇口座", otherRetirement: "その他の退職口座",
    totalAssets: "総資産", saveSnapshot: "スナップショット保存",
    investmentGrowth: "投資成長", snapshots: "スナップショット",
    needTwoSnapshots: "投資成長を見るには最低2つのスナップショットを保存してください。",
    noSnapshots: 'スナップショットがありません。"スナップショット保存"をクリックしてください。',
    date: "日付", note: "メモ", noteOptional: "任意、最大30文字",
    total: "合計", language: "言語", currency: "通貨",
    welcome: "ようこそ", gotIt: "了解",
    welcomeBody:
      "このアプリは、入力した収入をもとに月間のキャッシュフローを視覚的に把握できるように作られています。" +
      "支出は色あせたコインとなって支出バスケットに入り、貯蓄と投資はそれぞれ別のポケットへ移動します。" +
      "給料だけでも、追加収入を含めてもかまいません。",
    calendarLog: "カレンダー記録", income: "収入", more: "もっと",
    prevMonth: "前月", nextMonth: "翌月", guide: "ガイド",
    close: "閉じる", untitled: "無題",
    setIncomeHint: "給料、または給料に追加収入を含めて入力してください。",
    txInputPlaceholder: '例：「20.67 夕食」、「1200 家賃」、「500 投資」',
    txHint: "金額と説明を入力すると、自動でカテゴリを分類します。",
    myAssetsHint: "現在の残高をここで設定します。月間キャッシュフローとは連動せず、資産の概要を確認するためのページです。",
    spent: "支出", saved: "貯蓄額", invested: "投資額", remaining: "残額",
    noTxThisMonth: "今月の取引はありません。",
    timeInfo: "残額 {remaining} / 残り {n} 日",
    pouchMeta: "収入 {amount} のうち",
    deleteSnapshotConfirm: "このスナップショットを削除しますか？",
  },
  es: {
    cashflow: "Flujo de caja", myAssets: "Mis activos",
    setIncomeTitle: "Establecer ingresos del mes", setIncomeBtn: "Establecer",
    editIncome: "Editar ingresos", monthlyCashflow: "Flujo de caja mensual",
    addBtn: "Añadir", thisMonth: "Este mes",
    noTx: "Aún no hay transacciones. Añade una arriba.",
    previousMonths: "Meses anteriores",
    catRent: "Alquiler", catSubs: "Suscripciones", catCar: "Coche / Mantenimiento",
    catOther: "Otros gastos", catSaving: "Ahorros", catInvestment: "Inversión", catIncome: "Ingresos",
    editTransaction: "Editar transacción", amount: "Cantidad",
    description: "Descripción", category: "Categoría",
    delete: "Eliminar", cancel: "Cancelar", save: "Guardar",
    financialAccounts: "Cuentas financieras", physicalAssets: "Activos físicos",
    checking: "Cuenta corriente", savingAccount: "Cuenta de ahorros",
    investment: "Inversión", cashEmergency: "Efectivo / Emergencia",
    realEstate: "Bienes raíces",
    currentValue: "Valor actual", principal: "Principal",
    investmentBreakdown: "Desglose de inversión",
    brokerage: "Corretaje", rothIra: "Cuenta con ventajas fiscales", otherRetirement: "Otra jubilación",
    totalAssets: "Activos totales", saveSnapshot: "Guardar instantánea",
    investmentGrowth: "Crecimiento de inversión", snapshots: "Instantáneas",
    needTwoSnapshots: "Guarda al menos dos instantáneas para ver el crecimiento.",
    noSnapshots: 'Sin instantáneas. Haz clic en "Guardar instantánea".',
    date: "Fecha", note: "Nota", noteOptional: "opcional, máx 30 caracteres",
    total: "Total", language: "Idioma", currency: "Moneda",
    welcome: "Bienvenido", gotIt: "Entendido",
    welcomeBody:
      "Esta aplicación te ayuda a entender tu flujo de caja mensual a partir de los ingresos que introduces. " +
      "El gasto se convierte en monedas desvanecidas dentro de la Cesta de Gastos, mientras que el ahorro y la inversión " +
      "van a bolsillos separados. Puedes incluir solo tu nómina o añadir ingresos extra si encaja mejor con tu seguimiento.",
    calendarLog: "Registro del calendario", income: "Ingresos", more: "más",
    prevMonth: "Mes anterior", nextMonth: "Mes siguiente", guide: "Guía",
    close: "Cerrar", untitled: "Sin título",
    setIncomeHint: "Introduce tu nómina, o nómina más ingresos adicionales.",
    txInputPlaceholder: 'ej. "20.67 cena", "1200 alquiler", "500 inversión"',
    txHint: "Escribe una cantidad y una descripción. Adivinaremos la categoría.",
    myAssetsHint: "Establece aquí tus saldos actuales. No están conectados al flujo de caja mensual; solo una visión general de tus activos.",
    spent: "Gastado", saved: "Ahorrado", invested: "Invertido", remaining: "Restante",
    noTxThisMonth: "No hay transacciones este mes.",
    timeInfo: "Quedan {remaining} / {n} días restantes",
    pouchMeta: "de {amount} de ingresos",
    deleteSnapshotConfirm: "¿Eliminar esta instantánea?",
  },
  fr: {
    cashflow: "Trésorerie", myAssets: "Mes actifs",
    setIncomeTitle: "Définir les revenus du mois", setIncomeBtn: "Définir",
    editIncome: "Modifier le revenu", monthlyCashflow: "Trésorerie mensuelle",
    addBtn: "Ajouter", thisMonth: "Ce mois",
    noTx: "Aucune transaction. Ajoutez-en une ci-dessus.",
    previousMonths: "Mois précédents",
    catRent: "Loyer", catSubs: "Abonnements", catCar: "Voiture / Entretien",
    catOther: "Autres dépenses", catSaving: "Épargne", catInvestment: "Investissement", catIncome: "Revenu",
    editTransaction: "Modifier la transaction", amount: "Montant",
    description: "Description", category: "Catégorie",
    delete: "Supprimer", cancel: "Annuler", save: "Enregistrer",
    financialAccounts: "Comptes financiers", physicalAssets: "Actifs physiques",
    checking: "Compte courant", savingAccount: "Compte d'épargne",
    investment: "Investissement", cashEmergency: "Liquidités / Urgence",
    realEstate: "Immobilier",
    currentValue: "Valeur actuelle", principal: "Principal",
    investmentBreakdown: "Répartition des investissements",
    brokerage: "Courtage", rothIra: "Compte fiscal avantageux", otherRetirement: "Autre retraite",
    totalAssets: "Actifs totaux", saveSnapshot: "Enregistrer un instantané",
    investmentGrowth: "Croissance des investissements", snapshots: "Instantanés",
    needTwoSnapshots: "Enregistrez au moins deux instantanés pour voir la croissance.",
    noSnapshots: 'Aucun instantané. Cliquez sur "Enregistrer un instantané".',
    date: "Date", note: "Note", noteOptional: "facultatif, 30 caractères max",
    total: "Total", language: "Langue", currency: "Devise",
    welcome: "Bienvenue", gotIt: "Compris",
    welcomeBody:
      "Cette application vous aide à comprendre votre trésorerie mensuelle à partir du revenu saisi. " +
      "Les dépenses deviennent des pièces estompées dans la Corbeille des dépenses, tandis que l'épargne et l'investissement " +
      "vont dans des poches distinctes. Vous pouvez n'inclure que votre salaire, ou ajouter des revenus supplémentaires.",
    calendarLog: "Journal du calendrier", income: "Revenus", more: "plus",
    prevMonth: "Mois précédent", nextMonth: "Mois suivant", guide: "Guide",
    close: "Fermer", untitled: "Sans titre",
    setIncomeHint: "Saisissez votre salaire, ou votre salaire plus un revenu supplémentaire.",
    txInputPlaceholder: 'ex. « 20.67 dîner », « 1200 loyer », « 500 investissement »',
    txHint: "Saisissez un montant et une description. Nous devinerons la catégorie.",
    myAssetsHint: "Définissez ici vos soldes actuels. Ils ne sont pas connectés à la trésorerie mensuelle — c'est juste un aperçu de votre patrimoine.",
    spent: "Dépensé", saved: "Épargné", invested: "Investi", remaining: "Reste",
    noTxThisMonth: "Aucune transaction ce mois-ci.",
    timeInfo: "Reste {remaining} / {n} jours restants",
    pouchMeta: "sur {amount} de revenus",
    deleteSnapshotConfirm: "Supprimer cet instantané ?",
  },
  de: {
    cashflow: "Cashflow", myAssets: "Vermögen",
    setIncomeTitle: "Einkommen dieses Monats", setIncomeBtn: "Festlegen",
    editIncome: "Einkommen bearbeiten", monthlyCashflow: "Monatlicher Cashflow",
    addBtn: "Hinzufügen", thisMonth: "Diesen Monat",
    noTx: "Noch keine Transaktionen. Oben hinzufügen.",
    previousMonths: "Vergangene Monate",
    catRent: "Miete", catSubs: "Abonnements", catCar: "Auto / Wartung",
    catOther: "Sonstige Ausgaben", catSaving: "Sparen", catInvestment: "Investition", catIncome: "Einnahme",
    editTransaction: "Transaktion bearbeiten", amount: "Betrag",
    description: "Beschreibung", category: "Kategorie",
    delete: "Löschen", cancel: "Abbrechen", save: "Speichern",
    financialAccounts: "Finanzkonten", physicalAssets: "Sachwerte",
    checking: "Girokonto", savingAccount: "Sparkonto",
    investment: "Investition", cashEmergency: "Bargeld / Notfall",
    realEstate: "Immobilien",
    currentValue: "Aktueller Wert", principal: "Einlage",
    investmentBreakdown: "Investitionsaufteilung",
    brokerage: "Broker", rothIra: "Steuerbegünstigtes Konto", otherRetirement: "Sonstige Altersvorsorge",
    totalAssets: "Gesamtvermögen", saveSnapshot: "Snapshot speichern",
    investmentGrowth: "Investitionswachstum", snapshots: "Snapshots",
    needTwoSnapshots: "Mindestens zwei Snapshots speichern, um Wachstum zu sehen.",
    noSnapshots: 'Keine Snapshots. Klicken Sie auf "Snapshot speichern".',
    date: "Datum", note: "Notiz", noteOptional: "optional, max. 30 Zeichen",
    total: "Gesamt", language: "Sprache", currency: "Währung",
    welcome: "Willkommen", gotIt: "Verstanden",
    welcomeBody:
      "Diese App hilft Ihnen, Ihren monatlichen Cashflow auf Basis des eingegebenen Einkommens zu verstehen. " +
      "Ausgaben werden zu verblassten Münzen im Ausgaben-Korb, während Sparen und Investieren in eigene Taschen wandern. " +
      "Sie können nur Ihr Gehalt erfassen oder zusätzliches Einkommen einbeziehen.",
    calendarLog: "Kalenderprotokoll", income: "Einkommen", more: "mehr",
    prevMonth: "Vorheriger Monat", nextMonth: "Nächster Monat", guide: "Anleitung",
    close: "Schließen", untitled: "Ohne Titel",
    setIncomeHint: "Gehalt eingeben — oder Gehalt plus zusätzliches Einkommen, je nach Vorliebe.",
    txInputPlaceholder: 'z. B. „20.67 Abendessen", „1200 Miete", „500 Investition"',
    txHint: "Betrag und Beschreibung eingeben. Die Kategorie wird automatisch erkannt.",
    myAssetsHint: "Setzen Sie hier Ihre aktuellen Salden. Diese sind nicht mit dem monatlichen Cashflow verbunden — nur ein Überblick.",
    spent: "Ausgegeben", saved: "Gespart", invested: "Investiert", remaining: "Verbleibend",
    noTxThisMonth: "Keine Transaktionen in diesem Monat.",
    timeInfo: "{remaining} übrig / noch {n} Tage",
    pouchMeta: "von {amount} Einkommen",
    deleteSnapshotConfirm: "Diesen Snapshot löschen?",
  },
};

function t(key) {
  const lang = (state && state.settings && state.settings.language) || "en";
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  return dict[key] || TRANSLATIONS.en[key] || key;
}

// Translate + interpolate {placeholders}
function tFormat(key, vars) {
  let s = t(key);
  if (vars) {
    for (const k of Object.keys(vars)) {
      s = s.split("{" + k + "}").join(vars[k]);
    }
  }
  return s;
}

const SPEND_CATEGORIES = ["rent", "subscriptions", "car", "other"];

// ----- Storage -----
// Declared BEFORE `state = loadState()` so loadState's `for (const key of INVESTMENT_KEYS)`
// loop isn't blocked by TDZ — the previous order silently swallowed a ReferenceError
// inside loadState's try/catch and returned a fresh-empty investments object,
// which is why the breakdown values appeared to reset on reload.
const INVESTMENT_KEYS = ["brokerage", "rothIra", "otherRetirement"];

// ----- State -----
let state = loadState();
let editingId = null;
let editingMonth = null; // for edits coming from the archive modal
let editingIsIncome = false; // edit modal is open for monthly income, not a tx
let calendarMonth = null; // YYYY-MM, lazily set on first render

function defaultInvestments() {
  return {
    brokerage:       { principal: 0, value: 0 },
    rothIra:         { principal: 0, value: 0 },
    otherRetirement: { principal: 0, value: 0 },
  };
}

function loadState() {
  let s = {
    months: {},
    onboardingSeen: false,
    assets: {
      checking: 0,
      saving: 0,
      cash: 0,
      realEstate: 0,
      investments: defaultInvestments(),
    },
    snapshots: [],
    settings: { language: "en", currency: "USD" },
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      s = { ...s, ...parsed };

      const pa = parsed.assets || {};
      s.assets = {
        checking:   Number(pa.checking)   || 0,
        saving:     Number(pa.saving)     || 0,
        cash:       Number(pa.cash)       || 0,
        realEstate: Number(pa.realEstate) || 0,
        investments: defaultInvestments(),
      };

      if (pa.investments && typeof pa.investments === "object") {
        for (const key of INVESTMENT_KEYS) {
          const sub = pa.investments[key];
          if (sub && typeof sub === "object") {
            s.assets.investments[key] = {
              principal: Number(sub.principal) || 0,
              value:     Number(sub.value)     || 0,
            };
          }
        }
      } else if (typeof pa.investment === "number") {
        // Legacy: single investment number → put it into Brokerage current value
        s.assets.investments.brokerage.value = pa.investment;
      }

      s.snapshots = Array.isArray(parsed.snapshots) ? parsed.snapshots : [];

      const ps = parsed.settings || {};
      s.settings = {
        language: LANGUAGES.includes(ps.language) ? ps.language : "en",
        currency: typeof ps.currency === "string" ? ps.currency : "USD",
      };
    }
  } catch (e) { /* fall through */ }
  return s;
}

function totalInvestmentValue() {
  const inv = state.assets && state.assets.investments;
  if (!inv) return 0;
  return INVESTMENT_KEYS.reduce((sum, k) => sum + (Number(inv[k] && inv[k].value) || 0), 0);
}

function totalInvestmentPrincipal() {
  const inv = state.assets && state.assets.investments;
  if (!inv) return 0;
  return INVESTMENT_KEYS.reduce((sum, k) => sum + (Number(inv[k] && inv[k].principal) || 0), 0);
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ----- Helpers -----
function currentMonthKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key) {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(y, m - 1, 1);
  return d.toLocaleString(undefined, { month: "long", year: "numeric" });
}

function ensureMonth(key) {
  if (!state.months[key]) {
    state.months[key] = { income: 0, transactions: [] };
  }
  return state.months[key];
}

// Currencies that conventionally have no decimal subunit shown
const NO_DECIMAL_CURRENCIES = new Set(["JPY", "KRW"]);

function fmtMoney(amount, { signed = false } = {}) {
  const cur = (state && state.settings && state.settings.currency) || "USD";
  const lang = (state && state.settings && state.settings.language) || "en";
  const locale = LOCALE_MAP[lang] || "en-US";

  const wholeOnly = NO_DECIMAL_CURRENCIES.has(cur);
  const hasCents = !wholeOnly && Math.abs(amount % 1) > 0.0001;
  const minDigits = wholeOnly ? 0 : (hasCents ? 2 : 0);
  const maxDigits = wholeOnly ? 0 : 2;

  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: cur,
    minimumFractionDigits: minDigits,
    maximumFractionDigits: maxDigits,
  });

  const formatted = formatter.format(amount);
  if (signed && amount > 0) return `+${formatted}`;
  return formatted;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ----- Parser -----
function parseInput(text) {
  const t = text.trim();
  if (!t) return null;
  const m = t.match(/-?\d+(?:\.\d+)?/);
  if (!m) return null;
  const amount = parseFloat(m[0]);
  if (!isFinite(amount) || amount === 0) return null;
  const description = (t.slice(0, m.index) + t.slice(m.index + m[0].length))
    .replace(/\s+/g, " ")
    .trim();
  return {
    amount: Math.abs(amount),
    description: description || t("untitled"),
    category: categorize(description),
  };
}

function categorize(description) {
  const lower = description.toLowerCase();
  const has = (kw) => {
    if (/[가-힣]/.test(kw)) return lower.includes(kw);
    return new RegExp(`\\b${escapeRegex(kw)}\\b`, "i").test(lower);
  };
  for (const [cat, kws] of Object.entries(CATEGORY_KEYWORDS)) {
    if (kws.some(has)) return cat;
  }
  return "other";
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ----- Totals -----
function monthTotals(monthKey) {
  const month = state.months[monthKey];
  if (!month) {
    return {
      income: 0, extraIncome: 0, spent: 0, saved: 0, invested: 0,
      remaining: 0, byCategory: { rent: 0, subscriptions: 0, car: 0, other: 0 },
    };
  }
  let spent = 0, saved = 0, invested = 0, extraIncome = 0;
  const byCategory = { rent: 0, subscriptions: 0, car: 0, other: 0 };
  for (const tx of month.transactions) {
    if (tx.category === "saving") saved += tx.amount;
    else if (tx.category === "investment") invested += tx.amount;
    else if (tx.category === "income") extraIncome += tx.amount;
    else {
      spent += tx.amount;
      byCategory[tx.category] = (byCategory[tx.category] || 0) + tx.amount;
    }
  }
  const remaining = month.income + extraIncome - spent - saved - invested;
  return { income: month.income, extraIncome, spent, saved, invested, remaining, byCategory };
}

// ----- Coin rendering -----
function coinUnit(income) {
  // ~25 coins represent the full income; min unit $1
  const baseUnit = Math.max(1, Math.ceil(income / 25));
  return baseUnit;
}

function renderCoins(container, amount, type, unit) {
  container.innerHTML = "";
  if (amount <= 0) return;
  const count = Math.min(40, Math.max(1, Math.floor(amount / unit)));
  for (let i = 0; i < count; i++) {
    const c = document.createElement("div");
    c.className = `coin ${type}`;
    // Organic pile: small random rotation + stagger animation
    const rot = (Math.random() * 24 - 12).toFixed(1);
    const delay = (i * 22 + Math.random() * 30).toFixed(0);
    c.style.setProperty("--rot", `${rot}deg`);
    c.style.setProperty("--anim-delay", `${delay}ms`);
    c.style.animationDelay = `${delay}ms`;
    container.appendChild(c);
  }
}

// Render exactly one IOU note for a negative balance.
// `balance` is the actual cashflow remaining value (a negative number);
// no separate recalculation — the displayed amount is derived from this same value.
function renderIOUs(container, balance) {
  container.innerHTML = "";
  if (balance >= 0) return;
  // Always show fractional digits for currencies that have them (USD/EUR/GBP/etc),
  // 0 digits for whole-only currencies (JPY/KRW). Currency comes from settings.
  const cur = (state.settings && state.settings.currency) || "USD";
  const lang = (state.settings && state.settings.language) || "en";
  const locale = LOCALE_MAP[lang] || "en-US";
  const wholeOnly = NO_DECIMAL_CURRENCIES.has(cur);
  const text = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: cur,
    minimumFractionDigits: wholeOnly ? 0 : 2,
    maximumFractionDigits: wholeOnly ? 0 : 2,
  }).format(balance);
  const note = document.createElement("div");
  note.className = "iou";
  note.innerHTML = `
    <svg viewBox="0 0 200 110" preserveAspectRatio="xMidYMid meet">
      <path class="iou-paper" d="M 6,8 L 194,4 Q 198,8 198,102 L 6,106 Q 2,102 4,8 Z"/>
      <line class="iou-line" x1="18" y1="30" x2="182" y2="28"/>
      <line class="iou-line" x1="18" y1="44" x2="150" y2="42"/>
      <text class="iou-text" x="100" y="82" text-anchor="middle">${text}</text>
    </svg>`;
  container.appendChild(note);
}

// ----- Render -----
function render() {
  const monthKey = currentMonthKey();
  const month = ensureMonth(monthKey);
  const totals = monthTotals(monthKey);

  // Header
  document.getElementById("month-label").textContent = monthLabel(monthKey);
  const today = new Date();
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
  const daysRemaining = lastDay - today.getDate() + 1;
  document.getElementById("time-info").textContent = tFormat("timeInfo", {
    remaining: fmtMoney(totals.remaining),
    n: daysRemaining,
  });

  // Income setup vs main UI
  const hasIncome = month.income > 0;
  toggle("income-setup", !hasIncome);
  toggle("cashflow-board", hasIncome);
  toggle("input-section", hasIncome);

  // Subtle saving/invest indicator on Cashflow page (no big pouches here anymore)
  const flowExtra = document.getElementById("flow-extra");
  if (flowExtra) {
    const chips = [];
    if (totals.saved > 0)    chips.push(`<span class="chip save">→ ${fmtMoney(totals.saved)} ${escapeHtml(t("catSaving"))}</span>`);
    if (totals.invested > 0) chips.push(`<span class="chip inv">→ ${fmtMoney(totals.invested)} ${escapeHtml(t("catInvestment"))}</span>`);
    flowExtra.innerHTML = chips.join("");
  }

  // Always keep the assets page in sync as well
  renderAssets();

  if (!hasIncome) {
    renderArchive();
    return;
  }

  // Cashflow pocket
  document.getElementById("cashflow-amount").textContent = fmtMoney(totals.remaining);
  document.getElementById("cashflow-meta").textContent = tFormat("pouchMeta", { amount: fmtMoney(month.income) });
  const cashStage = document.getElementById("cashflow-coins");
  const unit = coinUnit(month.income);
  if (totals.remaining < 0) {
    renderIOUs(cashStage, totals.remaining);
  } else {
    renderCoins(cashStage, totals.remaining, "", unit);
  }

  // Spending baskets (4 categories) — visible right next to the pouch on Cashflow page
  for (const cat of SPEND_CATEGORIES) {
    document.getElementById(`cat-${cat}`).textContent = fmtMoney(totals.byCategory[cat] || 0);
    renderCoins(
      document.getElementById(`coins-${cat}`),
      totals.byCategory[cat] || 0,
      "faded",
      unit
    );
  }

  // (The standalone "This Month" transaction list has been removed —
  // the Calendar Log now serves as the per-day editor.)

  // Archive
  renderArchive();

  // Calendar log (independent month nav state)
  renderCalendar();
}

// ----- Calendar Log -----
function renderCalendar() {
  const section = document.getElementById("calendar-section");
  const grid = document.getElementById("calendar-grid");
  const label = document.getElementById("cal-label");
  if (!section || !grid || !label) return;

  // Show calendar whenever the cashflow board is visible (income is set
  // for the current real month, OR there's any historical month with data).
  const realCur = currentMonthKey();
  const realMonth = state.months[realCur];
  const hasAnyData =
    (realMonth && realMonth.income > 0) ||
    Object.keys(state.months).some((k) => state.months[k].transactions.length > 0);
  section.classList.toggle("hidden", !hasAnyData);
  if (!hasAnyData) return;

  if (!calendarMonth) calendarMonth = realCur;

  const [y, m] = calendarMonth.split("-").map(Number);
  const firstOfMonth = new Date(y, m - 1, 1);
  const daysInMonth = new Date(y, m, 0).getDate();
  const dowOfFirst = firstOfMonth.getDay(); // 0=Sun

  const locale = LOCALE_MAP[state.settings.language] || "en-US";
  const monthFmt = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" });
  label.textContent = monthFmt.format(firstOfMonth);

  const month = state.months[calendarMonth] || { income: 0, transactions: [] };

  // Group entries by day-of-month
  const byDay = {};
  if (month.income > 0) {
    // Income can be anchored to a custom day via month.incomeDate; default = 1
    let incomeDay = 1;
    if (isValidIsoDate(month.incomeDate)) {
      const [iy, im, id] = month.incomeDate.split("-").map(Number);
      if (iy === y && im === m) incomeDay = id;
    }
    (byDay[incomeDay] = byDay[incomeDay] || []).push({
      type: "income",
      amount: month.income,
      desc: month.incomeLabel || t("income"),
      isIncome: true,
    });
  }
  for (const tx of month.transactions) {
    const day = txDayInMonth(tx, y, m);
    if (day == null) continue;
    const isIncomeTx = tx.category === "income";
    (byDay[day] = byDay[day] || []).push({
      type: isIncomeTx ? "income" : "spend",
      amount: isIncomeTx ? tx.amount : -tx.amount,
      desc: tx.description,
      txId: tx.id,
    });
  }

  // Build HTML
  const dowFmt = new Intl.DateTimeFormat(locale, { weekday: "short" });
  // Anchor on a known Sunday so column 0 is always Sunday in our grid
  const baseSunday = new Date(2024, 0, 7); // Sun, Jan 7, 2024
  let html = "";
  for (let i = 0; i < 7; i++) {
    const d = new Date(2024, 0, 7 + i);
    html += `<div class="cal-dow">${escapeHtml(dowFmt.format(d))}</div>`;
  }
  for (let i = 0; i < dowOfFirst; i++) {
    html += `<div class="cal-cell empty"></div>`;
  }

  const today = new Date();
  const isToday = (d) =>
    d === today.getDate() && y === today.getFullYear() && m === today.getMonth() + 1;

  const MAX_VISIBLE = 4;
  for (let d = 1; d <= daysInMonth; d++) {
    const entries = byDay[d] || [];
    const visible = entries.slice(0, MAX_VISIBLE);
    const overflow = entries.length - visible.length;

    let cellHtml = `<div class="cal-cell${isToday(d) ? " today" : ""}">`;
    cellHtml += `<span class="cal-day-num">${d}</span>`;
    for (const e of visible) {
      const cls = e.type;
      const amt = fmtMoney(e.amount, { signed: e.type === "income" });
      let attrs = "";
      if (e.txId) attrs = ` data-tx-id="${escapeHtml(e.txId)}"`;
      else if (e.isIncome) attrs = ` data-income="1"`;
      cellHtml += `<span class="cal-entry ${cls}"${attrs} title="${escapeHtml(e.desc)}">${amt} ${escapeHtml(e.desc)}</span>`;
    }
    if (overflow > 0) {
      cellHtml += `<span class="cal-more">+${overflow} ${t("more")}</span>`;
    }
    cellHtml += `</div>`;
    html += cellHtml;
  }

  grid.innerHTML = html;

  // Make transaction entries clickable — open the existing edit modal.
  grid.querySelectorAll(".cal-entry[data-tx-id]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openEditModal(el.dataset.txId, calendarMonth);
    });
  });
  // Income entries open the same modal in "income" mode.
  grid.querySelectorAll(".cal-entry[data-income]").forEach((el) => {
    el.addEventListener("click", (ev) => {
      ev.stopPropagation();
      openIncomeEditModal(calendarMonth);
    });
  });
}

function shiftCalendar(deltaMonths) {
  if (!calendarMonth) calendarMonth = currentMonthKey();
  const [y, m] = calendarMonth.split("-").map(Number);
  const d = new Date(y, m - 1 + deltaMonths, 1);
  calendarMonth =
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  renderCalendar();
}

function setCalendarTo(year, month) {
  calendarMonth =
    `${year}-${String(month).padStart(2, "0")}`;
  renderCalendar();
}

function populateCalendarPicker() {
  const monthSel = document.getElementById("cal-month-select");
  const yearSel = document.getElementById("cal-year-select");
  if (!monthSel || !yearSel) return;

  const locale = LOCALE_MAP[state.settings.language] || "en-US";
  const fmt = new Intl.DateTimeFormat(locale, { month: "long" });
  monthSel.innerHTML = "";
  for (let mo = 1; mo <= 12; mo++) {
    const opt = document.createElement("option");
    opt.value = String(mo);
    opt.textContent = fmt.format(new Date(2024, mo - 1, 1));
    monthSel.appendChild(opt);
  }

  // Year range: union of saved-data years with current ± 5
  const years = new Set();
  Object.keys(state.months || {}).forEach((k) => years.add(Number(k.slice(0, 4))));
  const nowY = new Date().getFullYear();
  for (let y = nowY - 5; y <= nowY + 5; y++) years.add(y);
  const sortedYears = [...years].filter(Number.isFinite).sort((a, b) => a - b);
  yearSel.innerHTML = "";
  for (const y of sortedYears) {
    const opt = document.createElement("option");
    opt.value = String(y);
    opt.textContent = String(y);
    yearSel.appendChild(opt);
  }

  if (!calendarMonth) calendarMonth = currentMonthKey();
  const [cy, cm] = calendarMonth.split("-").map(Number);
  yearSel.value = String(cy);
  monthSel.value = String(cm);
}

function toggleCalendarPicker(force) {
  const picker = document.getElementById("cal-picker");
  const label = document.getElementById("cal-label");
  if (!picker) return;
  const willOpen = typeof force === "boolean"
    ? force
    : picker.classList.contains("hidden");
  picker.classList.toggle("hidden", !willOpen);
  if (label) label.setAttribute("aria-expanded", String(willOpen));
  if (willOpen) populateCalendarPicker();
}

// ----- My Assets page -----
const SIMPLE_ASSET_INPUTS = ["checking", "saving", "cash", "realEstate"];

function renderAssets() {
  const a = state.assets;
  const checking   = Number(a.checking)   || 0;
  const saving     = Number(a.saving)     || 0;
  const cash       = Number(a.cash)       || 0;
  const realEstate = Number(a.realEstate) || 0;
  const invValue     = totalInvestmentValue();
  const invPrincipal = totalInvestmentPrincipal();

  document.getElementById("asset-checking-amount").textContent     = fmtMoney(checking);
  document.getElementById("asset-saving-amount").textContent       = fmtMoney(saving);
  document.getElementById("asset-cash-amount").textContent         = fmtMoney(cash);
  document.getElementById("asset-investment-amount").textContent   = fmtMoney(invValue);
  document.getElementById("asset-realestate-amount").textContent   = fmtMoney(realEstate);

  const principalEl = document.getElementById("asset-investment-principal");
  if (principalEl) principalEl.textContent = `Principal: ${fmtMoney(invPrincipal)}`;

  const total = checking + saving + cash + invValue + realEstate;
  document.getElementById("asset-total").textContent = fmtMoney(total);

  // Sync simple-asset inline inputs without disrupting active typing
  for (const key of SIMPLE_ASSET_INPUTS) {
    const input = document.querySelector(`input[data-asset-input="${key}"]`);
    if (!input || document.activeElement === input) continue;
    const val = Number(a[key]) || 0;
    input.value = val ? val : "";
  }

  // Coins scaled to the largest balance — only pouches with coin-stages
  const maxAsset = Math.max(checking, saving, invValue, 1);
  const unit = Math.max(1, Math.ceil(maxAsset / 22));
  renderCoins(document.getElementById("asset-checking-coins"),   checking, "checking", unit);
  renderCoins(document.getElementById("asset-saving-coins"),     saving,   "saving",   unit);
  renderCoins(document.getElementById("asset-investment-coins"), invValue, "invest",   unit);

  renderInvestmentBreakdown();
  renderInvestmentChart();
}

function renderInvestmentBreakdown() {
  const inv = state.assets.investments;
  const totalSummary = document.getElementById("invest-breakdown-summary");
  if (totalSummary) {
    totalSummary.textContent =
      `Total ${fmtMoney(totalInvestmentValue())} · principal ${fmtMoney(totalInvestmentPrincipal())}`;
  }
  for (const key of INVESTMENT_KEYS) {
    const sub = inv[key];

    // Sync inputs without disrupting the field the user is currently typing in
    const principalInput = document.querySelector(`input[data-sub="${key}"][data-sub-field="principal"]`);
    const valueInput     = document.querySelector(`input[data-sub="${key}"][data-sub-field="value"]`);
    if (principalInput && document.activeElement !== principalInput) {
      principalInput.value = sub.principal ? sub.principal : "";
    }
    if (valueInput && document.activeElement !== valueInput) {
      valueInput.value = sub.value ? sub.value : "";
    }

    const summaryEl = document.getElementById(`sub-${key}-summary`);
    if (summaryEl) {
      summaryEl.textContent = `${fmtMoney(sub.value)} · principal ${fmtMoney(sub.principal)}`;
    }
  }
}

const SIMPLE_ASSET_KEYS = ["checking", "saving", "cash", "realEstate"];
function setAsset(key, value) {
  if (!SIMPLE_ASSET_KEYS.includes(key)) return;
  if (!isFinite(value) || value < 0) return;
  state.assets[key] = value;
  saveState();
  renderAssets();
}

function setInvestmentSub(key, field, value) {
  if (!INVESTMENT_KEYS.includes(key)) return;
  if (field !== "principal" && field !== "value") return;
  const num = isFinite(value) && value >= 0 ? value : 0;
  state.assets.investments[key][field] = num;
  saveState();
  // Don't call renderInvestmentBreakdown here directly — renderAssets handles it
  // and avoids stomping on the input the user is currently typing into.
  renderAssets();
}

// ----- Settings (language + currency) -----
function setLanguage(lang) {
  if (!LANGUAGES.includes(lang)) return;
  state.settings.language = lang;
  saveState();
  applyLanguage();
  renderAll();
}

function setCurrency(code) {
  if (typeof code !== "string" || !code) return;
  state.settings.currency = code;
  saveState();
  renderAll();
}

function applyLanguage() {
  document.documentElement.lang = state.settings.language || "en";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    el.title = t(el.dataset.i18nTitle);
  });
  // Keep settings selects in sync visually
  const langSel = document.getElementById("settings-lang");
  if (langSel) langSel.value = state.settings.language;
  const curSel = document.getElementById("settings-currency");
  if (curSel) curSel.value = state.settings.currency;
}

function renderAll() {
  applyLanguage();
  render();         // Cashflow
  renderAssets();   // also calls renderInvestmentBreakdown + renderInvestmentChart
  renderSnapshots();
}

// ----- Snapshots -----
function saveSnapshot() {
  const a = state.assets;
  const checking            = Number(a.checking)   || 0;
  const saving              = Number(a.saving)     || 0;
  const cash                = Number(a.cash)       || 0;
  const realEstate          = Number(a.realEstate) || 0;
  const investment          = totalInvestmentValue();
  const investmentPrincipal = totalInvestmentPrincipal();
  const total = checking + saving + cash + investment + realEstate;

  // Read date from picker (ISO YYYY-MM-DD), default to today
  const dateInput = document.getElementById("snapshot-date");
  let snapDate;
  if (dateInput && dateInput.value) {
    const [y, m, d] = dateInput.value.split("-").map(Number);
    // Use local noon to avoid timezone-shifted display
    snapDate = new Date(y, m - 1, d, 12, 0, 0);
  } else {
    snapDate = new Date();
  }

  const memoInput = document.getElementById("snapshot-memo");
  const memo = memoInput ? (memoInput.value || "").trim().slice(0, 30) : "";

  const formattedDate =
    `${snapDate.getFullYear()}.` +
    `${String(snapDate.getMonth() + 1).padStart(2, "0")}.` +
    `${String(snapDate.getDate()).padStart(2, "0")}`;

  const snap = {
    id: uid(),
    date: snapDate.getTime(),
    isoDate: dateInput && dateInput.value ? dateInput.value : null,
    formattedDate,
    memo,
    checking,
    saving,
    cash,
    investment,
    investmentPrincipal,
    realEstate,
    total,
  };
  state.snapshots = state.snapshots || [];
  state.snapshots.push(snap);
  saveState();

  // Reset memo, keep date as today for next entry
  if (memoInput) memoInput.value = "";
  if (dateInput) dateInput.value = isoToday();

  renderSnapshots();
  renderInvestmentChart();
}

function isoToday() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function deleteSnapshot(id) {
  state.snapshots = (state.snapshots || []).filter((s) => s.id !== id);
  saveState();
  renderSnapshots();
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}

function renderSnapshots() {
  const list = document.getElementById("snapshots-list");
  if (!list) return;
  list.innerHTML = "";

  // Newest first; older snapshot used for diff calc
  const sorted = (state.snapshots || []).slice().sort((a, b) => b.date - a.date);
  if (sorted.length === 0) {
    const li = document.createElement("li");
    li.className = "snapshot-empty subtle small";
    li.textContent = t("noSnapshots");
    list.appendChild(li);
    return;
  }

  for (let i = 0; i < sorted.length; i++) {
    const snap = sorted[i];
    const prev = sorted[i + 1];
    const diff = prev ? snap.total - prev.total : null;

    let diffHtml = "";
    if (diff !== null) {
      const cls = diff > 0 ? "up" : diff < 0 ? "down" : "flat";
      const sign = diff > 0 ? "+" : diff < 0 ? "-" : "";
      diffHtml = `<span class="snapshot-diff ${cls}">${sign}${fmtMoney(Math.abs(diff))}</span>`;
    }

    const item = (k, v) => `<span class="item"><span class="k">${k}</span> <span class="v">${fmtMoney(v || 0)}</span></span>`;
    const memoHtml = snap.memo
      ? `<span class="snapshot-memo">“${escapeHtml(snap.memo)}”</span>`
      : "";

    const li = document.createElement("li");
    li.className = "snapshot-row";
    li.dataset.id = snap.id;
    li.innerHTML = `
      <div class="snapshot-row-top">
        <span class="snapshot-date">${snap.formattedDate}</span>
        <span class="snapshot-dash">—</span>
        <span class="snapshot-total-label">${t("total")}:</span>
        <span class="snapshot-total">${fmtMoney(snap.total)}</span>
        ${diffHtml}
        ${memoHtml}
        <button class="snapshot-delete" data-snapshot-delete="${snap.id}">${t("delete")}</button>
      </div>
      <div class="snapshot-row-detail">
        ${item(t("checking"), snap.checking)}<span class="dot">·</span>
        ${item(t("savingAccount"), snap.saving)}<span class="dot">·</span>
        ${item(t("cashEmergency"), snap.cash)}<span class="dot">·</span>
        ${item(t("investment"), snap.investment)}<span class="dot">·</span>
        ${item(t("principal"), snap.investmentPrincipal)}<span class="dot">·</span>
        ${item(t("realEstate"), snap.realEstate)}
      </div>
    `;
    list.appendChild(li);
  }

  list.querySelectorAll("[data-snapshot-delete]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-snapshot-delete");
      if (confirm(t("deleteSnapshotConfirm"))) deleteSnapshot(id);
    });
  });
}

// ----- Investment growth chart -----
function fmtMoneyAxis(amount) {
  const cur = (state.settings && state.settings.currency) || "USD";
  const lang = (state.settings && state.settings.language) || "en";
  const locale = LOCALE_MAP[lang] || "en-US";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: cur,
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(amount);
}

// Clean axis step based on the data range
function chartNiceStep(maxValue) {
  const v = Math.abs(maxValue);
  if (v < 1000)     return 100;
  if (v < 10000)    return 1000;
  if (v < 100000)   return 10000;
  if (v < 1000000)  return 100000;
  return 1000000;
}

function renderInvestmentChart() {
  const container = document.getElementById("invest-chart");
  if (!container) return;

  const snapshots = (state.snapshots || []).slice().sort((a, b) => a.date - b.date);

  if (snapshots.length < 2) {
    container.innerHTML =
      `<div class="chart-empty">${t("needTwoSnapshots")}</div>`;
    return;
  }

  const points = snapshots.map((s) => ({
    label: s.formattedDate,
    principal: Number(s.investmentPrincipal) || 0,
    value:     Number(s.investment)          || 0,
  }));

  const allVals = points.flatMap((p) => [p.principal, p.value]);
  const dataMax = Math.max(...allVals, 0);
  const step = chartNiceStep(dataMax || 100);
  const maxV = dataMax > 0 ? Math.ceil(dataMax / step) * step : step;
  const minV = 0;

  const W = 600, H = 220, padL = 56, padR = 16, padTop = 16, padBot = 32;
  const innerW = W - padL - padR;
  const innerH = H - padTop - padBot;

  const xFor = (i) =>
    points.length === 1
      ? padL + innerW / 2
      : padL + (i / (points.length - 1)) * innerW;
  const yFor = (v) => padTop + (1 - (v - minV) / (maxV - minV)) * innerH;

  const principalPath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(p.principal).toFixed(1)}`)
    .join(" ");
  const valuePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${xFor(i).toFixed(1)} ${yFor(p.value).toFixed(1)}`)
    .join(" ");

  const principalDots = points
    .map((p, i) => `<circle class="chart-dot principal" cx="${xFor(i).toFixed(1)}" cy="${yFor(p.principal).toFixed(1)}" r="3"/>`)
    .join("");
  const valueDots = points
    .map((p, i) => `<circle class="chart-dot value" cx="${xFor(i).toFixed(1)}" cy="${yFor(p.value).toFixed(1)}" r="3"/>`)
    .join("");

  // Invisible hover bands — one per snapshot, full chart height
  const bandWidth = points.length > 1 ? innerW / (points.length - 1) : innerW;
  const hoverBands = points
    .map((p, i) => {
      const cx = xFor(i);
      const x = Math.max(padL, cx - bandWidth / 2);
      const w = bandWidth;
      return `<rect class="chart-band" data-index="${i}" x="${x.toFixed(1)}" y="${padTop}" width="${w.toFixed(1)}" height="${innerH}" fill="transparent" pointer-events="all"/>`;
    })
    .join("");

  const midV = (minV + maxV) / 2;
  const yTop = padTop;
  const yMid = padTop + innerH / 2;
  const yBot = padTop + innerH;

  container.innerHTML = `
    <svg class="chart-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" aria-label="Investment principal vs current value over time">
      <line class="chart-grid" x1="${padL}" y1="${yTop}" x2="${W - padR}" y2="${yTop}"/>
      <line class="chart-grid" x1="${padL}" y1="${yMid}" x2="${W - padR}" y2="${yMid}"/>
      <line class="chart-grid" x1="${padL}" y1="${yBot}" x2="${W - padR}" y2="${yBot}"/>

      <text class="chart-y-label" x="${padL - 8}" y="${yTop + 4}" text-anchor="end">${escapeHtml(fmtMoneyAxis(maxV))}</text>
      <text class="chart-y-label" x="${padL - 8}" y="${yMid + 4}" text-anchor="end">${escapeHtml(fmtMoneyAxis(midV))}</text>
      <text class="chart-y-label" x="${padL - 8}" y="${yBot + 4}" text-anchor="end">${escapeHtml(fmtMoneyAxis(minV))}</text>

      <text class="chart-x-label" x="${padL}"      y="${H - 10}" text-anchor="start">${escapeHtml(points[0].label)}</text>
      <text class="chart-x-label" x="${W - padR}"  y="${H - 10}" text-anchor="end">${escapeHtml(points[points.length - 1].label)}</text>

      <path class="chart-line principal" d="${principalPath}"/>
      <path class="chart-line value"     d="${valuePath}"/>
      ${principalDots}
      ${valueDots}
      <line class="chart-hover-line hidden" x1="0" y1="${padTop}" x2="0" y2="${padTop + innerH}"/>
      ${hoverBands}
    </svg>
    <div id="chart-tooltip" class="chart-tooltip hidden"></div>
  `;

  // Tooltip wiring — works for both desktop hover and mobile tap
  const tooltip = container.querySelector("#chart-tooltip");
  const svg = container.querySelector("svg");
  const hoverLine = svg.querySelector(".chart-hover-line");

  const showTooltipFor = (i) => {
    const p = points[i];
    if (!p) return;
    tooltip.innerHTML =
      `<div class="chart-tooltip-date">${escapeHtml(p.label)}</div>` +
      `<div class="chart-tooltip-row"><span>${escapeHtml(t("principal"))}</span><span>${escapeHtml(fmtMoney(p.principal))}</span></div>` +
      `<div class="chart-tooltip-row"><span>${escapeHtml(t("currentValue"))}</span><span>${escapeHtml(fmtMoney(p.value))}</span></div>`;
    tooltip.classList.remove("hidden");

    // Position in container-pixel space, anchored just above the higher dot
    const sRect = svg.getBoundingClientRect();
    const cRect = container.getBoundingClientRect();
    const scaleX = sRect.width / W;
    const scaleY = sRect.height / H;
    const cx = xFor(i);
    const cy = Math.min(yFor(p.principal), yFor(p.value));
    let leftPx = (sRect.left - cRect.left) + cx * scaleX;
    const topPx = (sRect.top - cRect.top) + cy * scaleY;
    // Keep tooltip on-screen by clamping horizontally inside the container
    const tipW = tooltip.offsetWidth || 200;
    const minLeft = tipW / 2 + 4;
    const maxLeft = container.clientWidth - tipW / 2 - 4;
    if (maxLeft > minLeft) {
      leftPx = Math.min(Math.max(leftPx, minLeft), maxLeft);
    }
    tooltip.style.left = `${leftPx}px`;
    tooltip.style.top = `${topPx}px`;

    hoverLine.setAttribute("x1", cx.toFixed(1));
    hoverLine.setAttribute("x2", cx.toFixed(1));
    hoverLine.classList.remove("hidden");
  };

  const hideTooltip = () => {
    tooltip.classList.add("hidden");
    hoverLine.classList.add("hidden");
  };

  const hasHover = window.matchMedia && window.matchMedia("(hover: hover)").matches;

  container.querySelectorAll(".chart-band").forEach((band) => {
    const i = parseInt(band.getAttribute("data-index"), 10);
    // Desktop hover
    band.addEventListener("mouseenter", () => showTooltipFor(i));
    band.addEventListener("mouseleave", () => {
      if (hasHover) hideTooltip();
    });
    // Mobile / pointer tap — also works on desktop click
    band.addEventListener("click", (ev) => {
      ev.stopPropagation();
      showTooltipFor(i);
    });
  });

  // One global outside-tap handler to dismiss the tooltip on mobile.
  // Attach once and re-query DOM each invocation.
  if (!window.__chartOutsideTapAttached) {
    window.__chartOutsideTapAttached = true;
    document.addEventListener("click", (ev) => {
      const c = document.getElementById("invest-chart");
      if (!c) return;
      if (c.contains(ev.target)) return;
      const tip = c.querySelector("#chart-tooltip");
      const line = c.querySelector(".chart-hover-line");
      if (tip) tip.classList.add("hidden");
      if (line) line.classList.add("hidden");
    });
  }
}

// ----- Tabs -----
function showPage(name) {
  document.getElementById("page-cashflow").classList.toggle("hidden", name !== "cashflow");
  document.getElementById("page-assets").classList.toggle("hidden", name !== "assets");
  document.querySelectorAll(".tab").forEach((b) => {
    b.classList.toggle("active", b.dataset.tab === name);
  });
  // Page-aware main title
  const h1 = document.querySelector(".top-bar h1");
  if (h1) {
    const key = name === "assets" ? "myAssets" : "cashflow";
    h1.dataset.i18n = key;
    h1.textContent = t(key);
  }
}

function renderTransactionList(monthKey) {
  const month = state.months[monthKey];
  const list = document.getElementById("tx-list");
  list.innerHTML = "";
  if (!month || month.transactions.length === 0) {
    const li = document.createElement("li");
    li.className = "subtle small";
    li.style.padding = "8px 6px";
    li.textContent = t("noTx");
    list.appendChild(li);
    return;
  }
  // Newest first
  const sorted = [...month.transactions].sort((a, b) => b.timestamp - a.timestamp);
  for (const tx of sorted) {
    list.appendChild(makeTxRow(tx, monthKey));
  }
}

function formatTxDate(tx) {
  let d;
  if (tx.date && isValidIsoDate(tx.date)) {
    const [y, m, day] = tx.date.split("-").map(Number);
    d = new Date(y, m - 1, day);
  } else if (tx.timestamp) {
    d = new Date(tx.timestamp);
  } else {
    return "";
  }
  const locale = LOCALE_MAP[state.settings.language] || "en-US";
  const monthName = new Intl.DateTimeFormat(locale, { month: "short" }).format(d);
  return `${monthName}.${String(d.getDate()).padStart(2, "0")}.${d.getFullYear()}`;
}

function makeTxRow(tx, monthKey) {
  const li = document.createElement("li");
  li.className = "tx-row";
  li.addEventListener("click", () => openEditModal(tx.id, monthKey));

  const left = document.createElement("div");
  left.className = "tx-left";
  const desc = document.createElement("span");
  desc.className = "tx-desc";
  desc.textContent = tx.description;
  const cat = document.createElement("span");
  cat.className = "tx-cat";
  cat.innerHTML =
    `<span class="tx-date">${escapeHtml(formatTxDate(tx))}</span>` +
    `<span class="tx-meta-dot">·</span>` +
    `<span class="pill">${categoryLabel(tx.category)}</span>`;
  left.appendChild(desc);
  left.appendChild(cat);

  const amt = document.createElement("span");
  amt.className = "tx-amount " + (
    tx.category === "income" ? "earn" :
    tx.category === "investment" ? "in" :
    tx.category === "saving" ? "save" : "spend"
  );
  amt.textContent = (tx.category === "income" ? "+" : "") + fmtMoney(tx.amount);

  li.appendChild(left);
  li.appendChild(amt);
  return li;
}

function renderArchive() {
  const cur = currentMonthKey();
  const keys = Object.keys(state.months)
    .filter((k) => k !== cur)
    .sort()
    .reverse();
  const section = document.getElementById("archive-section");
  const cards = document.getElementById("archive-cards");
  cards.innerHTML = "";
  if (keys.length === 0) {
    section.classList.add("hidden");
    return;
  }
  section.classList.remove("hidden");
  for (const key of keys) {
    const totals = monthTotals(key);
    const card = document.createElement("div");
    card.className = "archive-card";
    card.addEventListener("click", () => openArchiveModal(key));
    card.innerHTML = `
      <h3>${monthLabel(key)}</h3>
      <div class="row"><span>${escapeHtml(t("income"))}</span><span class="v">${fmtMoney(totals.income)}</span></div>
      <div class="row"><span>${escapeHtml(t("spent"))}</span><span class="v">${fmtMoney(totals.spent)}</span></div>
      <div class="row"><span>${escapeHtml(t("saved"))}</span><span class="v">${fmtMoney(totals.saved)}</span></div>
      <div class="row"><span>${escapeHtml(t("invested"))}</span><span class="v">${fmtMoney(totals.invested)}</span></div>
      <div class="remaining ${totals.remaining < 0 ? "neg" : ""}">
        ${escapeHtml(t("remaining"))}: ${fmtMoney(totals.remaining)}
      </div>
    `;
    cards.appendChild(card);
  }
}

function toggle(id, show) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle("hidden", !show);
}

// ----- Actions -----
function setIncome(value) {
  if (!isFinite(value) || value < 0) return;
  const monthKey = currentMonthKey();
  const month = ensureMonth(monthKey);
  month.income = value;
  saveState();
  render();
}

function addTransaction(rawText, dateOverride) {
  const parsed = parseInput(rawText);
  if (!parsed) return false;
  const date = isValidIsoDate(dateOverride) ? dateOverride : isoToday();
  // Anchor month to the transaction's date so the calendar groups correctly
  const monthKey = date.slice(0, 7); // YYYY-MM
  const month = ensureMonth(monthKey);
  month.transactions.push({
    id: uid(),
    amount: parsed.amount,
    description: parsed.description,
    category: parsed.category,
    date,
    timestamp: Date.now(),
  });
  saveState();
  render();
  return true;
}

function isValidIsoDate(s) {
  return typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
}

// Derive a transaction's calendar day for a given month, using the saved
// `date` field when present and falling back to `timestamp` for older records.
function txDayInMonth(tx, year, month) {
  if (tx.date) {
    const [ty, tm, td] = tx.date.split("-").map(Number);
    if (ty === year && tm === month) return td;
    return null;
  }
  if (tx.timestamp) {
    const d = new Date(tx.timestamp);
    if (d.getFullYear() === year && d.getMonth() + 1 === month) return d.getDate();
  }
  return null;
}

function updateTransaction(monthKey, id, patch) {
  const month = state.months[monthKey];
  if (!month) return;
  const idx = month.transactions.findIndex((t) => t.id === id);
  if (idx < 0) return;
  const tx = month.transactions[idx];
  Object.assign(tx, patch);

  // If the new date moves the transaction into a different month, relocate it
  if (patch.date && isValidIsoDate(patch.date)) {
    const newKey = patch.date.slice(0, 7);
    if (newKey !== monthKey) {
      month.transactions.splice(idx, 1);
      ensureMonth(newKey).transactions.push(tx);
    }
  }

  saveState();
  render();
  // Re-render archive modal if open on the same month
  if (!document.getElementById("archive-modal").classList.contains("hidden") &&
      editingMonth === monthKey) {
    renderArchiveModal(monthKey);
  }
}

function deleteTransaction(monthKey, id) {
  const month = state.months[monthKey];
  if (!month) return;
  month.transactions = month.transactions.filter((t) => t.id !== id);
  saveState();
  render();
  if (!document.getElementById("archive-modal").classList.contains("hidden") &&
      editingMonth === monthKey) {
    renderArchiveModal(monthKey);
  }
}

// ----- Edit modal -----
function setEditModalFieldsVisible(showCategory, showDelete) {
  const catLabel = document.getElementById("edit-category").closest("label");
  if (catLabel) catLabel.classList.toggle("hidden", !showCategory);
  const delBtn = document.getElementById("edit-delete");
  if (delBtn) delBtn.classList.toggle("hidden", !showDelete);
}

function openEditModal(id, monthKey) {
  const month = state.months[monthKey];
  if (!month) return;
  const tx = month.transactions.find((t) => t.id === id);
  if (!tx) return;
  editingId = id;
  editingMonth = monthKey;
  editingIsIncome = false;
  setEditModalFieldsVisible(true, true);
  document.getElementById("edit-amount").value = tx.amount;
  document.getElementById("edit-description").value = tx.description;
  document.getElementById("edit-category").value = tx.category;
  const dateEl = document.getElementById("edit-date");
  if (dateEl) {
    let isoDate = tx.date;
    if (!isValidIsoDate(isoDate) && tx.timestamp) {
      const d = new Date(tx.timestamp);
      isoDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    dateEl.value = isValidIsoDate(isoDate) ? isoDate : isoToday();
  }
  document.getElementById("edit-modal").classList.remove("hidden");
}

// Open the same edit modal but in "monthly income" mode — reuses the
// existing amount / description / date inputs; hides category + delete.
function openIncomeEditModal(monthKey) {
  const month = state.months[monthKey];
  if (!month || !(month.income > 0)) return;
  editingId = null;
  editingMonth = monthKey;
  editingIsIncome = true;
  setEditModalFieldsVisible(false, false);
  document.getElementById("edit-amount").value = month.income;
  document.getElementById("edit-description").value = month.incomeLabel || t("income");
  const dateEl = document.getElementById("edit-date");
  if (dateEl) {
    dateEl.value = isValidIsoDate(month.incomeDate) ? month.incomeDate : `${monthKey}-01`;
  }
  document.getElementById("edit-modal").classList.remove("hidden");
}

function closeEditModal() {
  editingId = null;
  editingIsIncome = false;
  setEditModalFieldsVisible(true, true);
  document.getElementById("edit-modal").classList.add("hidden");
}

// ----- Archive modal -----
function openArchiveModal(monthKey) {
  editingMonth = monthKey;
  renderArchiveModal(monthKey);
  document.getElementById("archive-modal").classList.remove("hidden");
}

function renderArchiveModal(monthKey) {
  const month = state.months[monthKey];
  const totals = monthTotals(monthKey);
  document.getElementById("archive-title").textContent = monthLabel(monthKey);
  document.getElementById("archive-summary").innerHTML = `
    <div class="item"><span class="label">${escapeHtml(t("income"))}</span><span class="val">${fmtMoney(totals.income)}</span></div>
    <div class="item"><span class="label">${escapeHtml(t("spent"))}</span><span class="val">${fmtMoney(totals.spent)}</span></div>
    <div class="item"><span class="label">${escapeHtml(t("saved"))}</span><span class="val">${fmtMoney(totals.saved)}</span></div>
    <div class="item"><span class="label">${escapeHtml(t("invested"))}</span><span class="val">${fmtMoney(totals.invested)}</span></div>
  `;
  const list = document.getElementById("archive-transactions");
  list.innerHTML = "";
  if (!month || month.transactions.length === 0) {
    const li = document.createElement("li");
    li.className = "subtle small";
    li.style.padding = "8px 6px";
    li.textContent = t("noTxThisMonth");
    list.appendChild(li);
    return;
  }
  const sorted = [...month.transactions].sort((a, b) => b.timestamp - a.timestamp);
  for (const tx of sorted) {
    list.appendChild(makeTxRow(tx, monthKey));
  }
}

function closeArchiveModal() {
  document.getElementById("archive-modal").classList.add("hidden");
  editingMonth = null;
}

// ----- Wire up -----
function bind() {
  // Onboarding
  if (!state.onboardingSeen) {
    document.getElementById("onboarding").classList.remove("hidden");
  }
  document.getElementById("onboarding-close").addEventListener("click", () => {
    state.onboardingSeen = true;
    saveState();
    document.getElementById("onboarding").classList.add("hidden");
  });

  // Income
  document.getElementById("income-save").addEventListener("click", () => {
    const v = parseFloat(document.getElementById("income-input").value);
    if (isFinite(v) && v > 0) setIncome(v);
  });
  document.getElementById("income-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("income-save").click();
  });
  document.getElementById("edit-income-btn").addEventListener("click", () => {
    const month = ensureMonth(currentMonthKey());
    const v = prompt("Update this month's income", month.income);
    if (v == null) return;
    const num = parseFloat(v);
    if (isFinite(num) && num >= 0) setIncome(num);
  });

  // Tx form
  document.getElementById("tx-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("tx-input");
    const dateEl = document.getElementById("tx-date");
    const date = dateEl && isValidIsoDate(dateEl.value) ? dateEl.value : undefined;
    if (addTransaction(input.value, date)) {
      input.value = "";
      if (dateEl) dateEl.value = isoToday();
    }
  });

  // Default the tx date input to today on first load
  const txDateInput = document.getElementById("tx-date");
  if (txDateInput && !txDateInput.value) txDateInput.value = isoToday();

  // Calendar navigation
  const calPrev = document.getElementById("cal-prev");
  const calNext = document.getElementById("cal-next");
  if (calPrev) calPrev.addEventListener("click", () => shiftCalendar(-1));
  if (calNext) calNext.addEventListener("click", () => shiftCalendar(1));

  // Month/year picker
  const calLabelBtn = document.getElementById("cal-label");
  if (calLabelBtn) calLabelBtn.addEventListener("click", () => toggleCalendarPicker());
  const monthSel = document.getElementById("cal-month-select");
  const yearSel = document.getElementById("cal-year-select");
  const applyPicker = () => {
    if (!monthSel || !yearSel) return;
    const m = parseInt(monthSel.value, 10);
    const y = parseInt(yearSel.value, 10);
    if (Number.isFinite(m) && Number.isFinite(y)) setCalendarTo(y, m);
  };
  if (monthSel) monthSel.addEventListener("change", applyPicker);
  if (yearSel) yearSel.addEventListener("change", applyPicker);

  // Guide button — reopen onboarding popup at any time
  const guideBtn = document.getElementById("guide-btn");
  if (guideBtn) {
    guideBtn.addEventListener("click", () => {
      const ob = document.getElementById("onboarding");
      if (ob) ob.classList.remove("hidden");
    });
  }

  // Edit modal
  document.getElementById("edit-cancel").addEventListener("click", closeEditModal);
  document.getElementById("edit-save").addEventListener("click", () => {
    const amt = parseFloat(document.getElementById("edit-amount").value);
    const desc = document.getElementById("edit-description").value.trim() || t("income");
    if (!isFinite(amt) || amt < 0) return;
    const dateEl = document.getElementById("edit-date");
    const newDate = dateEl && isValidIsoDate(dateEl.value) ? dateEl.value : null;

    if (editingIsIncome && editingMonth) {
      // Saving a monthly-income edit
      const month = state.months[editingMonth];
      if (!month) { closeEditModal(); return; }
      if (newDate) {
        const newMonthKey = newDate.slice(0, 7);
        if (newMonthKey === editingMonth) {
          month.income = amt;
          month.incomeLabel = desc;
          month.incomeDate = newDate;
        } else {
          // Move income to the new month
          month.income = 0;
          month.incomeLabel = undefined;
          month.incomeDate = undefined;
          const target = ensureMonth(newMonthKey);
          target.income = amt;
          target.incomeLabel = desc;
          target.incomeDate = newDate;
        }
      } else {
        month.income = amt;
        month.incomeLabel = desc;
      }
      saveState();
      render();
      closeEditModal();
      return;
    }

    if (!editingId || !editingMonth) return;
    const cat = document.getElementById("edit-category").value;
    const patch = { amount: amt, description: desc, category: cat };
    if (newDate) patch.date = newDate;
    updateTransaction(editingMonth, editingId, patch);
    closeEditModal();
  });
  document.getElementById("edit-delete").addEventListener("click", () => {
    if (!editingId || !editingMonth) return;
    deleteTransaction(editingMonth, editingId);
    closeEditModal();
  });

  // Archive modal
  document.getElementById("archive-close").addEventListener("click", closeArchiveModal);

  // Tabs
  document.querySelectorAll(".tab").forEach((btn) => {
    btn.addEventListener("click", () => showPage(btn.dataset.tab));
  });

  // Inline asset inputs (Checking / Saving / Cash / Real Estate)
  // Replaces the old prompt() flow — values update on each keystroke.
  document.querySelectorAll("input[data-asset-input]").forEach((input) => {
    input.addEventListener("input", () => {
      const key = input.getAttribute("data-asset-input");
      const num = parseFloat(input.value);
      setAsset(key, isNaN(num) ? 0 : num);
    });
  });

  // Save snapshot — handles both <form> submit and bare-button click safely
  const snapForm = document.getElementById("snapshot-form");
  if (snapForm) {
    snapForm.addEventListener("submit", (e) => {
      e.preventDefault();
      saveSnapshot();
    });
  } else {
    const snapBtn = document.getElementById("save-snapshot-btn");
    if (snapBtn) snapBtn.addEventListener("click", saveSnapshot);
  }

  // Initialize snapshot date input to today
  const snapDateInput = document.getElementById("snapshot-date");
  if (snapDateInput && !snapDateInput.value) {
    snapDateInput.value = isoToday();
  }

  // Memo input: enforce 30-char client cap
  const snapMemoInput = document.getElementById("snapshot-memo");
  if (snapMemoInput) {
    snapMemoInput.addEventListener("input", () => {
      if (snapMemoInput.value.length > 30) {
        snapMemoInput.value = snapMemoInput.value.slice(0, 30);
      }
    });
  }

  // Settings: language
  const langSel = document.getElementById("settings-lang");
  if (langSel) {
    langSel.value = state.settings.language;
    langSel.addEventListener("change", () => setLanguage(langSel.value));
  }
  // Settings: currency
  const curSel = document.getElementById("settings-currency");
  if (curSel) {
    curSel.value = state.settings.currency;
    curSel.addEventListener("change", () => setCurrency(curSel.value));
  }

  // Investment sub-account inputs (Brokerage / Roth IRA / Other Retirement)
  document.querySelectorAll("input[data-sub-field]").forEach((input) => {
    input.addEventListener("input", () => {
      const key = input.getAttribute("data-sub");
      const field = input.getAttribute("data-sub-field");
      const num = parseFloat(input.value);
      setInvestmentSub(key, field, isNaN(num) ? 0 : num);
    });
  });

  // Click backdrop closes modals
  document.querySelectorAll(".modal").forEach((m) => {
    m.addEventListener("click", (e) => {
      if (e.target === m) m.classList.add("hidden");
    });
  });

  // Esc closes modals
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".modal").forEach((m) => m.classList.add("hidden"));
    editingId = null;
  });
}

// Boot
bind();
applyLanguage();
render();
renderAssets();
renderSnapshots();
