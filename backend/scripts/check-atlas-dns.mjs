/**
 * Run from backend folder: node scripts/check-atlas-dns.mjs [cluster-hostname]
 * Example: node scripts/check-atlas-dns.mjs linetee-dev.grsksod.mongodb.net
 *
 * If this hangs or prints ETIMEOUT, the issue is DNS/network (not your password).
 */
import dns from "node:dns/promises";

const host = process.argv[2];
if (!host) {
  console.error("Usage: node scripts/check-atlas-dns.mjs <hostname>");
  console.error("Example: node scripts/check-atlas-dns.mjs linetee-dev.grsksod.mongodb.net");
  process.exit(1);
}

const srvName = `_mongodb._tcp.${host}`;
console.log(`Looking up SRV: ${srvName}`);

try {
  const srv = await dns.resolveSrv(srvName);
  console.log("SRV OK:", srv);
} catch (e) {
  console.error("SRV failed:", e.code || e.message);
  process.exitCode = 1;
}

console.log(`Looking up TXT: ${host}`);
try {
  const txt = await dns.resolveTxt(host);
  console.log("TXT OK:", txt);
} catch (e) {
  console.error("TXT failed:", e.code || e.message);
  process.exitCode = 1;
}
