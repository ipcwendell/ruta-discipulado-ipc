import "server-only";
import { FormationError } from "@/lib/formationServer";
import type { Draft } from "@/lib/formation";

const account = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
const token = process.env.CLOUDFLARE_STREAM_TOKEN?.trim();
const host = process.env.CLOUDFLARE_STREAM_HOST?.trim().toLowerCase();
const validHost = /^customer-[a-z0-9-]+\.cloudflarestream\.com$/;

async function stream(path: string, init: RequestInit = {}) {
  if (!account || !token) throw new FormationError(503, "Falta conectar la cuenta de Cloudflare Stream.");
  if (host && !validHost.test(host)) throw new FormationError(503, "Revisa el dominio de reproducción de Cloudflare Stream.");
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/stream${path}`, {
    ...init, cache: "no-store", signal: AbortSignal.timeout(12000),
    headers: { ...init.headers, Authorization: `Bearer ${token}` },
  });
  if ([401, 403].includes(response.status)) throw new FormationError(502, "Cloudflare rechazó el acceso. Revisa el plan y los permisos de Stream.");
  if (!response.ok) throw new FormationError(502, "Cloudflare no pudo procesar la solicitud. Revisa la cuenta y el espacio disponible.");
  return response;
}

export async function checkStreamConnection() {
  try {
    const { result, success } = await (await stream("?limit=1", { signal: AbortSignal.timeout(5000) })).json();
    if (!success || !Array.isArray(result)) throw new Error();
    return { connected: true };
  } catch (error) {
    return { connected: false, connectionError: error instanceof FormationError ? error.message
      : "No pudimos verificar la conexión con Cloudflare Stream." };
  }
}

export async function startUpload(size: number, name: string) {
  const encode = (value: string) => Buffer.from(value).toString("base64");
  const expiry = new Date(Date.now() + 6 * 3600_000).toISOString();
  const response = await stream("?direct_user=true", {
    method: "POST",
    headers: {
      "Tus-Resumable": "1.0.0", "Upload-Length": String(size),
      "Upload-Metadata": `name ${encode(name)},maxDurationSeconds ${encode("3600")},requiresignedurls,expiry ${encode(expiry)}`,
    },
  });
  const uploadUrl = response.headers.get("location");
  const uid = response.headers.get("stream-media-id");
  if (!uploadUrl?.startsWith("https://") || !uid || !/^[a-f0-9]{32}$/.test(uid)) {
    throw new FormationError(502, "No se pudo preparar la subida.");
  }
  return { uploadUrl, uid };
}

export async function playbackUrl(uid: string) {
  let domain = host;
  if (!domain) {
    // New accounts can start without a Stream subdomain in the environment.
    const { result } = await (await stream(`/${uid}`)).json();
    const manifest = URL.parse(result?.playback?.hls ?? "");
    if (!manifest || manifest.protocol !== "https:" || !validHost.test(manifest.hostname)) {
      throw new FormationError(502, "Cloudflare no devolvió un dominio de reproducción válido.");
    }
    domain = manifest.hostname;
  }
  const { result } = await (await stream(`/${uid}/token`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 7200 }),
  })).json();
  if (!result?.token) throw new FormationError(502, "El video no está disponible.");
  return `https://${domain}/${result.token}/manifest/video.m3u8`;
}

export async function inspectDraft(uid: string): Promise<Draft> {
  const { result } = await (await stream(`/${uid}`)).json();
  if (!result || result.status?.state === "error") return { state: "failed", duration: 0 };
  if (!result.readyToStream || !result.duration) return { state: "processing", duration: 0 };
  if (!result.requireSignedURLs) throw new FormationError(409, "El video debe estar protegido antes de publicarse.");
  return { state: "ready", duration: Math.floor(result.duration) };
}
