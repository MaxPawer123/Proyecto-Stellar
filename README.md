# 🔗 Proyecto Stellar | Alta de líneas de confianza

**Aplicación web educativa para crear cuentas de prueba y abrir líneas de confianza (trustlines) en Stellar Testnet.**

![Estado](https://img.shields.io/badge/Estado-Prototipo-orange)
![Stellar](https://img.shields.io/badge/Stellar-Testnet-7C3AED)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-F7DF1E)
![KYC](https://img.shields.io/badge/KYC-Simulado-blue)

Proyecto desarrollado en el contexto del **Curso de Capacitación Fintech Alyto — UMSA FCPN — Sesión 2**.

## Objetivo

Demostrar de manera práctica cómo se genera una cuenta Stellar, se fondea con XLM de prueba y se autoriza la recepción de un activo emitido por un tercero a través de una línea de confianza.

Una trustline es una relación entre una cuenta y un activo identificado por su código y emisor. Abrirla no compra el activo, no deposita dinero ni garantiza que el emisor sea legítimo.

## Funcionalidades

- Generación de un nuevo par de claves Stellar desde el navegador.
- Fondeo de la cuenta mediante Friendbot (la interfaz indica 10.000 XLM de prueba).
- Visualización de la clave pública, la clave secreta de prueba y el enlace de la cuenta en Stellar Expert.
- Simulación de un proceso KYC con aceptación de términos antes de habilitar la trustline.
- Configuración del código del activo, clave pública del emisor y límite.
- Construcción, firma y envío de una operación `changeTrust` mediante Horizon.
- Visualización del hash de la transacción y manejo de errores de red o validación.

## Flujo de funcionamiento

```mermaid
flowchart TD
    A[Generar par de claves] --> B[Fondear con Friendbot]
    B --> C[Aceptar términos]
    C --> D[KYC simulado]
    D --> E[Configurar activo y emisor]
    E --> F[Firmar changeTrust]
    F --> G[Enviar a Horizon Testnet]
    G --> H[Consultar hash en Stellar Expert]
```

El KYC es una simulación local. No se envían documentos, datos personales ni solicitudes SEP-12/SEP-24 a un anchor real.

## Tecnologías

| Tecnología | Uso |
| --- | --- |
| HTML5 y CSS3 | Interfaz y estilos |
| JavaScript | Estado, validaciones y flujo de transacciones |
| Stellar SDK 12.3.0 | Generación de claves y operaciones Stellar, cargado desde CDN |
| Stellar Horizon Testnet | Consulta de cuentas y envío de transacciones |
| Friendbot | Fondeo de cuentas de prueba |
| Stellar Expert | Exploración de cuentas y transacciones |

## Estructura del repositorio

```text
Proyecto-Stellar/
├── index.html   # Interfaz, estilos y carga del SDK
├── app.js       # Configuración, cuenta, KYC y trustline
└── README.md    # Documentación del proyecto
```

La aplicación es estática: no requiere instalar paquetes npm, configurar un backend ni crear una base de datos.

## Instalación y ejecución

Requisitos: navegador moderno, conexión a Internet y Git para clonar. Python 3 es opcional para servir los archivos localmente.

```bash
git clone https://github.com/MaxPawer123/Proyecto-Stellar.git
cd Proyecto-Stellar
python -m http.server 8000
```

Abre [http://localhost:8000](http://localhost:8000). En sistemas donde Python 3 se ejecuta como `python3`, utiliza `python3 -m http.server 8000`. También puedes abrir directamente `index.html` en el navegador.

### Guía de uso

1. Pulsa **Generar y fondear cuenta**. Espera la respuesta de Friendbot.
2. Acepta los términos y pulsa **Verificar identidad (KYC)**. El resultado es simulado.
3. Introduce un código de activo (por ejemplo, USDC), sustituye el marcador `GB....` por una clave pública de emisor válida y verifica que corresponde a Testnet y al activo elegido.
4. Introduce el límite deseado (por defecto 1000) y pulsa **Abrir línea de confianza**. Si lo dejas vacío se utiliza el comportamiento por defecto del SDK.
5. Consulta el resultado y verifica el hash de la transacción en [Stellar Expert Testnet](https://stellar.expert/explorer/testnet).

## Configuración

El objeto `CONFIG` de [app.js](app.js) centraliza los valores:

| Parámetro | Valor actual |
| --- | --- |
| Red | TESTNET |
| Horizon | `https://horizon-testnet.stellar.org` |
| Friendbot | `https://friendbot.stellar.org` |
| Código de activo | USDC |
| Emisor | Marcador `GB....` (debe reemplazarse) |
| Límite inicial | 1000 |
| KYC | Simulado, obligatorio antes de abrir trustline |
| Exposición de clave secreta | Habilitada para la práctica |

## Seguridad y limitaciones

> **Solo para uso educativo en Testnet. No utilizar fondos reales ni claves de Mainnet.**

- Las claves se generan en el navegador, se conservan en memoria y actualmente se muestra la clave secreta de prueba en pantalla. No compartas esa clave ni la reutilices en otros entornos.
- El estado de la cuenta y el KYC no se persiste al recargar la página. El KYC tampoco está ligado de forma segura a cada nueva cuenta.
- La aprobación simulada no verifica identidad, no cumple por sí misma requisitos regulatorios y no equivale a la autorización de un anchor.
- La apertura de trustline está sujeta a las reservas y reglas de Stellar, a la configuración del emisor y a la disponibilidad de Testnet.
- No existe integración de depósitos, retiros, pagos bancarios o custodia de fondos reales.

### Solución de problemas

| Problema | Qué revisar |
| --- | --- |
| Friendbot no responde | Conexión, disponibilidad del servicio y respuesta de red. |
| KYC no habilita el siguiente paso | Crear primero la cuenta y aceptar los términos. |
| Error al abrir la trustline | Código y emisor, límite, saldo de reserva y códigos de error de Horizon. |
| SDK no disponible | Conexión al CDN y carga de scripts en el navegador. |

## Próximos pasos propuestos

- Ocultar por defecto las claves secretas y utilizar una billetera externa para la firma.
- Restablecer el KYC cuando se genere una cuenta distinta.
- Mejorar la validación de entradas y el manejo seguro de mensajes de error.
- Agregar pruebas automatizadas para el flujo de cuenta y trustline.
- Explorar SEP-12 y SEP-24 con un anchor autorizado en un entorno de integración apropiado.

## Recursos

- [Documentación para desarrolladores de Stellar](https://developers.stellar.org/)
- [Stellar Expert Testnet](https://stellar.expert/explorer/testnet)
- [SEP-12: KYC API](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0012.md)
- [SEP-24: Hosted Deposit and Withdrawal](https://github.com/stellar/stellar-protocol/blob/master/ecosystem/sep-0024.md)
- [Reportar problemas o sugerencias](https://github.com/MaxPawer123/Proyecto-Stellar/issues)

## Repositorio y licencia

Proyecto disponible en [MaxPawer123/Proyecto-Stellar](https://github.com/MaxPawer123/Proyecto-Stellar). No se ha incluido un archivo LICENSE en la raíz; consulta con los titulares antes de reutilizar o distribuir el código.

---

**Proyecto Stellar — Aprendizaje práctico de blockchain y tecnología financiera.**
