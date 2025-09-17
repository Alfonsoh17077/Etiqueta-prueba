(function () {
  const el = (id) => document.getElementById(id);

  const bindings = [
    [
      "brand",
      (v) => {
        document.querySelector(".brand").textContent =
          (v || "").split(" ")[0] || "BONDIJA";
        document.querySelector(".gourmet").textContent = (v || "").includes(" ")
          ? (v || "").split(" ").slice(1).join(" ")
          : "GOURMET";
      },
    ],
    ["product", (v) => (el("productPreview").textContent = v)],
    ["claims", (v) => (el("claimsPreview").textContent = v)],
    ["netWeight", (v) => (el("netWeightPreview").textContent = v)],
    ["kcal", (v) => (el("kcalPreview").textContent = v)],
    ["kcalPct", (v) => (el("kcalPctPreview").textContent = v)],
    ["protein", (v) => (el("proteinPreview").textContent = v)],
    ["proteinPct", (v) => (el("proteinPctPreview").textContent = v)],
    ["fat", (v) => (el("fatPreview").textContent = v)],
    ["fatPct", (v) => (el("fatPctPreview").textContent = v)],
    ["satFat", (v) => (el("satFatPreview").textContent = v)],
    ["satPct", (v) => (el("satPctPreview").textContent = v)],
    ["transFat", (v) => (el("transFatPreview").textContent = v)],
    ["transPct", (v) => (el("transPctPreview").textContent = v)],
    ["carbs", (v) => (el("carbsPreview").textContent = v)],
    ["carbsPct", (v) => (el("carbsPctPreview").textContent = v)],
    ["sugar", (v) => (el("sugarPreview").textContent = v)],
    ["sugarPct", (v) => (el("sugarPctPreview").textContent = v)],
    ["fiber", (v) => (el("fiberPreview").textContent = v)],
    ["fiberPct", (v) => (el("fiberPctPreview").textContent = v)],
    ["sodium", (v) => (el("sodiumPreview").textContent = v)],
    ["sodiumPct", (v) => (el("sodiumPctPreview").textContent = v)],
    ["energyLabel", (v) => (el("energyLabelPreview").textContent = v)],
    ["fatLabel", (v) => (el("fatLabelPreview").textContent = v)],
    ["satLabel", (v) => (el("satLabelPreview").textContent = v)],
    ["transLabel", (v) => (el("transLabelPreview").textContent = v)],
    ["carbLabel", (v) => (el("carbLabelPreview").textContent = v)],
    ["sugarLabel", (v) => (el("sugarLabelPreview").textContent = v)],
    ["fiberLabel", (v) => (el("fiberLabelPreview").textContent = v)],
    ["proteinLabel", (v) => (el("proteinLabelPreview").textContent = v)],
    ["sodiumLabel", (v) => (el("sodiumLabelPreview").textContent = v)],
    ["batch", (v) => (el("batchPreview").textContent = v || "—")],
    [
      "expiry",
      (v) =>
        (el("expiryPreview").textContent = v
          ? new Date(v).toLocaleDateString()
          : "—"),
    ],
    ["ingredients", (v) => (el("ingredientsPreview").textContent = v)],
    ["price", (v) => (el("pricePreview").textContent = (v || "").toString())],
  ];

  function bindInputs() {
    bindings.forEach(([id, apply]) => {
      const input = el(id);
      if (!input) return;
      const update = () => apply(input.value);
      input.addEventListener("input", update);
      update();
    });
  }

  function setupLogo() {
    const input = el("logo");
    const img = el("logoPreview");
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getBarcodePayload() {
    const base = (el("barcodeInput").value || "").replace(/\D/g, "");
    const includePrice = el("includePrice") && el("includePrice").checked;
    const price = (el("price")?.value || "").replace(/[^0-9.]/g, "");
    if (includePrice && price) {
      // Usamos CODE128 para permitir precio al final, ej: 1234567890128|P=89.00
      return { value: `${base}|P=${price}`, format: "code128" };
    }
    return { value: base, format: base.length === 13 ? "ean13" : "code128" };
  }

  function renderBarcode() {
    const payload = getBarcodePayload();
    try {
      JsBarcode("#barcode", payload.value || "0000000000000", {
        format: payload.format,
        width: 1.0,
        height: 26,
        displayValue: true,
        fontSize: 8,
        margin: 0,
      });
    } catch (_) {
      // si hay error de formato, mostramos algo neutro
      JsBarcode("#barcode", "0000000000000", {
        format: "ean13",
        width: 1.0,
        height: 26,
        displayValue: true,
        fontSize: 8,
      });
    }
  }

  function setupBarcode() {
    const inputs = ["barcodeInput", "price", "includePrice"];
    inputs.forEach((id) => {
      const node = el(id);
      if (node)
        ["input", "change"].forEach((ev) =>
          node.addEventListener(ev, renderBarcode)
        );
    });
    renderBarcode();
  }

  function setupQR() {
    const urlInput = el("qrUrl");
    const renderTo = (containerId, size) => {
      const container = document.getElementById(containerId);
      if (!container) return;
      container.innerHTML = "";
      new QRCode(container, {
        text:
          urlInput.value ||
          "https://www.instagram.com/saborealo_dips?igsh=ODZkODJ0YXFqMjFo&utm_source=qr",
        width: size,
        height: size,
        correctLevel: QRCode.CorrectLevel.M,
      });
    };
    const renderAll = () => {
      renderTo("qrContainerLeft", 56);
    };
    ["input", "change"].forEach((e) => urlInput.addEventListener(e, renderAll));
    renderAll();
  }

  function setupSizeControls() {
    const label = el("label");
    const toMm = (n) => `${Math.max(10, Number(n) || 10)}mm`;
    const apply = () => {
      label.style.setProperty("--label-w", toMm(el("widthMm").value));
      label.style.setProperty("--label-h", toMm(el("heightMm").value));
    };
    el("widthMm").addEventListener("input", apply);
    el("heightMm").addEventListener("input", apply);
    // Preset 1.5 oz (aprox 1.75 x 1.0 pulgadas -> 44.5mm x 25.4mm). Dejamos margen y usamos 50x30mm por visibilidad
    el("preset15").addEventListener("click", () => {
      el("widthMm").value = 50;
      el("heightMm").value = 30;
      apply();
    });
    apply();
  }

  function setupPrint() {
    el("printBtn").addEventListener("click", () => {
      window.print();
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindInputs();
    setupLogo();
    setupBarcode();
    setupQR();
    setupSizeControls();
    setupPrint();
  });
})();
