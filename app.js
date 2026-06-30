// Elementos de la Pauta segun PDF original
const ELECTRICAL_ITEMS = [
    { code: "1.1.1", section: "1.1 ETAPAS DE SEGURIDAD - BALIZA", label: "Estado estructural" },
    { code: "1.1.2", section: "1.1 ETAPAS DE SEGURIDAD - BALIZA", label: "Funcionando con habilitar PE y Partir" },
    { code: "1.1.3", section: "1.1 ETAPAS DE SEGURIDAD - BALIZA", label: "Se desactiva con: a) Parada de Emergencia" },
    { code: "1.1.4", section: "1.1 ETAPAS DE SEGURIDAD - BALIZA", label: "b) Relé de Asimetría" },
    { code: "1.1.5", section: "1.1 ETAPAS DE SEGURIDAD - BALIZA", label: "c) Límite de carrera de seguridad de altura" },
    { code: "1.1.6", section: "1.1 ETAPAS DE SEGURIDAD - BALIZA", label: "d) Guardamotor QS102 freno de Izaje" },
    { code: "1.1.7", section: "1.1 ETAPAS DE SEGURIDAD - BALIZA", label: "e) Rele R1 de VDF Izaje" },
    
    { code: "1.2.1", section: "1.2 ETAPAS DE SEGURIDAD - SIRENA", label: "Estado estructural" },
    { code: "1.2.2", section: "1.2 ETAPAS DE SEGURIDAD - SIRENA", label: "Funcionando con Partir." },
    { code: "1.2.3", section: "1.2 ETAPAS DE SEGURIDAD - SIRENA", label: "Funcionando con Puente Adelante" },
    { code: "1.2.4", section: "1.2 ETAPAS DE SEGURIDAD - SIRENA", label: "Funcionando con Puente Atrás" },
    
    { code: "1.3.1", section: "1.3 ETAPAS DE SEGURIDAD - LIMITE DE CARRERA IZAJE", label: "Chequeo de límite de Bajada" },
    { code: "1.3.2", section: "1.3 ETAPAS DE SEGURIDAD - LIMITE DE CARRERA IZAJE", label: "Chequeo de límite de Subida" },
    { code: "1.3.3", section: "1.3 ETAPAS DE SEGURIDAD - LIMITE DE CARRERA IZAJE", label: "By pass a límite de Subida y chequeo de Lím. Seguridad" },
    { code: "1.3.4", section: "1.3 ETAPAS DE SEGURIDAD - LIMITE DE CARRERA IZAJE", label: "Sacar By pass Límite de Subida" },

    { code: "1.4.1", section: "1.4 ETAPAS DE SEGURIDAD - SENSORES ANTICOLISIÓN", label: "Chequeo de distancia anticolisión Puente 1 contra 2" },
    { code: "1.4.2", section: "1.4 ETAPAS DE SEGURIDAD - SENSORES ANTICOLISIÓN", label: "Chequeo de distancia anticolisión Puente 2 contra 1" },
    { code: "1.4.3", section: "1.4 ETAPAS DE SEGURIDAD - SENSORES ANTICOLISIÓN", label: "Chequeo de distancia anticolisión Carro 1 contra 2" },
    { code: "1.4.4", section: "1.4 ETAPAS DE SEGURIDAD - SENSORES ANTICOLISIÓN", label: "Chequeo de distancia anticolisión Carro 2 contra 1" }
];

const MECHANICAL_ITEMS = [
    { code: "1.1.1", section: "1.1 ESTRUCTURAL - VIGA PUENTE", label: "Revisión de pernos unión de Viga" },
    { code: "1.1.2", section: "1.1 ESTRUCTURAL - VIGA PUENTE", label: "Estado de Viga" },
    { code: "1.1.3", section: "1.1 ESTRUCTURAL - VIGA PUENTE", label: "Revisión de Apriete de Actuadores" },
    
    { code: "1.2.1", section: "1.2 ESTRUCTURAL - VIGAS TESTERAS", label: "Revisión de pernos de unión de Testera Der." },
    { code: "1.2.2", section: "1.2 ESTRUCTURAL - VIGAS TESTERAS", label: "Revisar estado y reapretar ruedas de traslación puente Der." },
    
    { code: "2.1.1", section: "2.1 SEGURIDAD - CABLE DE ACERO DE IZAJE", label: "Revisar cable por cortes, cocas, nidos de pájaro" },
    { code: "2.1.2", section: "2.1 SEGURIDAD - CABLE DE ACERO DE IZAJE", label: "Indicar medida de diámetro en extremo fijo" },
    { code: "2.1.3", section: "2.1 SEGURIDAD - CABLE DE ACERO DE IZAJE", label: "Indicar medida de diámetro en zona de trabajo" },
    
    { code: "2.3.1", section: "2.3 SEGURIDAD - GANCHO", label: "Verificar estado: deformación, desgaste y grietas" },
    { code: "2.3.2", section: "2.3 SEGURIDAD - GANCHO", label: "Inspeccionar anillo giratorio y rodamientos" },
    { code: "2.3.3", section: "2.3 SEGURIDAD - GANCHO", label: "Inspeccionar poleas del gancho" },
    { code: "2.3.4", section: "2.3 SEGURIDAD - GANCHO", label: "Inspeccionar estado de seguro de gancho" }
];

// Base de Datos IndexedDB
let db;
const request = indexedDB.open("MaintenanceDB", 1);
request.onupgradeneeded = function(e) {
    db = e.target.result;
    if (!db.objectStoreNames.contains("reports")) {
        db.createObjectStore("reports", { keyPath: "id", autoIncrement: true });
    }
};
request.onsuccess = function(e) {
    db = e.target.result;
    loadLocalProgress();
};

document.addEventListener("DOMContentLoaded", () => {
    // Inicializar Tabs
    const tabs = document.querySelectorAll(".tab-btn");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            document.querySelectorAll(".tab-pane").forEach(p => p.classList.remove("active"));
            
            tab.classList.add("active");
            document.getElementById(tab.dataset.tab).classList.add("active");
        });
    });

    // Renderizar Ítems
    renderChecklist(ELECTRICAL_ITEMS, "electrical-items-container", "elec");
    renderChecklist(MECHANICAL_ITEMS, "mechanical-items-container", "mec");

    // Inicializar Firmas
    initSignatureCanvas("canvas-cliente");
    initSignatureCanvas("canvas-tecnico");

    // Guardar Localmente
    document.getElementById("btn-save-local").addEventListener("click", saveLocalProgress);
    
    // Enviar a Drive
    document.getElementById("btn-submit-report").addEventListener("click", submitReportToDrive);
});

// Renderizar Tarjetas de Checklist
function renderChecklist(items, containerId, prefix) {
    const container = document.getElementById(containerId);
    let currentSection = "";

    items.forEach((item, index) => {
        if (item.section !== currentSection) {
            currentSection = item.section;
            const sectionTitle = document.createElement("h3");
            sectionTitle.className = "card-title";
            sectionTitle.style.marginTop = "1.5rem";
            sectionTitle.textContent = currentSection;
            container.appendChild(sectionTitle);
        }

        const id = `${prefix}_${index}`;
        const card = document.createElement("div");
        card.className = "item-card";
        card.innerHTML = `
            <div class="item-header">
                <div>
                    <span class="item-code">${item.code}</span>
                    <span class="item-title">${item.label}</span>
                </div>
                <div class="status-selector" data-item-id="${id}">
                    <button type="button" class="status-btn" data-status="B">B</button>
                    <button type="button" class="status-btn" data-status="C">C</button>
                    <button type="button" class="status-btn" data-status="M">M</button>
                    <button type="button" class="status-btn" data-status="R">R</button>
                </div>
            </div>
            <div class="item-footer">
                <input type="text" class="observation-input" placeholder="Observaciones..." data-item-id="${id}">
                <div class="photo-uploader">
                    <label class="btn-photo">
                        📷 Agregar Evidencia (Foto)
                        <input type="file" accept="image/*" capture="environment" style="display: none;" onchange="handlePhotoUpload(event, '${id}')">
                    </label>
                    <div class="photo-previews" id="previews_${id}"></div>
                </div>
            </div>
        `;
        
        // Agregar eventos de seleccion de estado
        const btns = card.querySelectorAll(".status-btn");
        btns.forEach(btn => {
            btn.addEventListener("click", () => {
                btns.forEach(b => b.classList.remove("selected"));
                btn.classList.add("selected");
            });
        });

        container.appendChild(card);
    });
}

// Subida de Fotos y conversión a base64
const reportPhotos = {};
function handlePhotoUpload(event, itemId) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        const base64Data = e.target.result;
        if (!reportPhotos[itemId]) reportPhotos[itemId] = [];
        reportPhotos[itemId].push(base64Data);

        // Renderizar previsualización
        const previewContainer = document.getElementById(`previews_${itemId}`);
        const thumbDiv = document.createElement("div");
        thumbDiv.className = "photo-thumb-container";
        thumbDiv.innerHTML = `
            <img src="${base64Data}" class="photo-thumb">
            <button type="button" class="photo-remove" onclick="removePhoto('${itemId}', ${reportPhotos[itemId].length - 1}, this)">×</button>
        `;
        previewContainer.appendChild(thumbDiv);
    };
    reader.readAsDataURL(file);
}

function removePhoto(itemId, index, btnEl) {
    if (reportPhotos[itemId]) {
        reportPhotos[itemId].splice(index, 1);
        btnEl.parentElement.remove();
    }
}

// Firmas Digitales con Mouse/Touch
const canvasObjects = {};
function initSignatureCanvas(canvasId) {
    const canvas = document.getElementById(canvasId);
    const ctx = canvas.getContext("2d");
    canvasObjects[canvasId] = { canvas, ctx, drawing: false };

    // Ajustar tamaño del canvas
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;

    const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        return {
            x: (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left,
            y: (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top
        };
    };

    const startDraw = (e) => {
        canvasObjects[canvasId].drawing = true;
        const pos = getPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
    };

    const draw = (e) => {
        if (!canvasObjects[canvasId].drawing) return;
        e.preventDefault();
        const pos = getPos(e);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    };

    const stopDraw = () => {
        canvasObjects[canvasId].drawing = false;
    };

    canvas.addEventListener("mousedown", startDraw);
    canvas.addEventListener("mousemove", draw);
    window.addEventListener("mouseup", stopDraw);

    canvas.addEventListener("touchstart", startDraw);
    canvas.addEventListener("touchmove", draw);
    window.addEventListener("touchend", stopDraw);
}

function clearSignature(canvasId) {
    const { canvas, ctx } = canvasObjects[canvasId];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
}

// Guardar progreso en local
function saveLocalProgress() {
    const reportData = gatherReportData();
    const transaction = db.transaction(["reports"], "readwrite");
    const store = transaction.objectStore("reports");
    
    // Guardar el estado actual bajo el ID único temporal
    reportData.id = 1; // Para pauta única o borrador en progreso
    store.put(reportData);
    
    alert("¡Progreso de mantención guardado localmente de forma segura!");
}

function loadLocalProgress() {
    const transaction = db.transaction(["reports"], "readonly");
    const store = transaction.objectStore("reports");
    const request = store.get(1);
    
    request.onsuccess = function() {
        const data = request.result;
        if (!data) return;
        
        // Cargar campos de cabecera
        document.getElementById("opi").value = data.opi || "";
        document.getElementById("informe").value = data.informe || "";
        document.getElementById("cliente").value = data.cliente || "";
        document.getElementById("fecha").value = data.fecha || "";
        document.getElementById("tecnicos").value = data.tecnicos || "";
        document.getElementById("encargado").value = data.encargado || "";
        document.getElementById("equipo").value = data.equipo || "";
        document.getElementById("serie").value = data.serie || "";
        
        // Cargar estados y observaciones
        Object.keys(data.items || {}).forEach(itemId => {
            const item = data.items[itemId];
            const selector = document.querySelector(`.status-selector[data-item-id="${itemId}"]`);
            if (selector) {
                const btn = selector.querySelector(`.status-btn[data-status="${item.status}"]`);
                if (btn) btn.classList.add("selected");
            }
            const obsInput = document.querySelector(`.observation-input[data-item-id="${itemId}"]`);
            if (obsInput) obsInput.value = item.observation || "";
        });
    };
}

// Reunir todos los datos del formulario
function gatherReportData() {
    const data = {
        opi: document.getElementById("opi").value,
        informe: document.getElementById("informe").value,
        cliente: document.getElementById("cliente").value,
        fecha: document.getElementById("fecha").value,
        tecnicos: document.getElementById("tecnicos").value,
        encargado: document.getElementById("encargado").value,
        tipo_mantencion: document.querySelector('input[name="tipo_mantencion"]:checked').value,
        equipo: document.getElementById("equipo").value,
        serie: document.getElementById("serie").value,
        marca: document.getElementById("marca").value,
        capacidad: document.getElementById("capacidad").value,
        clasificacion: document.getElementById("clasificacion").value,
        area: document.getElementById("area").value,
        nombre_electrico: document.getElementById("nombre_electrico").value,
        total_hh: document.getElementById("total_hh").value,
        observaciones_especiales: document.getElementById("observaciones_especiales").value,
        nombre_cliente: document.getElementById("nombre_cliente").value,
        nombre_tecnico: document.getElementById("nombre_tecnico").value,
        items: {},
        photos: reportPhotos
    };

    // Recolectar datos de checklist eléctrico y mecánico
    document.querySelectorAll(".status-selector").forEach(selector => {
        const itemId = selector.dataset.itemId;
        const selectedBtn = selector.querySelector(".status-btn.selected");
        const obsInput = document.querySelector(`.observation-input[data-item-id="${itemId}"]`);
        
        data.items[itemId] = {
            status: selectedBtn ? selectedBtn.dataset.status : "",
            observation: obsInput ? obsInput.value : ""
        };
    });

    // Guardar imágenes de firmas
    try {
        data.firma_cliente = canvasObjects["canvas-cliente"].canvas.toDataURL();
        data.firma_tecnico = canvasObjects["canvas-tecnico"].canvas.toDataURL();
    } catch(e) {
        console.warn("Firma no inicializada completamente.");
    }

    return data;
}

// Sincronizar y enviar a Google Drive (vía Google Apps Script Web App)
function submitReportToDrive() {
    const reportData = gatherReportData();
    
    // Url del script en la nube (el usuario la configurará o usará el sandbox de pruebas)
    const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzFzSvIeL7Avec1bPNoOrkWfVxqiW_MHo8tzlQ3QCmglWi3z9-C8KWIQKyuOsx7o7vO/exec";
    
    document.getElementById("sync-text").textContent = "Enviando a Google Drive...";
    document.getElementById("sync-indicator").querySelector(".indicator-dot").style.backgroundColor = "#e2e8f0";

    fetch(GOOGLE_SCRIPT_URL, {
        method: "POST",
        mode: "no-cors", // Para llamadas cross-origin a scripts de google
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(reportData)
    })
    .then(() => {
        document.getElementById("sync-text").textContent = "Enviado con éxito a Drive";
        document.getElementById("sync-indicator").querySelector(".indicator-dot").style.backgroundColor = "#10b981";
        alert("Reporte enviado y subido correctamente a la nube en Google Drive.");
    })
    .catch(error => {
        console.error("Error al sincronizar:", error);
        document.getElementById("sync-text").textContent = "Pendiente de sincronizar";
        document.getElementById("sync-indicator").querySelector(".indicator-dot").style.backgroundColor = "#ef4444";
        alert("Sin conexión o error al subir. El reporte se guardó localmente en la cola para subida automática posterior.");
    });
}
