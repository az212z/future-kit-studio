import { initPlanner } from "./planner.js";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const key = "future-kit-favorites";
const designs = {
  warm: {
    title: "دفء الجوز",
    image: "assets/kitchen-warm.webp",
    description:
      "الخشب هو نقطة البداية في هذا الاتجاه. واجهات دافئة مع سطح حجري هادئ وإضاءة مدروسة؛ توازن يناسب المساحات المفتوحة ويصل المطبخ ببقية البيت.",
    style: "natural",
  },
  light: {
    title: "ضوء الصباح",
    image: "assets/kitchen-light.webp",
    description:
      "درجات فاتحة وخطوط بسيطة تمنح التفاصيل فرصة للظهور. يناسب هذا الاتجاه من يحب المساحات المضيئة، مع إمكانية إضافة تباين لطيف بالمقابض أو الإكسسوارات.",
    style: "minimal",
  },
  dark: {
    title: "توازن معاصر",
    image: "assets/kitchen-dark.webp",
    description:
      "تباين بين الأسطح الحجرية والدرجات العميقة، مع إضاءة تبرز كل خامة. بداية مناسبة لمطبخ ذي حضور واضح، يُوازن بالألوان المحيطة وحجم المساحة.",
    style: "signature",
  },
};
let saved;
try {
  const value = JSON.parse(localStorage.getItem(key) || "[]");
  saved = new Set(
    Array.isArray(value)
      ? value.filter((id) => Object.hasOwn(designs, id))
      : [],
  );
} catch {
  saved = new Set();
}
let filter = "all",
  onlySaved = false,
  toastTimer,
  selectedStyle = "natural",
  materialStyle = "natural";
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").classList.remove("visible"), 2600);
}
function renderGallery() {
  let count = 0;
  $$(".kitchen-card").forEach((card) => {
    card.hidden =
      (filter !== "all" && card.dataset.category !== filter) ||
      (onlySaved && !saved.has(card.dataset.id));
    if (!card.hidden) count++;
  });
  $$("[data-save]").forEach((button) => {
    const active = saved.has(button.dataset.save);
    button.setAttribute("aria-pressed", active);
    button.setAttribute(
      "aria-label",
      `${active ? "إلغاء حفظ" : "حفظ"} تصميم ${designs[button.dataset.save].title}`,
    );
  });
  $("#favoriteCount").textContent = saved.size;
  $("#emptyFavorites").hidden = count > 0;
}
$$("[data-save]").forEach((button) =>
  button.addEventListener("click", () => {
    const id = button.dataset.save;
    saved.has(id) ? saved.delete(id) : saved.add(id);
    try {
      localStorage.setItem(key, JSON.stringify([...saved]));
      toast(
        saved.has(id)
          ? "أُضيف التصميم إلى محفوظاتك"
          : "أُزيل التصميم من محفوظاتك",
      );
    } catch {
      toast("تغيرت اختياراتك لهذه الزيارة؛ الحفظ غير متاح في المتصفح.");
    }
    renderGallery();
  }),
);
$$("[data-filter]").forEach((button) =>
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    $$("[data-filter]").forEach((b) => {
      b.classList.toggle("active", b === button);
      b.setAttribute("aria-pressed", b === button);
    });
    renderGallery();
  }),
);
$("#favoritesToggle").addEventListener("click", (e) => {
  onlySaved = !onlySaved;
  e.currentTarget.setAttribute("aria-pressed", onlySaved);
  renderGallery();
});
const menu = $("#menuToggle");
function closeMenu() {
  $("#navigation").classList.remove("open");
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "فتح القائمة");
}
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  $("#navigation").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.setAttribute("aria-label", open ? "إغلاق القائمة" : "فتح القائمة");
});
$$("#navigation a").forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeMenu();
});
document.addEventListener("click", (e) => {
  if (!e.target.closest(".site-header")) closeMenu();
});
function openPlanner(style) {
  closeMenu();
  initPlanner();
  if (typeof style === "string")
    window.dispatchEvent(
      new CustomEvent("futurekit:prefill", { detail: { style } }),
    );
  $("#plannerDialog").showModal();
}
$$("[data-planner]").forEach((button) =>
  button.addEventListener("click", () =>
    openPlanner(button.closest(".material-copy") ? materialStyle : undefined),
  ),
);
$$("[data-close-dialog]").forEach((button) =>
  button.addEventListener("click", () => button.closest("dialog").close()),
);
$$("dialog").forEach((dialog) =>
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) {
      const r = dialog.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        dialog.close();
    }
  }),
);
$$("[data-detail]").forEach((button) =>
  button.addEventListener("click", () => {
    const d = designs[button.dataset.detail];
    selectedStyle = d.style;
    $("#detailTitle").textContent = d.title;
    $("#detailDescription").textContent = d.description;
    $("#detailImage").src = d.image;
    $("#detailImage").alt = d.title;
    $("#detailDialog").showModal();
  }),
);
$("#detailPlanner").addEventListener("click", () => {
  $("#detailDialog").close();
  openPlanner(selectedStyle);
});
const materials = {
  walnut: {
    title: "خشبي دافئ",
    text: "درجات مستوحاة من الجوز، تتناغم مع الأسطح الفاتحة والتفاصيل المعدنية. اختيار لمن يحب الحضور الطبيعي في بيته.",
    image: designs.warm.image,
  },
  cream: {
    title: "كريمي هادئ",
    text: "درجات محايدة تترك للنور مساحة أكبر. جرّب تنسيقها مع سطح حجري فاتح ولمسات خشبية لتكوين مشهد متجانس.",
    image: designs.light.image,
  },
  graphite: {
    title: "داكن معاصر",
    text: "درجات عميقة مع عروق حجرية واضحة. راعِ الإضاءة الطبيعية والعملية حتى تبقى التفاصيل ظاهرة والمساحة مريحة.",
    image: designs.dark.image,
  },
};
$$("[data-material]").forEach((button) =>
  button.addEventListener("click", () => {
    const m = materials[button.dataset.material];
    materialStyle = {
      walnut: "natural",
      cream: "minimal",
      graphite: "signature",
    }[button.dataset.material];
    $("#materialTitle").textContent = m.title;
    $("#materialText").textContent = m.text;
    $("#materialImage").src = m.image;
    $("#materialImage").alt = `إلهام لاتجاه ${m.title}`;
    $$("[data-material]").forEach((b) => {
      b.classList.toggle("selected", b === button);
      b.setAttribute("aria-pressed", b === button);
    });
  }),
);
$("#privacyOpen").addEventListener("click", () =>
  $("#privacyDialog").showModal(),
);
$("#clearData").addEventListener("click", () => {
  try {
    localStorage.removeItem(key);
    localStorage.removeItem("future-kit-planner-v1");
    saved.clear();
    renderGallery();
    window.dispatchEvent(new Event("futurekit:reset"));
    $("#privacyStatus").textContent =
      "مُسحت اختياراتك المحفوظة من هذا المتصفح.";
  } catch {
    $("#privacyStatus").textContent =
      "المتصفح يمنع الوصول إلى التخزين. يمكنك مسح بيانات الموقع من إعدادات المتصفح.";
  }
});
$("#year").textContent = new Date().getFullYear();
renderGallery();
