// ===== لوحة السكرتارية =====

// نجلب نموذج إدخال الرمز
var pinForm = document.getElementById("pin-form");

// نتأكد أننا في صفحة السكرتارية
if (pinForm) {
  // هنا نحفظ الرمز بعد إدخاله لاستخدامه في التحديث التلقائي
  var pin = "";
  // نجلب لوحة القائمة (مخفية حتى يدخل الرمز)
  var panel = document.getElementById("queue-panel");
  // نجلب جسم الجدول
  var tbody = document.getElementById("queue-body");
  // نجلب فقرة الملخص
  var summary = document.getElementById("queue-summary");
  // نجلب فقرة "لا توجد حجوزات"
  var emptyMsg = document.getElementById("queue-empty");
  // نجلب فقرة رسائل الرمز
  var pinMsg = document.getElementById("pin-msg");

  // دالة تنشئ خلية جدول بنص معين
  function makeCell(text) {
    // ننشئ خلية جديدة
    var td = document.createElement("td");
    // نضع النص كنص عادي (آمن من الأكواد الضارة)
    td.textContent = text;
    // نرجع الخلية
    return td;
  }

  // دالة ترسل طلباً للخدمة مع الرمز
  function adminCall(data) {
    // نضيف الرمز للبيانات
    data.pin = pin;
    // نرسل الطلب ونحول الرد إلى كائن
    return fetch(API_URL, { method: "POST", body: JSON.stringify(data) }).then(function (res) { return res.json(); });
  }

  // دالة ترسم الجدول من قائمة الحجوزات
  function render(res) {
    // نفرّغ الجدول القديم
    tbody.textContent = "";
    // نعد من انتهى دوره
    var doneCount = 0;
    // نمر على كل حجز
    res.rows.forEach(function (r) {
      // ننشئ صفاً جديداً
      var tr = document.createElement("tr");
      // إذا انتهى الدور نلوّن الصف رمادياً
      if (r.status === "done") { tr.className = "done"; doneCount++; }
      // نضيف الرقم والاسم وسبب الزيارة والهاتف ووقت الحجز
      tr.appendChild(makeCell(r.number));
      tr.appendChild(makeCell(r.name));
      tr.appendChild(makeCell(r.type));
      tr.appendChild(makeCell(r.phone));
      tr.appendChild(makeCell(r.time));
      // ننشئ خلية الحالة التي فيها الزر
      var stateTd = document.createElement("td");
      // ننشئ الزر
      var btn = document.createElement("button");
      // نحدد نوعه حتى لا يرسل نموذجاً
      btn.type = "button";
      // نكتب نص الزر حسب الحالة
      btn.textContent = (r.status === "done") ? "إلغاء" : "تم الدخول";
      // نعطيه شكلاً مناسباً
      btn.className = "small-btn";
      // عند الضغط نرسل التعديل للخدمة ثم نحدّث القائمة
      btn.addEventListener("click", function () {
        adminCall({ action: "done", number: r.number, undo: r.status === "done" }).then(load);
      });
      // نضع الزر داخل الخلية ثم الخلية داخل الصف
      stateTd.appendChild(btn);
      tr.appendChild(stateTd);
      // نضيف الصف للجدول
      tbody.appendChild(tr);
    });
    // نكتب الملخص: عدد الحجوزات من الحد الأقصى وكم انتهى
    summary.textContent = "التاريخ: " + res.date + " | الحجوزات: " + res.rows.length + " من " + res.limit + " | انتهى: " + doneCount;
    // نظهر رسالة الفراغ فقط إذا ما في حجوزات
    emptyMsg.hidden = res.rows.length > 0;
  }

  // دالة تجلب القائمة من الخدمة وتعرضها
  function load() {
    // نطلب قائمة اليوم
    adminCall({ action: "list" }).then(function (res) {
      // إذا الرمز غلط نبقي لوحة القائمة مخفية
      if (!res.ok) { pinMsg.textContent = "الرمز غير صحيح."; pinMsg.className = "form-msg error"; panel.hidden = true; return; }
      // نخفي نموذج الرمز ونظهر القائمة
      pinForm.hidden = true;
      panel.hidden = false;
      // نرسم الجدول
      render(res);
    }).catch(function () {
      // عند فشل الاتصال نعرض رسالة
      pinMsg.textContent = "تعذر الاتصال بالخدمة.";
      pinMsg.className = "form-msg error";
    });
  }

  // عند إرسال نموذج الرمز
  pinForm.addEventListener("submit", function (event) {
    // نمنع تحديث الصفحة
    event.preventDefault();
    // نحفظ الرمز الذي كتبه المستخدم
    pin = document.getElementById("pin").value.trim();
    // نحمّل القائمة
    load();
  });

  // زر التحديث اليدوي
  document.getElementById("refresh-btn").addEventListener("click", load);

  // تحديث تلقائي كل 30 ثانية عندما تكون القائمة ظاهرة
  setInterval(function () { if (!panel.hidden) { load(); } }, 30000);
}
