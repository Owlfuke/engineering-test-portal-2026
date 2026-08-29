const app = document.querySelector("#app");
const toast = document.querySelector("#toast");

const SCORES_KEY = "rc-exam-scores";
const ATTEMPT_KEY = "rc-attempt";
const DRAFT_KEY = "rc-draft";
const RESULT_KEY = "rc-result";

const state = {
  route: "home",
  name: localStorage.getItem("rc-user-name") || "",
  attempt: JSON.parse(sessionStorage.getItem(ATTEMPT_KEY) || "null"),
  timerHandle: null,
  result: JSON.parse(sessionStorage.getItem(RESULT_KEY) || "null"),
};

// ===== RESOURCES (Document Links & YouTube Lectures) =====
const resources = [
  // เอกสารประกอบ
  { type: "doc", icon: "📄", label: "RITTA General Concrete Specification", note: "ตารางข้อกำหนดคอนกรีตทั่วไป สำหรับงานโครงสร้าง", url: "" },
  { type: "doc", icon: "📄", label: "RITTA Detailing Standard", note: "มาตรฐานรายละเอียดเหล็กเสริม ระยะฝัง งอขอ ทาบ", url: "" },
  { type: "doc", icon: "📄", label: "Danish Formula Pile Driving Criteria", note: "สูตรคำนวณเกณฑ์การตอกเสาเข็ม", url: "" },
  { type: "doc", icon: "📄", label: "Scaffolding Safety Standard", note: "มาตรฐานความปลอดภัยนั่งร้านค้ำยัน", url: "" },
  { type: "doc", icon: "📄", label: "ACI 318 Construction Joints", note: "ข้อกำหนดแนวหยุดเทคอนกรีต", url: "" },
  // YouTube Lectures
  { type: "youtube", icon: "🎬", label: "การคำนวณเยื้องศูนย์ฐานราก", note: "วิดีโออธิบายวิธีคำนวณค่าการเยื้องศูนย์ของฐานราก", url: "" },
  { type: "youtube", icon: "🎬", label: "ข้อกำหนดคอนกรีต在现场", note: "วิดีโอแนะนำ General Concrete Specification", url: "" },
  { type: "youtube", icon: "🎬", label: "เหล็กเสริม DB12 ระยะฝังและงอขอ", note: "วิดีโอคำนวณความยาวเหล็กเสริม", url: "" },
  { type: "youtube", icon: "🎬", label: "การตอกเสาเข็มและ Blow Count", note: "วิดีโอเกณฑ์ควบคุมการตอกเสาเข็ม", url: "" },
  { type: "youtube", icon: "🎬", label: "นั่งร้านค้ำยัน จุดบกพร่องวิกฤต", note: "วิดีโอตรวจสอบความปลอดภัยนั่งร้าน", url: "" },
];

const questions = [
  {
    id: "q1", number: "1", title: "คำนวณค่าการเยื้องศูนย์ของฐานราก F5 ในแกน X และ Y พร้อมพิจารณาการผ่านเกณฑ์และการขยายฐานราก",
    image: "assets/questions/q1-pile-offset.png", alt: "ผังตำแหน่งเสาเข็ม F5 ตารางระยะคลาดเคลื่อนแกน X และ Y",
    help: "กรอกค่าเป็นเซนติเมตร ใช้เครื่องหมายบวกหรือลบตามผลคำนวณ",
    fields: [
      { name: "q1_x", label: "ค่าการเยื้องศูนย์แกน X (ซม.)", type: "number", step: "0.01" },
      { name: "q1_y", label: "ค่าการเยื้องศูนย์แกน Y (ซม.)", type: "number", step: "0.01" },
      { name: "q1_pass", label: "สรุปผลการตรวจสอบ", type: "select", options: [["pass","ผ่าน"],["fail","ไม่ผ่าน"]] },
      { name: "q1_expand", label: "ต้องขยายฐานรากหรือไม่", type: "select", options: [["yes","ต้องขยาย"],["no","ไม่ต้องขยาย"]] },
    ], columns: 2,
  },
  {
    id: "q2", number: "2", title: "เลือกข้อกำหนดคอนกรีตให้ตรงกับประเภทงานและกำลังอัดที่กำหนด",
    image: "assets/questions/q2-concrete-spec.png", alt: "ตาราง General Concrete Specification ของ RITTA",
    fields: [
      { name: "q2_1_wc", label: "2.1 คาน fc′ 280 ksc — W/C สูงสุด", type: "number", step: "0.01" },
      { name: "q2_1_water", label: "2.1 ปริมาณน้ำสูงสุด (ลิตร)", type: "number", step: "1" },
      { name: "q2_1_slump", label: "2.1 Slump ค่ากลาง (ซม.)", type: "number", step: "0.1" },
      { name: "q2_2_wc", label: "2.2 PTS fc′ 320 ksc — W/C สูงสุด", type: "number", step: "0.01" },
      { name: "q2_2_water", label: "2.2 ปริมาณน้ำสูงสุด (ลิตร)", type: "number", step: "1" },
      { name: "q2_2_slump", label: "2.2 Slump ค่ากลาง (ซม.)", type: "number", step: "0.1" },
    ], columns: 3,
  },
  {
    id: "q3", number: "3", title: "ระบุจำนวนวันขั้นต่ำที่เริ่มรื้อไม้แบบได้หลังเทคอนกรีต",
    help: "กรอกจำนวนวันเต็มตามข้อกำหนดในเอกสารอบรม",
    fields: [
      { name: "q3_1", label: "3.1 แบบข้างฐานราก", type: "number" },
      { name: "q3_2", label: "3.2 แบบข้างเสา", type: "number" },
      { name: "q3_3", label: "3.3 แบบข้างคาน", type: "number" },
      { name: "q3_4", label: "3.4 แบบท้องคาน (ช่วงไม่เกิน 6 ม.)", type: "number" },
      { name: "q3_5", label: "3.5 แบบท้องพื้น", type: "number" },
    ], columns: 3,
  },
  {
    id: "q4", number: "4", title: "คำนวณความยาวเหล็กเสริมตำแหน่ง L1, L2 และ L3 สำหรับ DB12, fc′ 280 ksc",
    images: [
      ["assets/questions/q4-beam-detail.png", "แบบขยายคานต่อเนื่องและตารางระยะฝังเหล็ก"],
      ["assets/questions/q4-standard-hook.png", "ตารางขนาดของอมาตรฐาน 90 และ 180 องศา"],
    ],
    fields: [
      { name: "q4_1", label: "4.1 ระยะฝังตรงก่อนดัด 90° ของ L1 (ซม.)", type: "number", step: "0.1" },
      { name: "q4_2", label: "4.2 ระยะงอขอปลายเหล็กบน L1 (ซม.)", type: "number", step: "0.1" },
      { name: "q4_3", label: "4.3 ความยาวเหล็กพิเศษบน L2 (ซม.)", type: "number", step: "0.1" },
      { name: "q4_4", label: "4.4 ความยาวเหล็กพิเศษล่าง L3 (ซม.)", type: "number", step: "0.1" },
    ], columns: 2,
  },
  {
    id: "q5", number: "5", title: "กำหนดเกณฑ์ควบคุมการตอกเสาเข็ม 0.40 × 0.40 ม. ยาว 9 ม. กำลังรับน้ำหนัก 63 ตัน/ต้น",
    image: "assets/questions/q5-pile-driving.png", alt: "ตาราง Danish formula, Blow Count และ Last 10 Blows",
    fields: [
      { name: "q5_1", label: "5.1 Blow Count ต้องมากกว่า (ครั้ง/ฟุต)", type: "number", step: "1" },
      { name: "q5_2", label: "5.2 Last 10 Blows ต้องไม่เกิน (ซม.)", type: "number", step: "0.01" },
      { name: "q5_3", label: "5.3 หากเสาเข็มจมหมดแล้วยังไม่ผ่านเกณฑ์ จะดำเนินการอย่างไร", type: "textarea", minlength: 20 },
    ], columns: 2,
  },
  {
    id: "q6", number: "6", title: "จากภาพจัดระเบียบและผูกเหล็กพื้นโพสต์เทนชั่น ต้องสั่งตรวจสอบและแก้ไขข้อใดก่อนอนุมัติเทคอนกรีต",
    image: "assets/questions/q6-pt-slab.png", alt: "ภาพหน้างานติดตั้งลวดอัดแรงพื้นโพสต์เทนชั่น",
    choices: [
      ["a","ก. ระดับลวดบริเวณกลางช่วงไม่เท่ากัน"],
      ["b","ข. ลวดเหนือหัวเสาจมลงแทนที่จะเป็น High Point"],
      ["c","ค. ระยะห่าง Uniform Tendon ไม่เท่ากัน"],
      ["d","ง. ถูกทุกข้อ"],
    ],
  },
  {
    id: "q7_1", number: "7.1", title: "จุดบกพร่องร้ายแรงที่สุดของระบบนั่งร้านในภาพคือข้อใด",
    image: "assets/questions/q7-shore-void.png", alt: "เสาค้ำยันตั้งชิดและภายในช่องเปิดพื้น",
    choices: [
      ["a","ก. ฐานเสาค้ำยันอยู่บนขอบ/ช่องเปิดโดยไม่มีคานรองรับกระจายน้ำหนัก"],
      ["b","ข. ถูกต้องตามมาตรฐาน เทคอนกรีตได้ทันที"],
      ["c","ค. พื้นคอนกรีตไม่เรียบ"],
      ["d","ง. ฐานเสาค้ำยันไม่ได้เจาะยึดกับพื้น"],
    ],
  },
  {
    id: "q7_2", number: "7.2", title: "จุดบกพร่องร้ายแรงที่สุดของระบบนั่งร้านสองภาพนี้คือข้อใด",
    image: "assets/questions/q7-jack-extension.png", alt: "ระบบนั่งร้านและ Jack Base ที่ยืดเกลียวยาวมาก",
    choices: [
      ["a","ก. Jack Base และ U-Head ยืดสูงเกินระยะที่ระบบ/แบบรับรอง"],
      ["b","ข. Base Plate ไม่ได้ยึดพุกกับพื้น"],
      ["c","ค. Base Plate บางกว่ามาตรฐาน มอก."],
      ["d","ง. ถูกต้องตามมาตรฐาน เทคอนกรีตได้ทันที"],
    ],
  },
  {
    id: "q8_1", number: "8.1", title: "Concrete Cover ขั้นต่ำของฐานรากที่หล่อติดดินและสัมผัสดินตลอดเวลา",
    choices: [["a","ก. 4.0 ซม."],["b","ข. 5.0 ซม."],["c","ค. 7.5 ซม."],["d","ง. 10.0 ซม."]],
  },
  {
    id: "q8_2", number: "8.2", title: "Concrete Cover ขั้นต่ำของเสาเหนือพื้นดินภายในอาคาร",
    choices: [["a","ก. 2.5 ซม."],["b","ข. 4.0 ซม."],["c","ค. 5.0 ซม."],["d","ง. 7.5 ซม."]],
  },
  {
    id: "q9", number: "9", title: "เลือกข้อกำหนดแนวหยุดเทของเสา พื้น คานหลัก และคานรองที่ถูกต้องที่สุด",
    choices: [
      ["a","ก. เสาหยุดกึ่งกลางความสูง; คานหยุด 1/4 ช่วง; พื้นหยุดขอบเสา"],
      ["b","ข. เสาหยุดใต้ท้องคานพอดี; คาน/พื้นหยุด 1/3–1/2; คานรองห่าง 2 เท่าความกว้างคานหลัก"],
      ["c","ค. เสาหยุดไม่เกิน 75 มม. ใต้ท้องคาน; คาน/พื้นหยุดใน Middle Third; รอยต่อคานรองห่างคานหลักอย่างน้อย 2 เท่าความกว้างคานรอง"],
      ["d","ง. หยุดเทจุดใดก็ได้ตามความสะดวก"],
    ],
  },
  {
    id: "q10", number: "10", title: "เลือกขั้นตอนเตรียมผิว Construction Joint ก่อนเทคอนกรีตต่อที่ถูกต้องที่สุด",
    choices: [
      ["a","ก. ขัดมันให้เรียบและไม่ล้างน้ำ"],
      ["b","ข. ทำผิวหยาบเห็นเม็ดหิน กำจัดฝ้าน้ำปูน/เศษหลุด ล้างสะอาด และทำให้ชื้นโดยไม่เปียกโชก"],
      ["c","ค. ล้างเฉพาะขยะ ปล่อยฝ้าน้ำปูนและขังน้ำไว้"],
      ["d","ง. เททับได้ทันทีโดยไม่เตรียมผิว"],
    ],
  },
];

// Answer key for grading
const answerKey = {
  q1: (ans) => {
    const x = parseFloat(ans.q1_x);
    const y = parseFloat(ans.q1_y);
    let pts = 0;
    if (Math.abs(x - (-0.34)) < 0.1) pts += 0.5;
    if (Math.abs(y - (-2.10)) < 0.1) pts += 0.5;
    if (ans.q1_pass === "pass") pts += 1;
    if (ans.q1_expand === "no") pts += 1;
    return { pts, max: 3, explanation: `คำนวณ X = -0.34 ซม., Y = -2.10 ซม. ค่าเยื้องศูนย์ไม่เกิน 7.5 ซม. จึงผ่านเกณฑ์และไม่ต้องขยายฐานราก`, reference: "RITTA Foundation Specification" };
  },
  q2: (ans) => {
    let pts = 0;
    if (parseFloat(ans.q2_1_wc) === 0.45) pts += 0.5;
    if (parseInt(ans.q2_1_water) === 170) pts += 0.5;
    if (parseFloat(ans.q2_1_slump) === 7.5) pts += 0.5;
    if (parseFloat(ans.q2_2_wc) === 0.40) pts += 0.5;
    if (parseInt(ans.q2_2_water) === 180) pts += 0.5;
    if (parseFloat(ans.q2_2_slump) === 10) pts += 0.5;
    return { pts, max: 3, explanation: "คาน 280ksc: W/C ≤ 0.45, น้ำ ≤ 170L, Slump 7.5 ซม. | PTS 320ksc: W/C ≤ 0.40, น้ำ ≤ 180L, Slump 10 ซม.", reference: "RITTA General Concrete Specification" };
  },
  q3: (ans) => {
    const correct = [2, 2, 2, 14, 14];
    let pts = 0;
    [ans.q3_1, ans.q3_2, ans.q3_3, ans.q3_4, ans.q3_5].forEach((v, i) => { if (parseInt(v) === correct[i]) pts += 0.6; });
    return { pts, max: 3, explanation: "แบบข้างถอดหลัง 2 วัน แบบรองรับน้ำหนัก (ท้องคาน/ท้องพื้น) รอ 14 วัน", reference: "RITTA Formwork Removal Standard" };
  },
  q4: (ans) => {
    let pts = 0;
    if (parseInt(ans.q4_1) === 25) pts += 0.75;
    if (parseInt(ans.q4_2) === 20) pts += 0.75;
    if ([270, 297].includes(parseInt(ans.q4_3))) pts += 0.75;
    if ([60, 300].includes(parseInt(ans.q4_4))) pts += 0.75;
    return { pts, max: 3, explanation: "L1 ฝังตรง 25 ซม., งอขอ 20 ซม., L2 = 270 ซม., L3 = 60 ซม.", reference: "RITTA Detailing Standard DB12" };
  },
  q5: (ans) => {
    let pts = 0;
    if (parseInt(ans.q5_1) >= 50) pts += 1;
    const l10 = parseFloat(ans.q5_2);
    if (Math.abs(l10 - 6.41) < 0.5 || Math.abs(l10 - 6.04) < 0.5) pts += 1;
    if ((ans.q5_3 || "").length >= 20) pts += 1;
    return { pts, max: 3, explanation: "Blow Count > 50 Blows/ft, Last 10 Blows ≤ 6.41 ซม., หากไม่ผ่านต้องต่อเข็ม (Splice) และตอกใหม่", reference: "Danish Formula Pile Driving Criteria" };
  },
  q6: (ans) => {
    const v = ans.q6 || "";
    return { pts: v === "d" ? 3 : 0, max: 3, explanation: "ถูกทุกข้อ — ข้อผิดพลาดในการจัด Profile ส่งผลต่อ High/Low Point, Spacing และความปลอดภัย", reference: "Post-Tensioning Institute (PTI)" };
  },
  q7_1: (ans) => {
    return { pts: (ans.q7_1 || "") === "a" ? 1.5 : 0, max: 1.5, explanation: "ฐานเสาค้ำยันต้องวางบนคานเหล็กรับกระจายน้ำหนัก ห้ามวางบนช่องเปิด", reference: "Scaffolding Safety Standard" };
  },
  q7_2: (ans) => {
    return { pts: (ans.q7_2 || "") === "a" ? 1.5 : 0, max: 1.5, explanation: "Jack Base/U-Head ห้ามยืดเกลียวเกินระยะที่ระบบรับรอง", reference: "Scaffolding Safety Standard" };
  },
  q8_1: (ans) => {
    return { pts: (ans.q8_1 || "") === "c" ? 1.5 : 0, max: 1.5, explanation: "ฐานรากสัมผัสดินต้องใช้ Cover 7.5 ซม.", reference: "มอก.  typeId" };
  },
  q8_2: (ans) => {
    return { pts: (ans.q8_2 || "") === "b" ? 1.5 : 0, max: 1.5, explanation: "เสาภายในอาคาร Cover ขั้นต่ำ 4.0 ซม.", reference: "มอก." };
  },
  q9: (ans) => {
    return { pts: (ans.q9 || "") === "c" ? 3 : 0, max: 3, explanation: "เสาหยุดไม่เกิน 75 มม. ใต้ท้องคาน; คาน/พื้นหยุด Middle Third; คานรองห่าง 2 เท่า", reference: "ACI 318 Construction Joints" };
  },
  q10: (ans) => {
    return { pts: (ans.q10 || "") === "b" ? 3 : 0, max: 3, explanation: "สกัดผิวหยาบ กำจัดฝ้าน้ำปูน ล้างสะอาด พรมน้ำให้ชื้นก่อนเท", reference: "ACI 318 Construction Joint Preparation" };
  },
};

// ===== UTILITY =====
function escapeHtml(value = "") {
  return String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char]));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 3200);
}

function formatDuration(totalSeconds = 0) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  return hours ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}` : `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function getScores() {
  return JSON.parse(localStorage.getItem(SCORES_KEY) || "[]");
}

function saveScore(entry) {
  const scores = getScores();
  scores.push(entry);
  localStorage.setItem(SCORES_KEY, JSON.stringify(scores));
}

// ===== NAVIGATION =====
function go(route) {
  if (state.timerHandle) window.clearInterval(state.timerHandle);
  state.timerHandle = null;
  state.route = route;
  location.hash = route;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function updateHeader() {
  const userChip = document.querySelector("#user-chip");
  userChip.classList.toggle("hidden", !state.name);
  userChip.textContent = state.name ? `👤 ${state.name}` : "";
  document.querySelectorAll(".nav-link").forEach((button) => button.classList.toggle("active", button.dataset.route === state.route));
}

// ===== HOME =====
function renderHome() {
  const resume = state.attempt && !state.result;
  app.innerHTML = `
    <section class="hero"><div class="container hero-grid">
      <div class="hero-copy">
        <p class="eyebrow">ENGINEER / FOREMAN · 2026</p>
        <h1>แบบทดสอบ<br><span>RC DETAILING</span></h1>
        <p>ทดสอบการอ่านแบบ การควบคุมคอนกรีต เหล็กเสริม ฐานราก เสาเข็ม พื้นโพสต์เทนชั่น และความปลอดภัยงานค้ำยัน พร้อมเฉลยเชิงเหตุผลหลังส่งคำตอบ</p>
        
        <div class="name-input-section" style="margin-top: 1.5rem;">
          <label style="font-weight: 600; margin-bottom: 0.5rem; display: block;">กรอกชื่อของคุณเพื่อลง Score Board</label>
          <div style="display: flex; gap: 0.5rem;">
            <input type="text" id="name-input" placeholder="ชื่อ - นามสกุล" value="${escapeHtml(state.name)}" 
              style="flex: 1; padding: 0.75rem 1rem; border: 2px solid #e2e8f0; border-radius: 0.75rem; font-size: 1rem; outline: none;"
              onfocus="this.style.borderColor='#3b82f6'" onblur="this.style.borderColor='#e2e8f0'" />
          </div>
        </div>

        <div class="hero-actions" style="margin-top: 1rem;">
          <button class="button button-primary" id="start-button">${resume ? "ทำข้อสอบต่อ" : "เริ่มทำข้อสอบ"}</button>
          <button class="button button-dark" data-go="resources">📚 ดูเอกสารประกอบ</button>
          <button class="button button-dark" data-go="leaderboard">🏆 ดู Score Board</button>
        </div>
      </div>
      <aside class="hero-card">
        <h2>TEST–01 / FIELD KNOWLEDGE</h2>
        <div class="stat-list">
          <div class="stat"><span>หัวข้อหลัก</span><strong>10</strong></div>
          <div class="stat"><span>คะแนนเต็ม</span><strong>30</strong></div>
          <div class="stat"><span>รูปประกอบจากโจทย์</span><strong>8</strong></div>
          <div class="stat"><span>จำนวนครั้งที่ส่งได้</span><strong>1</strong></div>
        </div>
      </aside>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-title"><h2>วิธีทำข้อสอบ</h2><p>คำตอบจะยังไม่ถูกตรวจระหว่างทำ ต้องตอบให้ครบและกดส่งครั้งเดียว จากนั้นระบบจึงแสดงคะแนนและเฉลยทั้งหมด</p></div>
      <div class="feature-grid">
        <article class="feature-card"><span class="feature-index">01 / NAME</span><h3>กรอกชื่อ</h3><p>กรอกชื่อของคุณเพื่อบันทึกผลลง Score Board ไม่ต้องลงทะเบียน</p></article>
        <article class="feature-card"><span class="feature-index">02 / COMPLETE</span><h3>ทำให้ครบก่อนส่ง</h3><p>มีทั้งช่องตัวเลข ข้อเขียน และตัวเลือก ระบบบันทึกเวลาอัตโนมัติ</p></article>
        <article class="feature-card"><span class="feature-index">03 / REVIEW</span><h3>เฉลยพร้อมหลักฐาน</h3><p>ดูวิธีคิด หน้าเอกสารอ้างอิง และข้อกำหนดมาตรฐานหลังส่งคำตอบแล้วเท่านั้น</p></article>
      </div>
    </div></section>`;

  document.querySelector("#start-button").addEventListener("click", startExam);
  document.querySelector("#name-input").addEventListener("input", (e) => {
    state.name = e.target.value.trim();
    localStorage.setItem("rc-user-name", state.name);
    updateHeader();
  });
  document.querySelectorAll("[data-go]").forEach((button) => button.addEventListener("click", () => go(button.dataset.go)));
}

// ===== EXAM =====
function fieldHtml(field) {
  if (field.type === "select") {
    return `<label>${escapeHtml(field.label)}<select name="${field.name}" required><option value="">— เลือกคำตอบ —</option>${field.options.map(([v, l]) => `<option value="${v}">${escapeHtml(l)}</option>`).join("")}</select></label>`;
  }
  if (field.type === "textarea") {
    return `<label style="grid-column:1/-1">${escapeHtml(field.label)}<textarea name="${field.name}" minlength="${field.minlength || 1}" required placeholder="อธิบายลำดับการทำงาน เหตุผล และผู้ที่ต้องประสานงาน"></textarea></label>`;
  }
  return `<label>${escapeHtml(field.label)}<input name="${field.name}" type="number" step="${field.step || 1}" required inputmode="decimal" /></label>`;
}

function questionHtml(question) {
  const media = question.image
    ? `<img class="question-image" src="${question.image}" alt="${escapeHtml(question.alt)}" loading="lazy" />`
    : (question.images || []).map(([src, alt]) => `<img class="question-image" src="${src}" alt="${escapeHtml(alt)}" loading="lazy" />`).join("");
  const answers = question.fields
    ? `<div class="answer-fields field-grid ${question.columns === 3 ? "three" : "two"}">${question.fields.map(fieldHtml).join("")}</div>`
    : `<div class="choice-list">${question.choices.map(([value, label]) => `<label class="choice"><input type="radio" name="${question.id}" value="${value}" required /><span>${escapeHtml(label)}</span></label>`).join("")}</div>`;
  return `<article class="question-card" id="question-${question.id}" data-question="${question.id}">
    <div class="question-head"><span class="question-number">${question.number}</span><h2>${escapeHtml(question.title)}</h2></div>
    ${question.help ? `<p class="question-help">${escapeHtml(question.help)}</p>` : ""}${media}${answers}
  </article>`;
}

function renderExam() {
  if (!state.name) { showToast("กรุณากรอกชื่อก่อนทำข้อสอบ"); go("home"); return; }
  if (state.result) return go("results");
  app.innerHTML = `
    <section class="page-head"><div class="container"><p class="eyebrow">TEST–01 / FIELD KNOWLEDGE</p><h1>แบบทดสอบความรู้หน้างาน</h1><p>ตอบทุกข้อให้ครบก่อนกดส่ง ระบบจะไม่แสดงว่าข้อใดถูกหรือผิดระหว่างทำ</p></div></section>
    <div class="exam-toolbar"><div class="container"><div><span class="progress-text">เวลาที่ใช้</span><div class="timer" id="timer">0:00</div></div><div class="progress-text" id="progress">ตอบแล้ว 0 / ${questions.length} หัวข้อ</div></div></div>
    <form id="exam-form" class="container exam-layout">
      <section class="question-stack">${questions.map(questionHtml).join("")}</section>
      <aside class="exam-sidebar"><h3>ตรวจความครบถ้วน</h3><div class="question-nav">${questions.map((q, i) => `<button type="button" data-target="${q.id}" aria-label="ไปข้อ ${q.number}">${i + 1}</button>`).join("")}</div><p class="sidebar-note">ปุ่มสีเขียวหมายถึงหัวข้อนั้นตอบครบทุกช่องแล้ว</p><button class="button button-primary exam-submit" type="submit">ส่งคำตอบ</button></aside>
    </form>`;
  const form = document.querySelector("#exam-form");
  restoreDraft(form);
  form.addEventListener("input", () => { saveDraft(form); updateProgress(form); });
  form.addEventListener("submit", submitExam);
  document.querySelectorAll("[data-target]").forEach((button) => button.addEventListener("click", () => document.querySelector(`#question-${button.dataset.target}`).scrollIntoView({ behavior: "smooth" })));
  updateProgress(form);
  updateTimer();
  state.timerHandle = window.setInterval(updateTimer, 1000);
}

function questionAnswered(form, question) {
  if (question.fields) return question.fields.every((field) => String(new FormData(form).get(field.name) || "").trim().length >= (field.minlength || 1));
  return Boolean(new FormData(form).get(question.id));
}

function updateProgress(form) {
  let answered = 0;
  questions.forEach((question, index) => {
    const complete = questionAnswered(form, question);
    answered += complete ? 1 : 0;
    document.querySelectorAll(".question-nav button")[index]?.classList.toggle("answered", complete);
  });
  document.querySelector("#progress").textContent = `ตอบแล้ว ${answered} / ${questions.length} หัวข้อ`;
}

function saveDraft(form) {
  const answers = Object.fromEntries(new FormData(form).entries());
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(answers));
}

function restoreDraft(form) {
  const draft = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null");
  if (!draft) return;
  Object.entries(draft).forEach(([name, value]) => {
    const elements = form.elements[name];
    if (!elements) return;
    if (elements instanceof RadioNodeList) {
      [...elements].forEach((element) => { element.checked = element.value === value; });
    } else elements.value = value;
  });
}

function updateTimer() {
  const started = new Date(state.attempt?.started_at || Date.now()).getTime();
  const seconds = Math.floor((Date.now() - started) / 1000);
  const timer = document.querySelector("#timer");
  if (timer) timer.textContent = formatDuration(seconds);
}

function startExam() {
  if (!state.name) { showToast("กรุณากรอกชื่อก่อนทำข้อสอบ"); return; }
  if (!state.attempt) {
    state.attempt = { attempt_id: crypto.randomUUID(), started_at: new Date().toISOString() };
    sessionStorage.setItem(ATTEMPT_KEY, JSON.stringify(state.attempt));
  }
  go("exam");
}

function submitExam(event) {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  if (!window.confirm("ส่งคำตอบตอนนี้? หลังส่งแล้วจะไม่สามารถแก้ไขหรือส่งซ้ำได้")) return;

  const submitButton = form.querySelector("[type=submit]");
  submitButton.disabled = true;
  submitButton.textContent = "กำลังตรวจคำตอบ…";

  const answers = Object.fromEntries(new FormData(form).entries());
  const seconds = Math.floor((Date.now() - new Date(state.attempt.started_at).getTime()) / 1000);

  // Grade locally
  let totalScore = 0;
  let totalMax = 0;
  const details = [];

  for (const q of questions) {
    const handler = answerKey[q.id];
    if (!handler) continue;
    const result = handler(answers);
    totalScore += result.pts;
    totalMax += result.max;
    details.push({
      id: q.id,
      label: `ข้อ ${q.number}. ${q.title}`,
      user_answer: formatUserAnswer(q, answers),
      explanation: result.explanation,
      reference: result.reference,
      awarded: result.pts,
      points: result.max,
    });
  }

  const result = {
    score: Math.round(totalScore * 10) / 10,
    max_score: totalMax,
    duration_seconds: seconds,
    submitted_at: new Date().toISOString(),
    details,
  };

  state.result = result;
  sessionStorage.setItem(RESULT_KEY, JSON.stringify(result));
  sessionStorage.removeItem(DRAFT_KEY);
  sessionStorage.removeItem(ATTEMPT_KEY);

  // Save to persistent scoreboard (cannot be edited)
  saveScore({
    name: state.name,
    score: result.score,
    max_score: result.max_score,
    duration_seconds: result.duration_seconds,
    submitted_at: result.submitted_at,
  });

  go("results");
  showToast("ส่งคำตอบสำเร็จ!");
}

function formatUserAnswer(question, answers) {
  if (question.fields) {
    return question.fields.map((f) => {
      const v = answers[f.name] || "—";
      if (f.type === "select") {
        const opt = (f.options || []).find(([val]) => val === v);
        return opt ? opt[1] : v;
      }
      return `${f.label}: ${v}`;
    }).join(", ");
  }
  const val = answers[question.id] || "";
  const opt = (question.choices || []).find(([v]) => v === val);
  return opt ? opt[1] : val || "—";
}

// ===== RESULTS =====
function renderResults() {
  if (!state.result) return go("home");
  const result = state.result;
  const pct = Math.round((result.score / result.max_score) * 100);
  const passed = pct >= 80;

  const detailCards = (result.details || []).map((item) => `
    <article class="result-card ${item.awarded === item.points ? "correct" : "incorrect"}">
      <div class="result-meta"><h3>${escapeHtml(item.label)}</h3><strong>${item.awarded}/${item.points} คะแนน</strong></div>
      <p><strong>คำตอบของคุณ:</strong> ${escapeHtml(item.user_answer || "—")}</p>
      <div class="answer-box"><strong>คำตอบและเหตุผล</strong><p>${escapeHtml(item.explanation)}</p></div>
      <p class="reference"><strong>อ้างอิง:</strong> ${escapeHtml(item.reference)}</p>
    </article>`).join("");

  app.innerHTML = `
    <section class="result-hero"><div class="container result-summary">
      <div>
        <p class="eyebrow">${passed ? "PASSED" : "FAILED"}</p>
        <h1>${passed ? "🎉 ยินดีด้วย! คุณผ่านเกณฑ์" : "📋 ไม่ผ่านเกณฑ์"}</h1>
        <p>ผู้ทำแบบทดสอบ: <strong>${escapeHtml(state.name)}</strong> · ใช้เวลา ${formatDuration(result.duration_seconds)} · เกณฑ์ผ่าน 80%</p>
      </div>
      <div class="result-score" style="color: ${passed ? "#10b981" : "#ef4444"}">${result.score}<small> / ${result.max_score}</small></div>
    </div></section>
    <section class="container">
      <div class="result-list">${detailCards}</div>
      <div style="text-align: center; margin-top: 2rem;">
        <button class="button button-primary" onclick="location.reload()">ทำแบบทดสอบใหม่</button>
        <button class="button button-dark" onclick="location.hash='leaderboard'; location.reload();">ดู Score Board</button>
      </div>
    </section>`;
}

// ===== LEADERBOARD =====
function renderLeaderboard() {
  const scores = getScores();
  app.innerHTML = `<section class="page-head"><div class="container"><p class="eyebrow">RANKING</p><h1>Score Board</h1><p>เรียงคะแนนจากมากไปน้อย เวลาเท่ากันใช้น้อยกว่าเป็นลำดับถัดไป</p></div></section><section class="section"><div class="container" id="leaderboard-content"></div></section>`;

  const target = document.querySelector("#leaderboard-content");
  if (!scores.length) {
    target.innerHTML = '<div class="empty-state"><h2>ยังไม่มีผู้ส่งคำตอบ</h2><p>เป็นคนแรกที่ทำแบบทดสอบ!</p></div>';
    return;
  }

  // Sort: score desc, then duration asc
  scores.sort((a, b) => b.score - a.score || a.duration_seconds - b.duration_seconds);

  target.innerHTML = `
    <div class="table-wrap"><table><thead><tr><th>อันดับ</th><th>ชื่อ</th><th>คะแนน</th><th>เปอร์เซ็นต์</th><th>เวลา</th><th>วันที่ส่ง</th></tr></thead><tbody>
    ${scores.map((row, index) => {
      const pct = Math.round((row.score / row.max_score) * 100);
      const passed = pct >= 80;
      return `<tr>
        <td class="rank">${index + 1}</td>
        <td><strong>${escapeHtml(row.name)}</strong></td>
        <td><span class="score-pill">${row.score}/${row.max_score}</span></td>
        <td><span style="color: ${passed ? "#10b981" : "#ef4444"}; font-weight: 700;">${pct}% ${passed ? "✓" : "✗"}</span></td>
        <td>${formatDuration(row.duration_seconds)}</td>
        <td>${new Date(row.submitted_at).toLocaleString("th-TH")}</td>
      </tr>`;
    }).join("")}
    </tbody></table></div>
    <div style="text-align: center; margin-top: 2rem;">
      <button class="button button-primary" onclick="location.hash='home'; location.reload();">กลับหน้าแรก</button>
    </div>`;
}

// ===== RESOURCES PAGE =====
function renderResources() {
  const docLinks = resources.filter(r => r.type === "doc");
  const ytLinks = resources.filter(r => r.type === "youtube");

  const docCards = docLinks.map((r) => `
    <article class="resource-card">
      <span class="feature-index">${r.icon} เอกสาร</span>
      <h3>${escapeHtml(r.label)}</h3>
      <p>${escapeHtml(r.note)}</p>
      ${r.url ? `<a class="button button-small" href="${escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">เปิดเอกสาร ↗</a>` : '<button class="button button-small" disabled>รอใส่ลิงก์</button>'}
    </article>`).join("");

  const ytCards = ytLinks.map((r) => `
    <article class="resource-card">
      <span class="feature-index">${r.icon} วิดีโอ</span>
      <h3>${escapeHtml(r.label)}</h3>
      <p>${escapeHtml(r.note)}</p>
      ${r.url ? `<a class="button button-small" href="${escapeHtml(r.url)}" target=""_blank" rel="noopener noreferrer">ดูวิดีโอ ↗</a>` : '<button class="button button-small" disabled>รอใส่ลิงก์</button>'}
    </article>`).join("");

  app.innerHTML = `
    <section class="page-head"><div class="container">
      <p class="eyebrow">STUDY MATERIALS</p>
      <h1>เอกสารประกอบการสอบ</h1>
      <p>ทบทวนเนื้อหาก่อนเริ่มทำข้อสอบ เอกสารและวิดีโอเหล่านี้จะช่วยให้ทำข้อสอบได้ดีขึ้น</p>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-title"><h2>📄 เอกสารประกอบ</h2><p>ตารางข้อกำหนดและมาตรฐานที่ใช้อ้างอิงในข้อสอบ</p></div>
      <div class="feature-grid">${docCards}</div>
    </div></section>
    <section class="section"><div class="container">
      <div class="section-title"><h2>🎬 วิดีโอ Lecture</h2><p>วิดีโออธิบายเนื้อหาแต่ละหัวข้ออย่างละเอียด</p></div>
      <div class="feature-grid">${ytCards}</div>
    </div></section>
    <section class="section"><div class="container" style="text-align:center;">
      <button class="button button-primary" onclick="location.hash='home'; location.reload();">กลับหน้าแรก</button>
    </div></section>`;
}

// ===== RENDER =====
function render() {
  updateHeader();
  if (state.route === "exam") renderExam();
  else if (state.route === "results") renderResults();
  else if (state.route === "leaderboard") renderLeaderboard();
  else if (state.route === "resources") renderResources();
  else renderHome();
  app.focus({ preventScroll: true });
}

document.querySelectorAll("[data-route]").forEach((button) => button.addEventListener("click", () => go(button.dataset.route)));
window.addEventListener("hashchange", () => { state.route = location.hash.slice(1) || "home"; render(); });

state.route = location.hash.slice(1) || (state.result ? "results" : "home");
render();
