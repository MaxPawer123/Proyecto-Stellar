// ============================================
// CONFIGURACIÓN CENTRALIZADA
// ============================================
const CONFIG = {
    red: {
        nombre: "testnet",
        horizon: "https://horizon-testnet.stellar.org",
        friendbot: "https://friendbot.stellar.org",
        networkPassphrase: null,
        explorer: "https://stellar.expert/explorer/testnet"
    },
    activo: {
        // El código sí viene por defecto (USDC),
        // pero el EMISOR ya NO: cada usuario debe poner el suyo.
        codigo: "USDC",
        emisor: "GB....",          // ← vacío a propósito
        limitePorDefecto: "1000"
    },
    seguridad: {
        exponerLlaveSecreta: true,
        permitirMainnet: false
    },
    kyc: {
        // En Testnet simulamos el KYC con un pequeño delay
        simulacionDelayMs: 1500,
        requeridoAntesDeTrustline: true
    }
};

// ============================================
// INICIALIZACIÓN DEL SDK
// ============================================
const { Keypair, Networks, TransactionBuilder, Operation, Asset, Horizon } = StellarSdk;

CONFIG.red.networkPassphrase = Networks.TESTNET;

const server = new Horizon.Server(CONFIG.red.horizon);
const NETWORK = CONFIG.red.networkPassphrase;

// Estado en memoria
let cuentaActual = null;
let kycAprobado = false;

// ============================================
// PRECARGA DE CAMPOS Y ESTADO INICIAL
// ============================================
window.addEventListener("DOMContentLoaded", () => {
    document.getElementById("inputAsset").value = CONFIG.activo.codigo;
    document.getElementById("inputIssuer").value = CONFIG.activo.emisor; // vacío
    document.getElementById("inputLimit").value = CONFIG.activo.limitePorDefecto;

    const aviso = document.getElementById("avisoRed");
    aviso.innerHTML =
        `🌐 Red activa: <strong>${CONFIG.red.nombre.toUpperCase()}</strong> ` 
    // Bloquear el Paso 2 hasta que el KYC esté aprobado
    if (CONFIG.kyc.requeridoAntesDeTrustline) {
        bloquearPaso2(true);
    }
});

// ============================================
// BLOQUEO / DESBLOQUEO DEL PASO 2
// ============================================
function bloquearPaso2(bloqueado) {
    const card = document.getElementById("cardTrustline");
    const info = document.getElementById("infoBloqueo");
    const btn = document.getElementById("btnAbrirTrustline");

    if (bloqueado) {
        card.classList.add("locked");
        btn.disabled = true;
        info.textContent = "🔒 Debes completar el KYC antes de abrir la trustline.";
    } else {
        card.classList.remove("locked");
        btn.disabled = false;
        info.textContent = "✅ KYC aprobado. Puedes abrir la línea de confianza.";
    }
}

// ============================================
// PASO 1: Crear y fondear una cuenta de prueba
// ============================================
document.getElementById("btnCrearCuenta").addEventListener("click", async () => {
  const btn = document.getElementById("btnCrearCuenta");
  const resultDiv = document.getElementById("resultCuenta");
  
  btn.disabled = true;
  resultDiv.className = "result loading";
  resultDiv.classList.remove("hidden");
  resultDiv.textContent = "⏳ Generando par de claves...";

  try {
    const keypair = Keypair.random();
    const publicKey = keypair.publicKey();
    const secretKey = keypair.secret();

    resultDiv.textContent = "⏳ Fondeando con Friendbot (10,000 XLM)...";
    const response = await fetch(`${CONFIG.red.friendbot}?addr=${publicKey}`);
    
    if (!response.ok) throw new Error("Friendbot falló al fondear la cuenta");

    cuentaActual = { publicKey, secretKey };

    // Bloqueo condicional de la llave secreta
    const bloqueSecreto = CONFIG.seguridad.exponerLlaveSecreta
        ? `<strong>Clave secreta (¡guardar!):</strong><br>${secretKey}<br><br>`
        : `<strong>Clave secreta:</strong> 🔒 <em>oculta por seguridad (modo producción)</em><br><br>`;

    resultDiv.className = "result";
    resultDiv.innerHTML = `
      <strong>✅ Cuenta creada y fondeada</strong><span class="badge">TESTNET</span><br><br>
      <strong>Clave pública:</strong><br>${publicKey}<br><br>
      ${bloqueSecreto}
      <a href="${CONFIG.red.explorer}/account/${publicKey}" target="_blank" style="color:#38bdf8;">
        Ver en explorador →
      </a>
    `;
  } catch (err) {
    // CASO DE FALLO #2: Friendbot no responde
    resultDiv.className = "result error";
    let detalle = err.message;

    if (err.name === "TypeError" || err.message.includes("Failed to fetch")) {
        detalle = "No se pudo contactar a Friendbot. Verifica tu conexión a internet.";
    } else if (err.message.includes("Friendbot")) {
        detalle = "El servicio Friendbot rechazó la solicitud. Puede estar caído temporalmente.";
    }

    resultDiv.textContent = "❌ Error: " + detalle;
  } finally {
    btn.disabled = false;
  }
});

// ============================================
// PASO 1.5: Verificación KYC (SIMULADA)
// ============================================
document.getElementById("btnKYC").addEventListener("click", async () => {
  const btn = document.getElementById("btnKYC");
  const chk = document.getElementById("chkTerminos");
  const resultDiv = document.getElementById("resultKYC");

  // Validación: debe aceptar términos
  if (!chk.checked) {
    resultDiv.className = "result error";
    resultDiv.classList.remove("hidden");
    resultDiv.textContent = "❌ Debes aceptar los términos antes de verificar tu identidad.";
    return;
  }

  // Validación: debe existir cuenta del Paso 1
  if (!cuentaActual) {
    resultDiv.className = "result error";
    resultDiv.classList.remove("hidden");
    resultDiv.textContent = "❌ Primero debes crear una cuenta en el Paso 1.";
    return;
  }

  btn.disabled = true;
  resultDiv.className = "result kyc";
  resultDiv.classList.remove("hidden");
  resultDiv.textContent = "⏳ Enviando datos al Anchor (SEP-12)... verificando identidad...";

  try {
    // Simulamos la llamada al Anchor con un delay
    await new Promise(resolve => setTimeout(resolve, CONFIG.kyc.simulacionDelayMs));

    kycAprobado = true;

    resultDiv.className = "result";
    resultDiv.innerHTML = `
      <strong>✅ KYC aprobado (SIMULADO)</strong><span class="badge kyc">TESTNET</span><br><br>
      <strong>Estándar usado:</strong> SEP-12 (KYC API)<br>
      <strong>Anchor:</strong> verificación simulada<br>
      <strong>Estado:</strong> <span style="color:#22c55e;">APROBADO</span><br><br>
      <em>En producción, el Anchor verificaría cédula, selfie y listas OFAC/PEP.</em>
    `;

    // Desbloquear Paso 2
    bloquearPaso2(false);
  } catch (err) {
    kycAprobado = false;
    resultDiv.className = "result error";
    resultDiv.textContent = "❌ Error en la verificación KYC: " + err.message;
    bloquearPaso2(true);
  } finally {
    btn.disabled = false;
  }
});

// ============================================
// PASO 2: Abrir línea de confianza
// ============================================
document.getElementById("btnAbrirTrustline").addEventListener("click", async () => {
  const btn = document.getElementById("btnAbrirTrustline");
  const resultDiv = document.getElementById("resultTrustline");

  // CASO DE FALLO #1: Intento de Paso 2 sin Paso 1
  if (!cuentaActual) {
    resultDiv.className = "result error";
    resultDiv.classList.remove("hidden");
    resultDiv.textContent = "❌ Primero debes crear una cuenta en el Paso 1.";
    return;
  }

  // CASO DE FALLO #4 (nuevo): Trustline sin KYC aprobado
  if (CONFIG.kyc.requeridoAntesDeTrustline && !kycAprobado) {
    resultDiv.className = "result error";
    resultDiv.classList.remove("hidden");
    resultDiv.textContent = "❌ Debes completar el KYC (Paso 1.5) antes de abrir la trustline.";
    return;
  }

  const assetCode = document.getElementById("inputAsset").value.trim();
  const assetIssuer = document.getElementById("inputIssuer").value.trim();
  const limit = document.getElementById("inputLimit").value.trim();

  if (!assetCode || !assetIssuer) {
    resultDiv.className = "result error";
    resultDiv.classList.remove("hidden");
    resultDiv.textContent = "❌ Debes indicar código del activo y emisor.";
    return;
  }

  btn.disabled = true;
  resultDiv.className = "result loading";
  resultDiv.classList.remove("hidden");
  resultDiv.textContent = "⏳ Construyendo transacción changeTrust...";

  try {
    const keypair = Keypair.fromSecret(cuentaActual.secretKey);
    const account = await server.loadAccount(cuentaActual.publicKey);

    const tx = new TransactionBuilder(account, {
      fee: "100",
      networkPassphrase: NETWORK,
    })
      .addOperation(Operation.changeTrust({
        asset: new Asset(assetCode, assetIssuer),
        limit: limit || undefined,
      }))
      .setTimeout(30)
      .build();

    tx.sign(keypair);

    resultDiv.textContent = "⏳ Enviando a la red Testnet...";
    const result = await server.submitTransaction(tx);

    resultDiv.className = "result";
    resultDiv.innerHTML = `
      <strong>✅ Línea de confianza abierta</strong><span class="badge">TESTNET</span><br><br>
      <strong>Activo:</strong> ${assetCode}<br>
      <strong>Emisor:</strong> ${assetIssuer}<br>
      <strong>Límite:</strong> ${limit || "ilimitado"}<br><br>
      <strong>Hash de transacción:</strong><br>${result.hash}<br><br>
      <a href="${CONFIG.red.explorer}/tx/${result.hash}" target="_blank" style="color:#38bdf8;">
        Ver transacción en explorador →
      </a>
    `;
  } catch (err) {
    // CASO DE FALLO #3: Transacción rechazada por Horizon
    resultDiv.className = "result error";
    let detalle = err.message;

    if (err.response && err.response.data) {
      const data = err.response.data;
      if (data.extras && data.extras.result_codes) {
        detalle = `Código de error de Horizon: ${JSON.stringify(data.extras.result_codes)}`;
      } else {
        detalle = JSON.stringify(data, null, 2);
      }
    }

    resultDiv.innerHTML = `<strong>❌ Error al abrir la línea de confianza</strong><br><br>${detalle}`;
  } finally {
    btn.disabled = false;
  }
});