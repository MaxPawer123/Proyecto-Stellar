const { Keypair, Networks, TransactionBuilder, Operation, Asset, Horizon } = StellarSdk;

const server = new Horizon.Server("https://horizon-testnet.stellar.org");
const NETWORK = Networks.TESTNET;

// Guardamos la última cuenta generada aquí (en memoria)
let cuentaActual = null;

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
    // 1. Generar par de claves
    const keypair = Keypair.random();
    const publicKey = keypair.publicKey();
    const secretKey = keypair.secret();

    // 2. Fondear con Friendbot
    resultDiv.textContent = "⏳ Fondeando con Friendbot (10,000 XLM)...";
    const response = await fetch(`https://friendbot.stellar.org?addr=${publicKey}`);
    
    if (!response.ok) throw new Error("Friendbot falló al fondear la cuenta");

    // 3. Guardar en memoria para el paso 2
    cuentaActual = { publicKey, secretKey };

    // 4. Mostrar resultado
    resultDiv.className = "result";
    resultDiv.innerHTML = `
      <strong>✅ Cuenta creada y fondeada</strong><span class="badge">TESTNET</span><br><br>
      <strong>Clave pública:</strong><br>${publicKey}<br><br>
      <strong>Clave secreta (¡guardar!):</strong><br>${secretKey}<br><br>
      <a href="https://stellar.expert/explorer/testnet/account/${publicKey}" target="_blank" style="color:#38bdf8;">
        Ver en explorador →
      </a>
    `;
  } catch (err) {
    resultDiv.className = "result error";
    resultDiv.textContent = "❌ Error: " + err.message;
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

  if (!cuentaActual) {
    resultDiv.className = "result error";
    resultDiv.classList.remove("hidden");
    resultDiv.textContent = "❌ Primero debes crear una cuenta en el Paso 1.";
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

    // 1. Cargar cuenta actual de la red
    const account = await server.loadAccount(cuentaActual.publicKey);

    // 2. Construir transacción con la operación changeTrust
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

    // 3. Firmar
    tx.sign(keypair);

    // 4. Enviar a la red
    resultDiv.textContent = "⏳ Enviando a la red Testnet...";
    const result = await server.submitTransaction(tx);

    // 5. Mostrar confirmación
    resultDiv.className = "result";
    resultDiv.innerHTML = `
      <strong>✅ Línea de confianza abierta</strong><span class="badge">TESTNET</span><br><br>
      <strong>Activo:</strong> ${assetCode}<br>
      <strong>Emisor:</strong> ${assetIssuer}<br>
      <strong>Límite:</strong> ${limit || "ilimitado"}<br><br>
      <strong>Hash de transacción:</strong><br>${result.hash}<br><br>
      <a href="https://stellar.expert/explorer/testnet/tx/${result.hash}" target="_blank" style="color:#38bdf8;">
        Ver transacción en explorador →
      </a>
    `;
  } catch (err) {
    resultDiv.className = "result error";
    let detalle = err.message;
    if (err.response && err.response.data) {
      detalle = JSON.stringify(err.response.data, null, 2);
    }
    resultDiv.innerHTML = `<strong>❌ Error al abrir la línea de confianza</strong><br><br>${detalle}`;
  } finally {
    btn.disabled = false;
  }
});