"use strict";

const byId = id => document.getElementById(id);
const tabs = [byId("upload-tab"), byId("webcam-tab")];
const file = byId("file");
const dropzone = file.closest("label");
const status = byId("status");
const video = byId("camera");
const cameraToggle = byId("camera-toggle");
const cameraMessage = byId("camera-message");
const capture = byId("capture");
const results = byId("results");
const settings = ["columns", "superRes", "debug"].map(byId);
let photo;
let request;
let stream;
let starting = false;
let cameraVersion = 0;
let downloadUrl;

const translations = {
  title: ["Skin Analysis", "تحلیل پوست"],
  language: ["Language", "زبان"],
  heroFirst: ["A closer look", "نگاهی دقیق‌تر"],
  heroSecond: ["at your skin.", "به پوست شما"],
  intro: ["Take or upload a face photo to see ten skin scores and explore where each visible concern appears.", "از چهره‌تان عکس بگیرید یا عکسی بارگذاری کنید تا ده امتیاز پوست و محل نشانه‌های قابل مشاهده را ببینید."],
  add: ["Add a photo", "افزودن عکس"],
  photoTitle: ["Your face photo", "عکس چهرهٔ شما"],
  lighting: ["Face the camera in bright, even light.", "در نور روشن و یکنواخت، مستقیم به دوربین نگاه کنید."],
  settings: ["Analysis settings", "تنظیمات تحلیل"],
  columns: ["Cards per row", "تعداد کارت‌ها در هر ردیف"],
  superRes: ["Enable AI super-resolution", "افزایش وضوح با هوش مصنوعی"],
  debug: ["Show raw debug values", "نمایش داده‌های خام عیب‌یابی"],
  debugValues: ["Raw debug values", "داده‌های خام عیب‌یابی"],
  source: ["Photo source", "منبع عکس"],
  upload: ["Upload", "بارگذاری"],
  webcam: ["Webcam", "دوربین"],
  choose: ["Choose a photo or drop it here", "عکسی انتخاب کنید یا آن را اینجا بکشید"],
  formats: ["JPG, PNG, BMP or WebP · Up to 200 MB", "فرمت‌های JPG، PNG، BMP و WebP، حداکثر ۲۰۰ مگابایت"],
  cameraEnable: ["Enable webcam", "روشن کردن دوربین"],
  cameraCancel: ["Cancel webcam", "لغو درخواست دوربین"],
  cameraDisable: ["Turn off webcam", "خاموش کردن دوربین"],
  cameraOff: ["Your camera is off.", "دوربین خاموش است."],
  cameraOpening: ["Opening your camera…", "در حال روشن کردن دوربین…"],
  cameraReady: ["Center your face and look straight ahead.", "صورتتان را در مرکز کادر قرار دهید و مستقیم نگاه کنید."],
  cameraUnavailable: ["Camera unavailable. Check browser permissions or upload a photo.", "دوربین در دسترس نیست. مجوز مرورگر را بررسی کنید یا عکسی بارگذاری کنید."],
  capture: ["Take photo", "گرفتن عکس"],
  clear: ["Clear photo", "پاک کردن عکس"],
  analyzing: ["Analyzing your photo…", "در حال تحلیل عکس…"],
  failed: ["Analysis failed. Please try again.", "تحلیل انجام نشد. دوباره تلاش کنید."],
  invalidFile: ["Choose a JPG, PNG, BMP or WebP photo under 200 MB.", "عکسی با فرمت JPG، PNG، BMP یا WebP و حجم کمتر از ۲۰۰ مگابایت انتخاب کنید."],
  scoreSummary: ["Score summary", "خلاصهٔ امتیازها"],
  details: ["Your detailed skin scores", "جزئیات امتیازهای پوست"],
  download: ["Download analyzed image", "دریافت تصویر تحلیل (انگلیسی)"],
  disclaimer: ["Skin scores are estimates for informational use.", "امتیازهای پوست تقریبی و صرفاً برای اطلاع‌رسانی هستند."],
  offers: ["Our Offers", "پیشنهادهای ما"],
  previewNotice: ["This preview shows the interface. Run the Python app to analyze a photo.", "این پیش‌نمایش رابط کاربری را نشان می‌دهد. برای تحلیل عکس، برنامهٔ پایتون را اجرا کنید."],
  noOffers: ["No offers are currently listed.", "در حال حاضر پیشنهادی ثبت نشده است."],
  "Hydration": ["Hydration", "رطوبت پوست"],
  "Blemish prone": ["Blemish prone", "استعداد جوش"],
  "Redness prone": ["Redness prone", "استعداد قرمزی"],
  "Oiliness/Shine": ["Oiliness/Shine", "چربی و براقی"],
  "Dark Spots": ["Dark Spots", "لکه‌های تیره"],
  "Radiance": ["Radiance", "درخشندگی"],
  "Texture": ["Texture", "بافت پوست"],
  "Firmness": ["Firmness", "استحکام پوست"],
  "Wrinkles": ["Wrinkles", "چین‌وچروک"],
  "Dark Circles": ["Dark Circles", "تیرگی زیر چشم"],
  "Good": ["Good", "خوب"],
  "Average": ["Average", "متوسط"],
  "Needs Attention": ["Needs Attention", "نیازمند توجه"],
  "No face detected. Try a centered, well-lit photo.": ["No face detected. Try a centered, well-lit photo.", "چهره‌ای تشخیص داده نشد. عکسی با نور مناسب و چهرهٔ در مرکز امتحان کنید."],
  "This file could not be opened as a photo.": ["This file could not be opened as a photo.", "این فایل به‌عنوان عکس باز نشد."],
  "Analysis failed. Try again with a different photo.": ["Analysis failed. Try again with a different photo.", "تحلیل انجام نشد. با عکس دیگری تلاش کنید."],
  "Choose a photo and a valid card layout.": ["Choose a photo and a valid card layout.", "یک عکس و چیدمان معتبر انتخاب کنید."],
  "Choose a photo smaller than 200 MB.": ["Choose a photo smaller than 200 MB.", "عکسی با حجم کمتر از ۲۰۰ مگابایت انتخاب کنید."],
};

let language = "fa";
try { if (localStorage.getItem("skin-language") === "en") language = "en"; } catch {}
let elapsed;

function tr(key) {
  return translations[key]?.[language === "fa" ? 1 : 0] ?? key;
}

function number(value) {
  return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US").format(value);
}

function updateText(node) {
  if (node.dataset.i18n !== undefined) node.textContent = tr(node.dataset.i18n);
  if (node.dataset.i18nLabel) node.setAttribute("aria-label", tr(node.dataset.i18nLabel));
  if (node.dataset.overlay) {
    const name = tr(node.dataset.overlay);
    node.alt = language === "fa" ? "نقشهٔ " + name : name + " overlay";
  }
  if (node.dataset.score !== undefined) node.textContent = number(node.dataset.score) + "/" + number(100);
}

function localized(node, key) {
  node.dataset.i18n = key;
  updateText(node);
  return node;
}

function showCompletion() {
  status.textContent = language === "fa"
    ? "تحلیل انجام شد · " + number(elapsed) + " ثانیه"
    : "Analysis complete · " + number(elapsed) + " s";
}

function setLanguage(next, remember = false) {
  language = next;
  document.documentElement.lang = next;
  document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
  document.title = tr("title");
  document.querySelectorAll("[data-i18n], [data-i18n-label], [data-overlay], [data-score]").forEach(updateText);
  document.querySelectorAll("[data-language]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.language === next));
  });
  if (elapsed !== undefined) showCompletion();
  if (remember) {
    try { localStorage.setItem("skin-language", next); } catch {}
  }
}

function stopCamera() {
  cameraVersion++;
  starting = false;
  stream?.getTracks().forEach(track => track.stop());
  stream = undefined;
  video.srcObject = null;
  video.hidden = capture.hidden = true;
  localized(cameraToggle, "cameraEnable");
  cameraToggle.setAttribute("aria-pressed", "false");
  localized(cameraMessage, "cameraOff");
}

function selectTab(selected) {
  tabs.forEach(tab => {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    byId(tab.getAttribute("aria-controls")).hidden = !active;
  });
  if (selected === tabs[0]) stopCamera();
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectTab(tab));
  tab.addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = tabs[event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - index];
    selectTab(next);
    next.focus();
  });
});

cameraToggle.addEventListener("click", async () => {
  if (stream || starting) {
    stopCamera();
    return;
  }
  const version = ++cameraVersion;
  starting = true;
  localized(cameraToggle, "cameraCancel");
  localized(cameraMessage, "cameraOpening");
  try {
    const nextStream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user" }, audio: false,
    });
    if (version !== cameraVersion) {
      nextStream.getTracks().forEach(track => track.stop());
      return;
    }
    stream = nextStream;
    starting = false;
    video.srcObject = stream;
    video.hidden = capture.hidden = false;
    localized(cameraToggle, "cameraDisable");
    cameraToggle.setAttribute("aria-pressed", "true");
    localized(cameraMessage, "cameraReady");
  } catch {
    if (version !== cameraVersion) return;
    stopCamera();
    localized(cameraMessage, "cameraUnavailable");
  }
});

capture.addEventListener("click", () => {
  if (!video.videoWidth) return;
  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  stopCamera();
  canvas.toBlob(blob => {
    if (blob) selectPhoto(new File([blob], "Webcam photo.jpg", { type: "image/jpeg" }));
  }, "image/jpeg", .94);
});
window.addEventListener("pagehide", stopCamera);

function message(text, error = false) {
  elapsed = undefined;
  localized(status, text);
  status.classList.toggle("error", error);
}

function makeElement(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

function render(data, columns) {
  const scoreText = (tag, score, className) => {
    const value = makeElement(tag, undefined, className);
    value.dir = "ltr";
    value.dataset.score = score;
    updateText(value);
    return value;
  };
  const scores = byId("scores");
  const cards = byId("cards");
  scores.replaceChildren();
  cards.replaceChildren();
  cards.style.setProperty("--columns", columns);
  data.metrics.forEach(metric => {
    const summary = makeElement("div", undefined, "metric");
    summary.append(localized(makeElement("span", undefined, "metric-label"), metric.name),
      scoreText("strong", metric.score, "metric-number"),
      localized(makeElement("span", undefined, "severity"), metric.severity));
    scores.append(summary);

    const card = makeElement("figure", undefined, "detail-card");
    const image = makeElement("img");
    image.src = "data:image/png;base64," + metric.overlay;
    image.loading = "lazy";
    image.dataset.overlay = metric.name;
    updateText(image);
    const caption = makeElement("figcaption");
    caption.append(localized(makeElement("span"), metric.name), scoreText("strong", metric.score));
    card.append(image, caption);
    cards.append(card);
  });
  byId("debug-panel").hidden = !data.debug;
  byId("debug-values").textContent = data.debug ? JSON.stringify(data.debug, null, 2) : "";
  const bytes = Uint8Array.from(atob(data.download), char => char.charCodeAt(0));
  downloadUrl = URL.createObjectURL(new Blob([bytes], { type: "image/png" }));
  byId("download").href = downloadUrl;
  results.hidden = false;
}

async function analyze() {
  request?.abort();
  results.hidden = true;
  if (downloadUrl) URL.revokeObjectURL(downloadUrl);
  downloadUrl = undefined;
  if (!photo) return;
  const controller = new AbortController();
  request = controller;
  message("analyzing");
  const columns = byId("columns").value;
  const params = new URLSearchParams({
    columns,
    superRes: byId("superRes").checked ? "1" : "0",
    debug: byId("debug").checked ? "1" : "0",
  });
  try {
    const response = await fetch("/api/analyze?" + params, {
      method: "POST", body: photo, signal: controller.signal,
    });
    const data = await response.json();
    if (request !== controller) return;
    if (!response.ok) throw new Error(data.error);
    render(data, columns);
    delete status.dataset.i18n;
    elapsed = data.elapsed;
    showCompletion();
  } catch (error) {
    if (error.name === "AbortError" || request !== controller) return;
    message(translations[error.message] ? error.message : "failed", true);
  }
}

function selectPhoto(nextPhoto) {
  if (!nextPhoto) return;
  if (!/\.(jpe?g|png|bmp|webp)$/i.test(nextPhoto.name) || nextPhoto.size > 200 * 1024 * 1024) {
    message("invalidFile", true);
    return;
  }
  photo = nextPhoto;
  byId("filename").textContent = photo.name;
  byId("selection").hidden = false;
  analyze();
}

file.addEventListener("change", () => {
  selectPhoto(file.files[0]);
  file.value = "";
});
dropzone.addEventListener("dragover", event => {
  event.preventDefault();
  dropzone.classList.add("dragging");
});
dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragging"));
dropzone.addEventListener("drop", event => {
  event.preventDefault();
  dropzone.classList.remove("dragging");
  if (!file.disabled) selectPhoto(event.dataTransfer.files[0]);
});
byId("clear-photo").addEventListener("click", () => {
  photo = undefined;
  byId("selection").hidden = true;
  analyze();
  message("");
});
settings.forEach(field => field.addEventListener("change", analyze));

const offers = byId("offers");
let offersUrl;
const staticPreview = document.documentElement.hasAttribute("data-static-preview");
if (staticPreview) {
  byId("preview-notice").hidden = false;
  file.disabled = true;
  cameraToggle.disabled = true;
} else fetch("/api/config")
  .then(response => response.json())
  .then(config => { offersUrl = config.offersUrl; })
  .catch(() => {});
offers.addEventListener("click", () => {
  if (offersUrl) {
    window.location.assign(offersUrl);
    return;
  }
  const notice = byId("offers-message");
  notice.hidden = !notice.hidden;
  offers.setAttribute("aria-expanded", String(!notice.hidden));
});

localized(cameraToggle, "cameraEnable");
localized(cameraMessage, "cameraOff");
document.querySelectorAll("[data-language]").forEach(button => {
  button.addEventListener("click", () => setLanguage(button.dataset.language, true));
});
setLanguage(language);
