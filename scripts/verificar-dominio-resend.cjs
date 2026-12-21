// Extrae los registros DNS pendientes de verificación para dominios de Resend
// usando la RESEND_API_KEY de .env.local. No imprime la clave.
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, "..", ".env.local");
const env = {};
for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)=(.*)$/);
  if (m) env[m[1]] = m[2].trim();
}

async function main() {
  const key = env.RESEND_API_KEY;
  if (!key) throw new Error("Falta RESEND_API_KEY en .env.local");
  const list = await (await fetch("https://api.resend.com/domains?search=indexxel.com", {
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
  })).json();
  for (const d of list.data || []) {
    console.log(`Dominio: ${d.name} (status: ${d.status})`);
    const detail = await (await fetch(`https://api.resend.com/domains/${d.id}`, {
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    })).json();
    for (const r of detail.records || []) {
      if (r.status === "failed") {
        console.log(`  ${r.type}  ${r.name}  ->  ${r.value}`);
      }
    }
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
