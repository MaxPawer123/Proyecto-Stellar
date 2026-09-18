# Alta de Línea de Confianza — Stellar Testnet

Instrumento que crea una cuenta de prueba en Stellar Testnet y abre una
línea de confianza con el activo de un anchor.

## ¿Qué consulta?
- Genera un par de claves nuevo y lo fondea con Friendbot (10,000 XLM).
- Construye, firma y envía una transacción `changeTrust` a la red Testnet.

## ¿Cómo se ve?
Pantalla con dos pasos: (1) crear cuenta, (2) abrir trustline. Cada paso
muestra el resultado con el hash de la transacción y un link al explorador.

## Cómo correrlo
Abrir `index.html` en el navegador, o servirlo con:
    python3 -m http.server 8000

## Tecnologías
- HTML/CSS/JS puro
- @stellar/stellar-sdk (vía CDN)
- Stellar Testnet + Friendbot

## Proyecto
Curso Capacitación Fintech Alyto — UMSA FCPN — Sesión 2
