const KEY = "future-kit-planner-v1";
const layouts = [
  {
    id: "line",
    title: "على جدار واحد",
    detail: "توزيع متصل يستثمر طول الجدار",
    path: '<rect x="24" y="22" width="112" height="20" rx="2"/><path d="M54 22v20m27-20v20m27-20v20"/>',
  },
  {
    id: "l",
    title: "حرف L",
    detail: "توزيع زاوي يترك مساحة للحركة",
    path: '<path d="M24 22h112v20H44v56H24z"/><path d="M54 22v20m27-20v20m27-20v20M24 70h20"/>',
  },
  {
    id: "u",
    title: "حرف U",
    detail: "أسطح عمل على ثلاثة جوانب",
    path: '<path d="M24 22h112v76h-20V42H44v56H24z"/><path d="M65 22v20m30-20v20M24 70h20m72 0h20"/>',
  },
  {
    id: "island",
    title: "مع جزيرة",
    detail: "مساحة إضافية للتحضير والضيافة",
    path: '<rect x="24" y="22" width="112" height="20" rx="2"/><rect x="48" y="68" width="64" height="26" rx="2"/><path d="M54 22v20m27-20v20m27-20v20m-28 26v26"/>',
  },
];
const styles = [
  {
    id: "natural",
    title: "طابع خشبي",
    detail: "درجات خشبية دافئة مع أسطح حجرية",
    color: "#a68159",
    texture: "wood",
  },
  {
    id: "minimal",
    title: "تشطيب مطفي",
    detail: "واجهات هادئة وألوان متناسقة",
    color: "#d0c9b9",
    texture: "matte",
  },
  {
    id: "signature",
    title: "داكن معاصر",
    detail: "درجات عميقة مع تفاصيل معدنية",
    color: "#144131",
    texture: "green",
  },
];
const priorities = [
  ["storage", "زيادة مساحة التخزين"],
  ["cleaning", "سهولة التنظيف"],
  ["hosting", "الضيافة والتجمّع"],
  ["cooking", "الطبخ اليومي"],
];
const budgets = {
  undecided: "تُحدَّد بعد الاستشارة",
  under30: "أقل من 30 ألف ريال",
  "30to60": "30 إلى 60 ألف ريال",
  above60: "أكثر من 60 ألف ريال",
};
const defaults = {
  layout: "l",
  width: "3.5",
  length: "4",
  style: "natural",
  priorities: ["storage", "cleaning"],
  budget: "undecided",
};
const escapeHTML = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        char
      ],
  );
const dimensionsValid = (value) =>
  Number.isFinite(Number(value)) && Number(value) >= 1.5 && Number(value) <= 12;
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved || typeof saved !== "object")
      return { ...defaults, priorities: [...defaults.priorities] };
    return {
      layout: layouts.some((x) => x.id === saved.layout)
        ? saved.layout
        : defaults.layout,
      width: dimensionsValid(saved.width)
        ? String(saved.width)
        : defaults.width,
      length: dimensionsValid(saved.length)
        ? String(saved.length)
        : defaults.length,
      style: styles.some((x) => x.id === saved.style)
        ? saved.style
        : defaults.style,
      priorities: Array.isArray(saved.priorities)
        ? saved.priorities.filter((x) => priorities.some((p) => p[0] === x))
        : [...defaults.priorities],
      budget: Object.hasOwn(budgets, saved.budget)
        ? saved.budget
        : defaults.budget,
    };
  } catch {
    return { ...defaults, priorities: [...defaults.priorities] };
  }
}
function recommendations(data) {
  const result = [];
  const shortSide = Math.min(Number(data.width), Number(data.length));
  if (data.layout === "island") {
    result.push(
      shortSide < 3.5
        ? "قد لا تتسع المساحة لجزيرة مستقلة بممرات مريحة ناقش خيار شبه الجزيرة أو طاولة التحضير المتحركة بعد رفع المقاسات"
        : "اترك ممرات مريحة حول الجزيرة وراجع فتح الأدراج والأجهزة قبل تثبيت أبعادها",
    );
  } else if (data.layout === "u") {
    result.push(
      shortSide < 2.8
        ? "يتطلب توزيع U مراجعة عرض الممر الداخلي قد يوفّر توزيع L حركة أكثر راحة في هذه المساحة"
        : "وزّع التحضير والغسيل والطبخ على أضلاع المطبخ لتقليل الحركة المتكررة",
    );
  } else if (data.layout === "line") {
    result.push(
      "رتّب الثلاجة والغسيل والتحضير والطبخ بتسلسل يناسب استخدامك واحتفظ بسطح تحضير متصل",
    );
  } else {
    result.push(
      "استثمر الزاوية بوحدة تخزين يسهل الوصول إليها وضع منطقة التحضير بين الغسيل والطبخ قدر الإمكان",
    );
  }
  if (data.priorities.includes("storage"))
    result.push(
      "ناقش توزيع الأدراج العميقة ووحدات المؤن بما يسهّل الوصول إلى أدواتك ومستلزماتك",
    );
  if (data.priorities.includes("cleaning"))
    result.push(
      "راجع عيّنات الأسطح والواجهات وتعليمات العناية بها وتحقّق من مقاومة البقع ووضوح بصمات الأصابع قبل الاختيار",
    );
  if (data.priorities.includes("hosting"))
    result.push(
      "خصص ركنًا للضيافة قريبًا من منطقة الجلوس وبعيدًا عن منطقة الطهي",
    );
  if (data.priorities.includes("cooking"))
    result.push(
      "جهّز قائمة أجهزتك وأبعادها واحتياجات التهوية قبل اعتماد توزيع الوحدات",
    );
  return result;
}
export function initPlanner() {
  const root = document.getElementById("plannerRoot");
  if (!root || root.dataset.initialized) return;
  root.dataset.initialized = "true";
  root.dir = "rtl";
  root.classList.add("fk-plan");
  let data = load();
  let step = 0;
  let savedOK = false;
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
      savedOK = true;
    } catch {
      savedOK = false;
    }
  };
  const stepNames = ["التوزيع", "المساحة", "الطابع", "أولوياتك"];
  const svg = (layout) =>
    `<svg viewBox="0 0 160 120" aria-hidden="true" class="fk-plan__layout-art">${layout.path}</svg>`;
  function stageContent() {
    if (step === 0)
      return `<fieldset><legend>اختر توزيع المطبخ</legend><p class="fk-plan__hint">حدّد التوزيع الأقرب لاحتياجاتك يُراجع الاختيار بعد قياس المساحة</p><div class="fk-plan__layouts">${layouts.map((item) => `<label class="fk-plan__option"><input type="radio" name="layout" value="${item.id}" ${data.layout === item.id ? "checked" : ""}>${svg(item)}<span class="fk-plan__option-title">${item.title}</span><span class="fk-plan__option-detail">${item.detail}</span></label>`).join("")}</div></fieldset>`;
    if (step === 1)
      return `<fieldset><legend>حدّد أبعاد المساحة</legend><p class="fk-plan__hint">أدخل الطول والعرض التقريبيين بالمتر تكفي القياسات الأولية في هذه المرحلة</p><div class="fk-plan__dimensions"><label>العرض بالمتر<input inputmode="decimal" type="number" name="width" min="1.5" max="12" step="0.1" required value="${escapeHTML(data.width)}" aria-describedby="fk-dimension-hint"></label><span aria-hidden="true">×</span><label>الطول بالمتر<input inputmode="decimal" type="number" name="length" min="1.5" max="12" step="0.1" required value="${escapeHTML(data.length)}" aria-describedby="fk-dimension-hint"></label></div><p id="fk-dimension-hint" class="fk-plan__hint">من 1.5 إلى 12 متر لكل بُعد القياس الميداني يحدد الأبعاد النهائية</p><div class="fk-plan__area"><span>المساحة التقريبية</span><strong id="fk-area">${area()}</strong></div></fieldset>`;
    if (step === 2)
      return `<fieldset><legend>اختر الطابع التصميمي</legend><p class="fk-plan__hint">اختر الاتجاه الذي يناسب ذوقك تُعتمد الألوان والخامات بعد مراجعة العيّنات الفعلية</p><div class="fk-plan__styles">${styles.map((item) => `<label class="fk-plan__option fk-plan__style"><input type="radio" name="style" value="${item.id}" ${data.style === item.id ? "checked" : ""}><span class="fk-plan__swatch fk-plan__swatch--${item.texture}" style="--swatch:${item.color}" aria-hidden="true"></span><span class="fk-plan__option-title">${item.title}</span><span class="fk-plan__option-detail">${item.detail}</span></label>`).join("")}</div></fieldset>`;
    if (step === 3)
      return `<fieldset><legend>حدّد أولوياتك</legend><p class="fk-plan__hint">حدّد ما تحتاجه في الاستخدام اليومي يمكنك اختيار أكثر من أولوية</p><div class="fk-plan__priorities">${priorities.map(([id, title]) => `<label><input type="checkbox" name="priority" value="${id}" ${data.priorities.includes(id) ? "checked" : ""}><span>${title}</span></label>`).join("")}</div></fieldset><label class="fk-plan__budget">الميزانية المبدئية <span>اختياري</span><select name="budget">${Object.entries(
        budgets,
      )
        .map(
          ([id, title]) =>
            `<option value="${id}" ${data.budget === id ? "selected" : ""}>${title}</option>`,
        )
        .join(
          "",
        )}</select></label><p class="fk-plan__hint">تساعد الميزانية المبدئية في تحديد الخيارات المناسبة ولا تمثل عرض سعر</p>`;
    const tips = recommendations(data);
    return `<div class="fk-plan__summary"><div class="fk-plan__summary-heading"><span class="fk-plan__check" aria-hidden="true">✓</span><div><h3>ملخّص تخطيط مطبخك</h3><p>اختياراتك جاهزة للمراجعة خلال الاستشارة</p></div></div><dl><div><dt>التوزيع</dt><dd>${layouts.find((x) => x.id === data.layout).title}</dd></div><div><dt>المساحة</dt><dd>${escapeHTML(data.width)} × ${escapeHTML(data.length)} م <span>${area()}</span></dd></div><div><dt>الطابع</dt><dd>${styles.find((x) => x.id === data.style).title}</dd></div><div><dt>الميزانية</dt><dd>${budgets[data.budget]}</dd></div><div><dt>الأولويات</dt><dd>${
      data.priorities.length
        ? priorities
            .filter((x) => data.priorities.includes(x[0]))
            .map((x) => x[1])
            .join("  ")
        : "تُناقش في الاستشارة"
    }</dd></div></dl><h4>تفاصيل للمراجعة</h4><ul role="list" style="list-style:none;padding-inline-start:0">${tips.map((tip) => `<li>${tip}</li>`).join("")}</ul><p class="fk-plan__disclaimer">هذه إرشادات أولية مبنية على اختياراتك وليست مخطط تنفيذ أو تسعيرًا يعتمد التصميم النهائي على رفع المقاسات ومواقع التمديدات والأجهزة</p><p class="fk-plan__saved">${savedOK ? "حُفظت اختياراتك في هذا المتصفح فقط" : "تعذّر الحفظ في هذا المتصفح يمكنك تنزيل الملخّص للاحتفاظ به"} لم يُرسل طلب إلى المعرض</p></div>`;
  }
  function area() {
    if (!dimensionsValid(data.width) || !dimensionsValid(data.length))
      return "غير محددة";
    return `${new Intl.NumberFormat("ar-SA", { maximumFractionDigits: 1 }).format(Number(data.width) * Number(data.length))} م²`;
  }
  function render(focus = false) {
    root.innerHTML = `<div class="fk-plan__intro"><p>مخطّط المطبخ</p><h2 id="plannerTitle" tabindex="-1">خطّط لمساحة تناسب احتياجاتك</h2></div><ol class="fk-plan__progress" aria-label="خطوات مخطّط المطبخ">${stepNames.map((name, i) => `<li ${step === i ? 'aria-current="step"' : ""} class="${step > i ? "is-complete" : ""}"><span>${step > i ? "✓" : i + 1}</span>${name}</li>`).join("")}</ol><form id="fk-planner-form" novalidate>${stageContent()}<p class="fk-plan__error" id="fk-planner-error" role="alert"></p><div class="fk-plan__actions">${step > 0 ? '<button type="button" class="fk-plan__back" data-planner-back>السابق</button>' : '<span class="fk-plan__privacy">تُحفظ اختياراتك على جهازك فقط</span>'}<button type="${step === 4 ? "button" : "submit"}" class="fk-plan__next" ${step === 4 ? "data-planner-download" : ""}>${step === 4 ? "تنزيل الملخّص" : step === 3 ? "عرض الملخّص" : "الخطوة التالية"}</button></div>${step === 4 ? '<button type="button" class="fk-plan__restart" data-planner-restart>بدء مخطّط جديد</button><p class="fk-plan__download-note" role="status" aria-live="polite"></p>' : ""}</form>`;
    if (focus)
      document.getElementById("plannerTitle").focus({ preventScroll: true });
    root.closest("dialog")?.scrollTo({ top: 0, behavior: "instant" });
  }
  function update(target) {
    if (target.name === "layout" && layouts.some((x) => x.id === target.value))
      data.layout = target.value;
    if (target.name === "style" && styles.some((x) => x.id === target.value))
      data.style = target.value;
    if (target.name === "width" || target.name === "length") {
      data[target.name] = target.value;
      if (dimensionsValid(target.value) && target.validity.valid)
        target.removeAttribute("aria-invalid");
      const areaElement = root.querySelector("#fk-area");
      if (areaElement) areaElement.textContent = area();
    }
    if (target.name === "budget" && Object.hasOwn(budgets, target.value))
      data.budget = target.value;
    if (target.name === "priority")
      data.priorities = [
        ...root.querySelectorAll('input[name="priority"]:checked'),
      ].map((item) => item.value);
    save();
  }
  root.addEventListener("input", (event) => update(event.target));
  root.addEventListener("change", (event) => update(event.target));
  root.addEventListener("submit", (event) => {
    event.preventDefault();
    if (step === 1) {
      const fields = [...root.querySelectorAll('input[type="number"]')];
      const bad = fields.find(
        (field) => !dimensionsValid(field.value) || !field.validity.valid,
      );
      if (bad) {
        root.querySelector("#fk-planner-error").textContent =
          "أدخل طولًا وعرضًا صحيحين بين 1.5 و12 متر بخانة عشرية واحدة كحد أقصى";
        bad.setAttribute("aria-invalid", "true");
        bad.focus();
        return;
      }
    }
    save();
    if (step < 4) step++;
    render(true);
  });
  root.addEventListener("click", (event) => {
    if (event.target.closest("[data-planner-back]")) {
      step = Math.max(0, step - 1);
      render(true);
    }
    if (event.target.closest("[data-planner-restart]")) {
      data = { ...defaults, priorities: [...defaults.priorities] };
      step = 0;
      save();
      render(true);
    }
    if (event.target.closest("[data-planner-download]")) {
      const text = [
        "فيوتشر كيت\nملخّص تخطيط المطبخ",
        "",
        `التوزيع\n${layouts.find((x) => x.id === data.layout).title}`,
        `الأبعاد\n${data.width} × ${data.length} متر`,
        `المساحة التقريبية\n${area()}`,
        `الطابع\n${styles.find((x) => x.id === data.style).title}`,
        `الميزانية المبدئية\n${budgets[data.budget]}`,
        `الأولويات\n${
          priorities
            .filter((x) => data.priorities.includes(x[0]))
            .map((x) => x[1])
            .join("  ") || "تُناقش في الاستشارة"
        }`,
        "",
        "تفاصيل للمراجعة خلال الاستشارة",
        ...recommendations(data),
        "",
        "إرشادات أولية وليست مخطط تنفيذ أو عرض سعر راجع الأبعاد والتمديدات والأجهزة مع المختص",
        "لم يُرسل هذا الملخص إلى المعرض شاركه عند التواصل أو الزيارة",
      ].join("\n");
      const url = URL.createObjectURL(
        new Blob(["\uFEFF", text], { type: "text/plain;charset=utf-8" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "future-kit-kitchen-brief.txt";
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      root.querySelector(".fk-plan__download-note").textContent =
        "الملخّص جاهز للتنزيل احتفظ به وشاركه عند التواصل مع المعرض";
    }
  });
  window.addEventListener("futurekit:reset", () => {
    data = { ...defaults, priorities: [...defaults.priorities] };
    step = 0;
    savedOK = false;
    render();
  });
  window.addEventListener("futurekit:prefill", (event) => {
    const selectedStyle = event.detail?.style;
    if (!styles.some((style) => style.id === selectedStyle)) return;
    data.style = selectedStyle;
    save();
    step = 0;
    render();
  });
  render();
}
