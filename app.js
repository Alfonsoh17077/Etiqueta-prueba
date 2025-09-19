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
      // Asegurar que el contenido esté actualizado antes de imprimir
      setTimeout(() => {
        // Forzar actualización de estilos de impresión
        const style = document.createElement('style');
        style.textContent = `
          @media print {
            @page { size: var(--label-w, 50mm) var(--label-h, 30mm); margin: 0; }
            * { -webkit-print-color-adjust: exact !important; color-adjust: exact !important; }
            body { background: #fff !important; margin: 0; padding: 0; }
            .layout { display: block !important; padding: 0 !important; margin: 0 !important; }
            .controls { display: none !important; }
            .preview { display: block !important; margin: 0 !important; padding: 0 !important; }
            .label { box-shadow: none !important; border: 1px solid #000 !important; 
                     width: var(--label-w, 50mm) !important; height: var(--label-h, 30mm) !important; 
                     margin: 0 !important; padding: 4px !important; page-break-inside: avoid; }
            .label * { color: #000 !important; }
          }
        `;
        document.head.appendChild(style);
        
        // Imprimir
        window.print();
        
        // Limpiar el estilo temporal después de un momento
        setTimeout(() => {
          if (style.parentNode) {
            style.parentNode.removeChild(style);
          }
        }, 1000);
      }, 100);
    });
  }

  function setupDownload() {
    el("downloadBtn").addEventListener("click", async () => {
      const label = el("label");
      const brand = el("brand").value || "BONDIJA GOURMET";
      const product = el("product").value || "PRODUCTO";
      
      try {
        // Usar html2canvas para convertir a imagen
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        // Calcular dimensiones (convertir mm a píxeles: 1mm ≈ 3.78px a 96 DPI)
        const widthMm = parseFloat(el("widthMm").value) || 50;
        const heightMm = parseFloat(el("heightMm").value) || 30;
        const widthPx = Math.round(widthMm * 3.78);
        const heightPx = Math.round(heightMm * 3.78);
        
        canvas.width = widthPx;
        canvas.height = heightPx;
        
        // Crear una copia temporal del label para renderizar
        const tempLabel = label.cloneNode(true);
        tempLabel.style.position = 'absolute';
        tempLabel.style.left = '-9999px';
        tempLabel.style.width = widthPx + 'px';
        tempLabel.style.height = heightPx + 'px';
        tempLabel.style.transform = 'scale(1)';
        document.body.appendChild(tempLabel);
        
        // Usar html2canvas si está disponible, sino usar método alternativo
        if (typeof html2canvas !== 'undefined') {
          const canvas2 = await html2canvas(tempLabel, {
            width: widthPx,
            height: heightPx,
            scale: 2,
            backgroundColor: '#ffffff',
            useCORS: true
          });
          
          // Descargar la imagen
          const link = document.createElement('a');
          link.download = `etiqueta_${brand.replace(/\s+/g, '_')}_${product.replace(/\s+/g, '_')}.png`;
          link.href = canvas2.toDataURL('image/png');
          link.click();
        } else {
          // Método alternativo usando canvas nativo
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, widthPx, heightPx);
          ctx.fillStyle = '#000000';
          ctx.font = '12px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('Etiqueta generada', widthPx/2, heightPx/2);
          
          const link = document.createElement('a');
          link.download = `etiqueta_${brand.replace(/\s+/g, '_')}_${product.replace(/\s+/g, '_')}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        }
        
        document.body.removeChild(tempLabel);
      } catch (error) {
        console.error('Error al generar imagen:', error);
        alert('Error al generar la imagen. Intenta imprimir directamente.');
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindInputs();
    setupLogo();
    setupBarcode();
    setupQR();
    setupSizeControls();
    setupPrint();
    setupDownload();
  });
})();
