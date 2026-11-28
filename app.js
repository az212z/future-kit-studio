import { designs } from "./projects.js?v=5";
import { siteConfig } from "./config.js?v=5";
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const key = "future-kit-favorites";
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
  currentProject = "warm";
const projectIds = Object.keys(designs);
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
  $("#galleryCount").textContent =
    `${count} من ${projectIds.length} تصاميم للاستلهام`;
  $("#detailSave").setAttribute("aria-pressed", saved.has(currentProject));
  $("#detailSave span").textContent = saved.has(currentProject)
    ? "إلغاء الحفظ"
    : "حفظ التصميم";
}
function toggleFavorite(id) {
  saved.has(id) ? saved.delete(id) : saved.add(id);
  try {
    localStorage.setItem(key, JSON.stringify([...saved]));
    toast(
      saved.has(id)
        ? "أُضيف التصميم إلى محفوظاتك"
        : "أُزيل التصميم من محفوظاتك",
    );
  } catch {
    toast("تغيرت اختياراتك لهذه الزيارة الحفظ غير متاح في المتصفح");
  }
  renderGallery();
}
$$("[data-save]").forEach((button) =>
  button.addEventListener("click", () => toggleFavorite(button.dataset.save)),
);
$("#detailSave").addEventListener("click", () =>
  toggleFavorite(currentProject),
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
function showProject(id, open = true) {
  currentProject = id;
  const d = designs[id];
  $("#detailTitle").textContent = d.title;
  $("#detailDescription").textContent = d.description;
  $("#detailImage").src = d.image;
  $("#detailImage").alt = d.alt;
  $("#detailMood").textContent = d.mood;
  $("#detailColors").textContent = d.colors;
  $("#detailFeature").textContent = d.detail;
  $("#projectPosition").textContent =
    `${projectIds.indexOf(id) + 1} من ${projectIds.length}`;
  renderGallery();
  if (open) $("#detailDialog").showModal();
  $("#detailDialog").scrollTo({ top: 0 });
}
$$("[data-detail]").forEach((button) =>
  button.addEventListener("click", () => showProject(button.dataset.detail)),
);
function navigateProject(delta) {
  const i =
    (projectIds.indexOf(currentProject) + delta + projectIds.length) %
    projectIds.length;
  showProject(projectIds[i], false);
  $("#detailTitle").focus({ preventScroll: true });
}
$("#previousProject").addEventListener("click", () => navigateProject(-1));
$("#nextProject").addEventListener("click", () => navigateProject(1));
$("#expandPhoto").addEventListener("click", () => {
  const d = designs[currentProject];
  $("#fullPhoto").src = d.image;
  $("#fullPhoto").alt = d.alt;
  $("#photoDialog").showModal();
});
const whatsappNumber = String(siteConfig.whatsappNumber || "").replace(
  /[+\s-]/g,
  "",
);
const whatsappReady = /^[1-9]\d{7,14}$/.test(whatsappNumber);
$$("[data-wa-soon]").forEach((label) => (label.hidden = whatsappReady));
$$("[data-whatsapp]").forEach((button) =>
  button.addEventListener("click", () => {
    if (!whatsappReady) {
      $("#whatsappDialog").showModal();
      return;
    }
    const message = $("#detailDialog").open
      ? `السلام عليكم أرغب بالاستفسار عن تصميم ${designs[currentProject].title}`
      : "السلام عليكم أرغب بالاستفسار عن مطابخ فيوتشر كيت";
    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }),
);
const materials = {
  walnut: {
    title: "خشبي دافئ",
    text: "درجات مستوحاة من الجوز تتكامل مع الأسطح الحجرية الفاتحة وتمنح المساحة دفئًا متزنًا",
    image: designs.warm.image,
  },
  cream: {
    title: "كريمي هادئ",
    text: "درجات كريمية هادئة تنسجم مع الحجر الفاتح واللمسات الخشبية وتمنح الواجهات مظهرًا متجانسًا",
    image: designs.light.image,
  },
  graphite: {
    title: "داكن معاصر",
    text: "درجات عميقة تبرز جمال الحجر وتحتاج إلى توزيع مدروس للإضاءة لإظهار تفاصيل الأسطح وتوفير راحة الاستخدام",
    image: designs.dark.image,
  },
};
$$("[data-material]").forEach((button) =>
  button.addEventListener("click", () => {
    const m = materials[button.dataset.material];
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
    $("#privacyStatus").textContent = "مُسحت اختياراتك المحفوظة من هذا المتصفح";
  } catch {
    $("#privacyStatus").textContent =
      "المتصفح يمنع الوصول إلى التخزين يمكنك مسح بيانات الموقع من إعدادات المتصفح";
  }
});
$("#year").textContent = new Date().getFullYear();
renderGallery();
