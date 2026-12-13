// ===== القائمة المنسدلة للجوال =====

// نجلب زر القائمة من الصفحة باستخدام الـ id
var menuBtn = document.getElementById("menu-btn");
// نجلب عنصر القائمة نفسه
var mainNav = document.getElementById("main-nav");

// نتأكد أن الزر والقائمة موجودان في الصفحة قبل استخدامهما
if (menuBtn && mainNav) {
  // نضيف حدث النقر على الزر
  menuBtn.addEventListener("click", function () {
    // إذا كانت القائمة مفتوحة نغلقها، وإذا كانت مغلقة نفتحها
    mainNav.classList.toggle("open");
  });
}

// ===== التحقق من نموذج التواصل =====

// نجلب النموذج من الصفحة (يوجد فقط في صفحة تواصل معنا)
var form = document.getElementById("contact-form");

// نتأكد أن النموذج موجود قبل المتابعة
if (form) {
  // نضيف حدث الإرسال للنموذج
  form.addEventListener("submit", function (event) {
    // نمنع الإرسال الافتراضي حتى نتحقق من البيانات أولاً
    event.preventDefault();

    // نقرأ قيمة الاسم ونحذف المسافات الزائدة من الطرفين
    var name = document.getElementById("name").value.trim();
    // نقرأ قيمة البريد الإلكتروني
    var email = document.getElementById("email").value.trim();
    // نقرأ قيمة الموضوع
    var subject = document.getElementById("subject").value.trim();
    // نقرأ قيمة الرسالة
    var message = document.getElementById("message").value.trim();
    // نجلب عنصر الفقرة الذي سنعرض فيه الرسالة للمستخدم
    var msg = document.getElementById("form-msg");

    // إذا كان أي حقل فارغاً نعرض رسالة خطأ
    if (name === "" || email === "" || subject === "" || message === "") {
      // نكتب نص الخطأ
      msg.textContent = "يرجى ملء جميع الحقول.";
      // نجعل شكل الرسالة خطأ (لون أحمر)
      msg.className = "form-msg error";
      // نوقف الدالة هنا
      return;
    }

    // نتأكد أن البريد يحتوي على علامة @ ونقطة بعدها
    if (email.indexOf("@") === -1 || email.indexOf(".", email.indexOf("@")) === -1) {
      // نكتب نص الخطأ
      msg.textContent = "يرجى إدخال بريد إلكتروني صحيح.";
      // نجعل شكل الرسالة خطأ
      msg.className = "form-msg error";
      // نوقف الدالة هنا
      return;
    }

    // إذا كانت البيانات صحيحة نعرض رسالة نجاح
    msg.textContent = "تم إرسال رسالتك بنجاح، شكراً لتواصلك.";
    // نجعل شكل الرسالة نجاح (لون أخضر)
    msg.className = "form-msg success";
    // نفرّغ حقول النموذج
    form.reset();
  });
}

// ===== تنويه إغلاق العيادة =====

// إذا الدكتور ما راح يداوم اليوم غيّر false إلى true
var clinicClosed = false;
// نص التنويه الذي يظهر للناس عند إغلاق العيادة
var closedNotice = "تنويه هام: نود أن نلفت انتباهكم إلى أن الدكتور لا يمكنه القدوم اليوم إلى العيادة، والعيادة مغلقة اليوم.";

// ننفذ الكود التالي فقط إذا كانت العيادة مغلقة
if (clinicClosed) {
  // ننشئ عنصر div جديد للتنويه
  var banner = document.createElement("div");
  // نعطيه الكلاس المسؤول عن شكله (شريط أحمر)
  banner.className = "notice-closed";
  // نكتب نص التنويه داخله
  banner.textContent = closedNotice;
  // نضيفه في أعلى الصفحة قبل أي شيء آخر
  document.body.insertBefore(banner, document.body.firstChild);
}

// ===== حجز رقم =====

// رابط خدمة الحجز (Google Apps Script) - الصقه بين علامتي الاقتباس بعد نشر الخدمة
var API_URL = "PASTE_YOUR_WEB_APP_URL_HERE";

// نجلب نموذج الحجز (يوجد فقط في صفحة حجز رقم)
var bookingForm = document.getElementById("booking-form");

// دالة ترسل طلباً للخدمة بطريقة POST وترجع الرد
function callApi(data) {
  // نرسل البيانات كنص JSON ثم نحول الرد إلى كائن
  return fetch(API_URL, { method: "POST", body: JSON.stringify(data) }).then(function (res) { return res.json(); });
}

// نتأكد أن النموذج موجود قبل المتابعة
if (bookingForm) {
  // نجلب زر الحجز
  var bBtn = document.getElementById("b-submit");
  // نجلب الفقرة التي نعرض فيها رسائل الخطأ
  var bMsg = document.getElementById("booking-msg");
  // نجلب الفقرة التي تعرض عدد الأرقام المتبقية
  var qStatus = document.getElementById("queue-status");

  // دالة تعرض أن العدد اكتمل وتوقف الحجز
  function showFull() {
    // نكتب رسالة اكتمال العدد
    qStatus.textContent = "اكتمل عدد الحجوزات لهذا اليوم. لا يمكن الحجز لليوم التالي مسبقاً، يرجى فتح الصفحة غداً للحجز.";
    // نلوّن الرسالة كخطأ
    qStatus.className = "queue-status full";
    // نعطل زر الحجز
    bBtn.disabled = true;
  }

  // دالة تسأل الخدمة كم رقم باقي اليوم
  function refreshStatus() {
    // نرسل طلب قراءة (GET) لحالة اليوم
    fetch(API_URL).then(function (res) { return res.json(); }).then(function (st) {
      // إذا اكتمل العدد نوقف الحجز
      if (st.full) { showFull(); return; }
      // نكتب عدد الأرقام المتبقية
      qStatus.textContent = "الأرقام المتبقية اليوم: " + st.remaining + " من " + st.limit;
      // نرجع الشكل الطبيعي للرسالة
      qStatus.className = "queue-status";
      // نفعّل زر الحجز
      bBtn.disabled = false;
    }).catch(function () {
      // إذا فشل الاتصال نعرض تنبيهاً
      qStatus.textContent = "تعذر الاتصال بنظام الحجز حالياً.";
    });
  }

  // نحدّث الحالة عند فتح الصفحة
  refreshStatus();

  // نضيف حدث الإرسال للنموذج
  bookingForm.addEventListener("submit", function (event) {
    // نمنع الإرسال الافتراضي حتى لا تتحدث الصفحة
    event.preventDefault();

    // نقرأ الاسم ونحذف المسافات الزائدة
    var bName = document.getElementById("b-name").value.trim();
    // نقرأ رقم الهاتف
    var bPhone = document.getElementById("b-phone").value.trim();
    // نقرأ نوع الزيارة المختار (كشف جديد أو مراجعة دورية)
    var bType = document.getElementById("b-type").value;
    // نجلب صندوق النتيجة الذي يعرض رقم الحجز
    var result = document.getElementById("booking-result");

    // نخفي النتيجة القديمة قبل كل محاولة جديدة
    result.hidden = true;

    // إذا كانت العيادة مغلقة لا نعطي رقماً
    if (clinicClosed) {
      // نعرض تنويه الإغلاق
      bMsg.textContent = closedNotice;
      // نجعل شكله رسالة خطأ
      bMsg.className = "form-msg error";
      // نوقف الدالة هنا
      return;
    }

    // نتأكد أن الحقول الثلاثة ممتلئة
    if (bName === "" || bPhone === "" || bType === "") {
      // نكتب رسالة الخطأ
      bMsg.textContent = "يرجى ملء جميع الحقول.";
      // نجعل شكلها خطأ
      bMsg.className = "form-msg error";
      // نوقف الدالة هنا
      return;
    }

    // نتأكد أن رقم الهاتف لا يقل عن 10 أرقام
    if (bPhone.length < 10) {
      // نكتب رسالة الخطأ
      bMsg.textContent = "يرجى إدخال رقم هاتف صحيح.";
      // نجعل شكلها خطأ
      bMsg.className = "form-msg error";
      // نوقف الدالة هنا
      return;
    }

    // نعطل الزر حتى لا يضغطه الشخص مرتين
    bBtn.disabled = true;
    // نخبر الشخص أن الحجز جارٍ
    bMsg.textContent = "جارٍ الحجز...";
    // نجعل شكل الرسالة عادياً
    bMsg.className = "form-msg";

    // نرسل بيانات الحجز للخدمة التي تعطي الرقم وتحفظه عند السكرتارية
    callApi({ action: "book", name: bName, phone: bPhone, type: bType }).then(function (res) {
      // إذا نجح الحجز
      if (res.ok) {
        // نعرض رقم الحجز داخل صندوق النتيجة
        document.getElementById("ticket-number").textContent = res.number;
        // نكتب نوع الزيارة والتاريخ تحت الرقم
        document.getElementById("ticket-type").textContent = "نوع الزيارة: " + res.type + " - التاريخ: " + res.date;
        // نمسح أي رسالة سابقة
        bMsg.textContent = "";
        // نظهر صندوق النتيجة (فيه التنويه الهام)
        result.hidden = false;
        // نفرّغ حقول النموذج
        bookingForm.reset();
      } else if (res.full) {
        // إذا اكتمل العدد نمسح رسالة الانتظار ونوقف الحجز
        bMsg.textContent = "";
        // نعرض رسالة اكتمال العدد
        showFull();
        // نوقف الدالة هنا
        return;
      } else {
        // أي خطأ آخر نعرض رسالة عامة
        bMsg.textContent = "تعذر إتمام الحجز، يرجى المحاولة مرة أخرى.";
        // نجعل شكلها خطأ
        bMsg.className = "form-msg error";
      }
      // نحدّث عدد الأرقام المتبقية (وهذا يفعّل الزر من جديد إن بقي رقم)
      refreshStatus();
    }).catch(function () {
      // إذا انقطع الاتصال نعرض رسالة خطأ
      bMsg.textContent = "تعذر الاتصال بنظام الحجز، تحقق من الإنترنت وحاول مرة أخرى.";
      // نجعل شكلها خطأ
      bMsg.className = "form-msg error";
      // نعيد تفعيل الزر
      bBtn.disabled = false;
    });
  });
}
