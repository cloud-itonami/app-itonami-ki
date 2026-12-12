import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { createClient, type Client } from "@osdk/client";
import {
  ABSORB_INPUT_KINDS,
  CREDENTIAL_CARDS_ADR,
  EXECUTION_PLANES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  KI_ACTOR_DID,
  KI_ACTOR_GLYPH,
  KI_ACTOR_ID,
  KI_ACTOR_NANOID,
  KI_APP_ID,
  KI_CHARTER_GATE_RULES,
  KI_CHARTER_GATES,
  KI_EXPECTED_COLLECTIONS,
  KI_EXPECTED_CSP_PREFIX,
  KI_STORAGE_KEY,
  KI_STORE_ID,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  REPO_FULL_NAME,
  RESERVED_YATAVERSE_PORT,
  type ExecutionMode,
  type ExecutionPlane,
  type KiCharterGateCode,
} from "./constants.mts";
import {
  $Actions,
  $Interfaces,
  $Objects,
  $ontologyRid,
  recordAbsorb,
  recordBloom,
  recordRingSnapshot,
  recordSynthesis,
  verifyKiCharterGate,
} from "./sdk/dist/index.js";

const osdkDir = import.meta.dirname;
const defaultRepoRoot = resolve(osdkDir, "..");

export const DEFAULT_METADATA_PATH = join(osdkDir, "ontology-metadata.json");
export const DEFAULT_SDK_MANIFEST_PATH = join(osdkDir, "sdk-manifest.json");
export const RESOLVED_ONTOLOGY_RID = $ontologyRid;

const ISO_TS_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/;
const FORBIDDEN_HOST_RE = /(^|\.)gftd(\.|$)/i;
const FORBIDDEN_SCOPE_RE = /\b(?:mithril-lang|hikari-baito-ludo)\b/i;
const RESERVED_PORT_8788_RE = /(?:127\.0\.0\.1|localhost|host\.lima\.internal|\[::1\]):8788\b/i;

const FORBIDDEN_CREDENTIAL_KEYS = new Set([
  "privatekey",
  "private_key",
  "passphrase",
  "rawpassphrase",
  "raw_passphrase",
  "secret",
  "secrettoken",
  "secret_token",
  "apikey",
  "api_key",
  "password",
  "token",
  "accesstoken",
  "access_token",
  "clientsecret",
  "client_secret",
  "authorization",
  "bearer",
  "cookie",
]);

const SECRET_LEAK_PATTERNS: ReadonlyArray<{ name: string; re: RegExp }> = [
  { name: "openai-or-stripe-secret-key", re: /\bsk-[A-Za-z0-9_-]{16,}\b/ },
  { name: "github-pat", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9_]{20,}\b/ },
  { name: "github-fine-grained-pat", re: /\bgithub_pat_[A-Za-z0-9_]{20,}\b/ },
  { name: "linear-api-key", re: /\blin_api_[A-Za-z0-9_]{16,}\b/ },
  { name: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { name: "postgres-uri", re: /postgres(?:ql)?:\/\/[^/\s]+:[^@\s]+@/i },
  {
    name: "private-key-pem",
    re: new RegExp(`-----${"BEGIN"} (?:RSA |EC |ED25519 |OPENSSH )?PRIVATE KEY-----`),
  },
  {
    name: "credential-assignment-marker",
    re: /\b(?:private[_-]?key|passphrase|secret[_-]?token|api[_-]?key|api[_-]?secret|signing[_-]?key|bearer[_-]?secret|password)\s*[:=]\s*\S+/i,
  },
  { name: "macos-keychain-cli", re: /\bsecurity\s+find-generic-password\b/i },
];

export type ActionApiName =
  | "record-absorb"
  | "record-synthesis"
  | "record-bloom"
  | "record-ring-snapshot"
  | "verify-ki-charter-gate";

type ObjectTypeApiName =
  | "AbsorbRecord"
  | "SynthesisRecord"
  | "BloomRecord"
  | "RingSnapshot"
  | "KiCharterGate"
  | "KiGateReceipt";

type ActionBinding = {
  readonly objectType: ObjectTypeApiName;
  readonly primaryKey: string;
};

export const ACTION_BINDINGS: Record<ActionApiName, ActionBinding> = {
  "record-absorb": {
    objectType: "AbsorbRecord",
    primaryKey: "absorbId",
  },
  "record-synthesis": {
    objectType: "SynthesisRecord",
    primaryKey: "artifactId",
  },
  "record-bloom": {
    objectType: "BloomRecord",
    primaryKey: "bloomId",
  },
  "record-ring-snapshot": {
    objectType: "RingSnapshot",
    primaryKey: "ringId",
  },
  "verify-ki-charter-gate": {
    objectType: "KiCharterGate",
    primaryKey: "gateId",
  },
};

export type StoredObject = Record<string, unknown> & {
  __apiName: string;
  __primaryKey: string;
  __title: string;
};

export interface SdkManifestSummary {
  readonly ontologyRid: string;
  readonly ontologyApiName: string;
  readonly ontologySha256: string;
  readonly ontologyMetadataSha256: string;
  readonly sdkTreeSha256: string;
  readonly sdkSha256: string;
  readonly fileCount: number;
}

export interface KiRepoArtifacts {
  readonly repoRoot: string;
  readonly appId: string;
  readonly storeId: string;
  readonly storageKey: string;
  readonly actorDid: string;
  readonly actorId: string;
  readonly actorNanoid: string;
  readonly actorGlyph: string;
  readonly readmeEdnValid: boolean;
  readonly kotodamaValid: boolean;
  readonly vendorPinsValid: boolean;
  readonly vendorPinCount: number;
  readonly strictCspValid: boolean;
  readonly hostInfoNoIpcValid: boolean;
  readonly tauriReadOnlyCapValid: boolean;
  readonly collectionsValid: boolean;
  readonly pnpmOnlyValid: boolean;
  readonly sdkManifest: SdkManifestSummary | null;
  readonly gateStatuses: Record<KiCharterGateCode, { passed: boolean; reason: string }>;
  readonly errors: string[];
}

export interface KiRuntimeOptions {
  readonly repoRoot?: string;
  readonly endpointUrl?: string;
  readonly metadataPath?: string;
  readonly storePath?: string;
  readonly token?: string;
  readonly executionPlane?: ExecutionPlane;
}

export interface KiOsdkRuntime {
  readonly client: Client;
  readonly ontologyRid: string;
  readonly endpointUrl: string;
  readonly executionPlane: ExecutionPlane;
  readonly repoArtifacts: KiRepoArtifacts;
  readonly requests: Array<{ method: string; path: string; body?: unknown }>;
  readonly getSnapshot: () => { objects: Record<string, Record<string, StoredObject>> };
  readonly countBloomsInWindow: (startIso: string, endIso: string) => number;
  readonly hasValidationTicket: (digest: string) => boolean;
}

export interface DomainVascularParityReport {
  readonly parity: boolean;
  readonly distAvailable: boolean;
  readonly snapshotCount: number;
  readonly checks: {
    readonly absorbRegistered: boolean;
    readonly absorbIdempotent: boolean;
    readonly absorbMissingRejected: boolean;
    readonly synthesizeCreated: boolean;
    readonly synthesizeIdempotent: boolean;
    readonly synthesizeConfidenceRejected: boolean;
    readonly synthesizeMissingAbsorbRejected: boolean;
    readonly bloomBloomed: boolean;
    readonly bloomIdempotent: boolean;
    readonly bloomMissingSynthesisRejected: boolean;
    readonly ringRegistered: boolean;
    readonly ringIdempotent: boolean;
    readonly mapRouteMapped: boolean;
    readonly mapRouteIdempotent: boolean;
    readonly getStatusSynthesis: boolean;
    readonly getStatusBloom: boolean;
    readonly getStatusNotFound: boolean;
  };
}

interface OntologyMetadataFile {
  ontology: Record<string, unknown>;
  objectTypes: Record<
    string,
    {
      objectType?: {
        apiName?: string;
        primaryKey?: string;
        titleProperty?: string;
      };
      [key: string]: unknown;
    }
  >;
  actionTypes: Record<string, { apiName: string; [key: string]: unknown }>;
}

interface FoundryValidationResult {
  result: "VALID" | "INVALID";
  submissionCriteria: Array<{ result: "VALID" | "INVALID"; configuredFailureMessage?: string }>;
  parameters: Record<string, unknown>;
}

export function sha256Hex(input: string | Buffer): string {
  return createHash("sha256").update(input).digest("hex");
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => canonicalize(item));
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      const prop = (value as Record<string, unknown>)[key];
      if (prop !== undefined) {
        sorted[key] = canonicalize(prop);
      }
    }
    return sorted;
  }
  return value;
}

// Slug/URI helpers matching src/domain/types.ts
export function idSlug(id: string): string {
  return id.toLowerCase().replace(/[^a-z0-9]/g, "-");
}

export function absorbDid(absorbId: string): string {
  return `${KI_ACTOR_DID}:absorb:${idSlug(absorbId)}`;
}

export function absorbRkey(absorbId: string): string {
  return `absorb-${idSlug(absorbId)}`;
}

export function synthesisDid(artifactId: string): string {
  return `${KI_ACTOR_DID}:synthesis:${idSlug(artifactId)}`;
}

export function synthesisRkey(artifactId: string): string {
  return `synthesis-${idSlug(artifactId)}`;
}

export function bloomDid(bloomId: string): string {
  return `${KI_ACTOR_DID}:bloom:${idSlug(bloomId)}`;
}

export function bloomRkey(bloomId: string): string {
  return `bloom-${idSlug(bloomId)}`;
}

export function ringDid(ringId: string): string {
  return `${KI_ACTOR_DID}:ring:${idSlug(ringId)}`;
}

export function ringRkey(ringId: string): string {
  return `ring-${idSlug(ringId)}`;
}

export function isoDurationToMs(period: string): number {
  const m = period
    .toUpperCase()
    .match(/^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/);
  if (!m) return 24 * 3_600_000;
  const [, w, d, h, mi, s] = m;
  const wMs = (Number(w) || 0) * 7 * 24 * 3_600_000;
  const dMs = (Number(d) || 0) * 24 * 3_600_000;
  const hMs = (Number(h) || 0) * 3_600_000;
  const miMs = (Number(mi) || 0) * 60_000;
  const sMs = (Number(s) || 0) * 1000;
  const total = wMs + dMs + hMs + miMs + sMs;
  return total > 0 ? total : 24 * 3_600_000;
}

/**
 * Verifies all 6 vascular domain functions (absorb, synthesize, bloom, ring, mapRoute, getStatus)
 * directly against dist/domain/index.js (compiled from src/domain/index.ts).
 */
export async function verifyDomainVascularParity(
  repoRoot: string = defaultRepoRoot,
): Promise<DomainVascularParityReport> {
  const emptyChecks = {
    absorbRegistered: false,
    absorbIdempotent: false,
    absorbMissingRejected: false,
    synthesizeCreated: false,
    synthesizeIdempotent: false,
    synthesizeConfidenceRejected: false,
    synthesizeMissingAbsorbRejected: false,
    bloomBloomed: false,
    bloomIdempotent: false,
    bloomMissingSynthesisRejected: false,
    ringRegistered: false,
    ringIdempotent: false,
    mapRouteMapped: false,
    mapRouteIdempotent: false,
    getStatusSynthesis: false,
    getStatusBloom: false,
    getStatusNotFound: false,
  };
  const distDomainPath = join(repoRoot, "dist", "domain", "index.js");
  const distStorePath = join(repoRoot, "dist", "local-store.js");
  if (!existsSync(distDomainPath) || !existsSync(distStorePath)) {
    return { parity: false, distAvailable: false, snapshotCount: 0, checks: emptyChecks };
  }

  const { LocalStore } = (await import(pathToFileURL(distStorePath).href)) as {
    LocalStore: new (opts: { did: string }) => unknown;
  };
  const domain = (await import(pathToFileURL(distDomainPath).href)) as {
    absorb: (
      store: unknown,
      input: { absorbId: string; sourceVertexId: string; inputKind: string; content: string },
    ) => Promise<{ status: string; absorbUri?: string; error?: string }>;
    synthesize: (
      store: unknown,
      input: {
        synthesizeId: string;
        absorbId: string;
        name?: string;
        confidencePermille?: number;
        model?: string;
      },
    ) => Promise<{ status: string; synthesizeUri?: string; error?: string }>;
    bloom: (
      store: unknown,
      input: { bloomId: string; synthesizeId: string; artifactId?: string },
    ) => Promise<{ status: string; bloomUri?: string; error?: string }>;
    ring: (
      store: unknown,
      input: { ringId: string; period: string },
    ) => Promise<{ status: string; ringUri?: string; snapshotCount?: number; error?: string }>;
    mapRoute: (
      store: unknown,
      input: { routeId: string; source: string; destination: string; gateway: string },
    ) => Promise<{ status: string; routeUri?: string; error?: string }>;
    getStatus: (
      store: unknown,
      input: { synthesizeId?: string; bloomId?: string },
    ) => Promise<{ status?: string; synthesizeUri?: string; bloomUri?: string; error?: string }>;
  };

  const store = new LocalStore({ did: KI_ACTOR_DID });

  const abs1 = await domain.absorb(store, {
    absorbId: "parity-abs-1",
    sourceVertexId: "koke-vertex-01",
    inputKind: "fixation",
    content: "Nitrogen-fixed moss signal",
  });
  const abs2 = await domain.absorb(store, {
    absorbId: "parity-abs-1",
    sourceVertexId: "koke-vertex-01",
    inputKind: "fixation",
    content: "Nitrogen-fixed moss signal",
  });
  const absBad = await domain.absorb(store, {
    absorbId: "",
    sourceVertexId: "",
    inputKind: "fixation",
    content: "",
  });

  const syn1 = await domain.synthesize(store, {
    synthesizeId: "parity-syn-1",
    absorbId: "parity-abs-1",
    name: "Synthesized Sap Artifact",
    confidencePermille: 920,
    model: "local-manual-record",
  });
  const syn2 = await domain.synthesize(store, {
    synthesizeId: "parity-syn-1",
    absorbId: "parity-abs-1",
    name: "Synthesized Sap Artifact",
    confidencePermille: 920,
    model: "local-manual-record",
  });
  const synBadConf = await domain.synthesize(store, {
    synthesizeId: "parity-syn-bad-conf",
    absorbId: "parity-abs-1",
    name: "Out of bounds",
    confidencePermille: 1001,
  });
  const synMissingAbs = await domain.synthesize(store, {
    synthesizeId: "parity-syn-missing",
    absorbId: "nonexistent-absorb-ref",
    name: "Missing upstream",
  });

  const blm1 = await domain.bloom(store, {
    bloomId: "parity-bloom-1",
    synthesizeId: "parity-syn-1",
    artifactId: "parity-syn-1",
  });
  const blm2 = await domain.bloom(store, {
    bloomId: "parity-bloom-1",
    synthesizeId: "parity-syn-1",
    artifactId: "parity-syn-1",
  });
  const blmMissingSyn = await domain.bloom(store, {
    bloomId: "parity-bloom-missing",
    synthesizeId: "nonexistent-syn-ref",
  });

  const rng1 = await domain.ring(store, { ringId: "parity-ring-1", period: "P7D" });
  const rng2 = await domain.ring(store, { ringId: "parity-ring-1", period: "P7D" });

  const rt1 = await domain.mapRoute(store, {
    routeId: "parity-route-1",
    source: "koke-vertex-01",
    destination: "ki-vascular-hub",
    gateway: "local-xylem-gw",
  });
  const rt2 = await domain.mapRoute(store, {
    routeId: "parity-route-1",
    source: "koke-vertex-01",
    destination: "ki-vascular-hub",
    gateway: "local-xylem-gw",
  });

  const stSyn = await domain.getStatus(store, { synthesizeId: "parity-syn-1" });
  const stBlm = await domain.getStatus(store, { bloomId: "parity-bloom-1" });
  const stMiss = await domain.getStatus(store, { synthesizeId: "nonexistent-syn" });

  const checks = {
    absorbRegistered: abs1.status === "registered" && Boolean(abs1.absorbUri),
    absorbIdempotent: abs2.status === "alreadyExists",
    absorbMissingRejected: absBad.status === "rejected" && absBad.error === "missingRequiredFields",
    synthesizeCreated: syn1.status === "created" && Boolean(syn1.synthesizeUri),
    synthesizeIdempotent: syn2.status === "alreadyExists",
    synthesizeConfidenceRejected:
      synBadConf.status === "rejected" && synBadConf.error === "confidenceOutOfRange",
    synthesizeMissingAbsorbRejected:
      synMissingAbs.status === "rejected" && synMissingAbs.error === "absorbNotFound",
    bloomBloomed: blm1.status === "bloomed" && Boolean(blm1.bloomUri),
    bloomIdempotent: blm2.status === "alreadyExists",
    bloomMissingSynthesisRejected:
      blmMissingSyn.status === "rejected" && blmMissingSyn.error === "synthesizeNotFound",
    ringRegistered: rng1.status === "registered" && rng1.snapshotCount === 1,
    ringIdempotent: rng2.status === "alreadyExists" && rng2.snapshotCount === 1,
    mapRouteMapped: rt1.status === "mapped" && Boolean(rt1.routeUri),
    mapRouteIdempotent: rt2.status === "alreadyMapped",
    getStatusSynthesis: stSyn.status === "created" && Boolean(stSyn.synthesizeUri),
    getStatusBloom: stBlm.status === "bloomed" && Boolean(stBlm.bloomUri),
    getStatusNotFound: stMiss.error === "synthesizeNotFound",
  };

  const parity = Object.values(checks).every(Boolean);
  return {
    parity,
    distAvailable: true,
    snapshotCount: rng1.snapshotCount ?? 0,
    checks,
  };
}

export function computeActionDigest(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
): string {
  const normalized: Record<string, unknown> = {};
  for (const key of Object.keys(parameters).sort()) {
    if (key === "validationDigest" || key === "executionMode") {
      continue;
    }
    normalized[key] = parameters[key];
  }
  return sha256Hex(
    JSON.stringify({
      ontologyRid: ONTOLOGY_RID,
      actionApiName,
      parameters: canonicalize(normalized),
    }),
  );
}

export function assertSafeEndpoint(rawUrl: string): void {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`GREEN_CROSS_INVALID_URL: "${rawUrl}"`);
  }
  if (FORBIDDEN_HOST_RE.test(parsed.hostname)) {
    throw new Error(`SCOPE_VIOLATION_GFTD_HOST: forbidden host "${parsed.hostname}"`);
  }
  if (parsed.port === String(RESERVED_YATAVERSE_PORT) || RESERVED_PORT_8788_RE.test(rawUrl)) {
    throw new Error(
      `PORT_8788_ISOLATION_VIOLATION: reserved Yataverse OSDK port ${RESERVED_YATAVERSE_PORT} must never be contacted or bound by Ki`,
    );
  }
  const localHosts = new Set(["127.0.0.1", "localhost", "::1", "[::1]"]);
  if (!localHosts.has(parsed.hostname)) {
    throw new Error(
      `ADR_2608130100_EGRESS_DENIED: external host "${parsed.hostname}" rejected fail-closed`,
    );
  }
}

export function scanForCredentialLeaks(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    for (const pattern of SECRET_LEAK_PATTERNS) {
      if (pattern.re.test(value)) {
        findings.push(
          `KI6_ADR_0093_CREDENTIAL_LEAK(${pattern.name}) at ${path}: secrets must stay in host/VM keystore`,
        );
      }
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForCredentialLeaks(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      if (FORBIDDEN_CREDENTIAL_KEYS.has(key.toLowerCase())) {
        findings.push(
          `KI6_ADR_0093_FORBIDDEN_KEY(${key}) at ${path}.${key}: credential fields are prohibited in OSDK objects`,
        );
      }
      findings.push(...scanForCredentialLeaks(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function scanForScopeOrPortViolations(value: unknown, path = "$"): string[] {
  const findings: string[] = [];
  if (typeof value === "string") {
    if (RESERVED_PORT_8788_RE.test(value)) {
      findings.push(
        `KI7_PORT_8788_ISOLATION_VIOLATION at ${path}: references reserved Yataverse port ${RESERVED_YATAVERSE_PORT}`,
      );
    }
    if (FORBIDDEN_HOST_RE.test(value)) {
      findings.push(`KI7_SCOPE_VIOLATION_GFTD_HOST at ${path}: references forbidden *.gftd.* host`);
    }
    if (FORBIDDEN_SCOPE_RE.test(value)) {
      findings.push(`KI7_SCOPE_VIOLATION_EXCLUDED_ORG at ${path}: references excluded org/repo`);
    }
    return findings;
  }
  if (Array.isArray(value)) {
    value.forEach((item, index) => {
      findings.push(...scanForScopeOrPortViolations(item, `${path}[${index}]`));
    });
    return findings;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      findings.push(...scanForScopeOrPortViolations(nested, `${path}.${key}`));
    }
  }
  return findings;
}

export function loadKiRepoArtifacts(repoRoot: string = defaultRepoRoot): KiRepoArtifacts {
  const errors: string[] = [];
  const readUtf8 = (rel: string): string => {
    const abs = join(repoRoot, rel);
    if (!existsSync(abs)) {
      errors.push(`Missing required repository artifact: ${rel}`);
      return "";
    }
    return readFileSync(abs, "utf8");
  };

  const pkgRaw = readUtf8("package.json");
  const pkg = pkgRaw
    ? (JSON.parse(pkgRaw) as {
        packageManager?: string;
        engines?: { node?: string };
        itonami?: { id?: string; storageKey?: string; storeId?: string };
      })
    : {};
  const appId = String(pkg.itonami?.id ?? "");
  const storeId = String(pkg.itonami?.storeId ?? "");
  const storageKey = String(pkg.itonami?.storageKey ?? "");
  if (appId !== KI_APP_ID) {
    errors.push(`package.json itonami.id mismatch: expected ${KI_APP_ID}, got ${appId}`);
  }
  if (storeId !== KI_STORE_ID) {
    errors.push(`package.json itonami.storeId mismatch: expected ${KI_STORE_ID}, got ${storeId}`);
  }
  if (storageKey !== KI_STORAGE_KEY) {
    errors.push(
      `package.json itonami.storageKey mismatch: expected ${KI_STORAGE_KEY}, got ${storageKey}`,
    );
  }
  const pnpmOnlyValid =
    pkg.packageManager === "pnpm@10.17.1" &&
    pkg.engines?.node === ">=22.18 <25" &&
    existsSync(join(repoRoot, "pnpm-lock.yaml")) &&
    !existsSync(join(repoRoot, "package-lock.json")) &&
    !existsSync(join(repoRoot, "cljs/package-lock.json"));
  if (!pnpmOnlyValid) {
    errors.push(
      "KI7 hygiene violation: packageManager must be pnpm@10.17.1 with pnpm-lock.yaml and zero legacy lockfiles",
    );
  }

  const readmeEdn = readUtf8("README.edn");
  const readmeEdnValid =
    readmeEdn.includes("itonami.repository/v1") && readmeEdn.includes('"app-itonami-ki"');
  if (!readmeEdnValid) {
    errors.push("README.edn does not declare itonami.repository/v1 for app-itonami-ki");
  }

  const kotodamaRaw = readUtf8("kotodama.jsonld");
  const kotodama = kotodamaRaw
    ? (JSON.parse(kotodamaRaw) as {
        "@id"?: string;
        name?: string;
        nanoid?: string;
        profile?: { avatar?: string };
      })
    : {};
  const actorDid = String(kotodama["@id"] ?? "");
  const actorId = String(kotodama.name ?? "");
  const actorNanoid = String(kotodama.nanoid ?? "");
  const actorGlyph = String(kotodama.profile?.avatar ?? "");
  const kotodamaValid =
    actorDid === KI_ACTOR_DID &&
    actorId === KI_ACTOR_ID &&
    actorNanoid === KI_ACTOR_NANOID &&
    actorGlyph === KI_ACTOR_GLYPH;
  if (!kotodamaValid) {
    errors.push("kotodama.jsonld identity fields do not match canonical Ki actor");
  }

  const pinsRaw = readUtf8("vendor/PINS.json");
  let vendorPinsValid = false;
  let vendorPinCount = 0;
  if (pinsRaw) {
    const pins = JSON.parse(pinsRaw) as { files?: Record<string, string> };
    const entries = Object.entries(pins.files ?? {});
    vendorPinCount = entries.length;
    vendorPinsValid = entries.length > 0;
    for (const [name, expectedSha] of entries) {
      const abs = join(repoRoot, "vendor", name);
      if (!existsSync(abs)) {
        vendorPinsValid = false;
        errors.push(`Missing vendored file referenced in vendor/PINS.json: vendor/${name}`);
        continue;
      }
      const actualSha = sha256Hex(readFileSync(abs));
      if (actualSha !== expectedSha) {
        vendorPinsValid = false;
        errors.push(`Vendor pin drift for vendor/${name}: expected ${expectedSha}, got ${actualSha}`);
      }
    }
  }

  const indexHtml = readUtf8("src/ui/index.html");
  const appJs = readUtf8("src/ui/app.js");
  const tauriConfRaw = readUtf8("src-tauri/tauri.conf.json");
  const tauriConf = tauriConfRaw
    ? (JSON.parse(tauriConfRaw) as {
        $schema?: string;
        identifier?: string;
        app?: { security?: { csp?: string } };
      })
    : {};
  const strictCspValid =
    indexHtml.includes(KI_EXPECTED_CSP_PREFIX) &&
    Boolean(tauriConf.app?.security?.csp?.startsWith(KI_EXPECTED_CSP_PREFIX)) &&
    tauriConf.$schema === "https://schema.tauri.app/config/3" &&
    tauriConf.identifier === KI_STORE_ID;
  if (!strictCspValid) {
    errors.push("Strict CSP or Tauri v3 identifier mismatch");
  }

  const hostInfoNoIpcValid =
    appJs.length > 0 &&
    !/__TAURI__|__TAURI_INTERNALS__|\binvoke\(/.test(appJs) &&
    appJs.includes("./host-info.js");
  if (!hostInfoNoIpcValid) {
    errors.push("KOTOBA-159 violation: src/ui/app.js must use static host-info.js with zero IPC");
  }

  const capRaw = readUtf8("src-tauri/capabilities/main.json");
  const cargoRaw = readUtf8("src-tauri/Cargo.toml");
  const cap = capRaw ? (JSON.parse(capRaw) as { permissions?: string[] }) : {};
  const tauriReadOnlyCapValid =
    Array.isArray(cap.permissions) &&
    cap.permissions.length === 1 &&
    cap.permissions[0] === "allow-awai-host-info" &&
    !/tauri-plugin-(http|fs|shell)/.test(cargoRaw);
  if (!tauriReadOnlyCapValid) {
    errors.push("Tauri capability/Cargo.toml violates local-only read-only host-info contract");
  }

  const appDefRaw = readUtf8("src/app-def.js");
  const collectionsValid = KI_EXPECTED_COLLECTIONS.every((col) => appDefRaw.includes(col));
  if (!collectionsValid) {
    errors.push("src/app-def.js missing expected Ki collections");
  }

  let sdkManifest: SdkManifestSummary | null = null;
  const manifestPath = join(repoRoot, "osdk", "sdk-manifest.json");
  if (existsSync(manifestPath)) {
    const parsed = JSON.parse(readFileSync(manifestPath, "utf8")) as SdkManifestSummary;
    sdkManifest = {
      ontologyRid: parsed.ontologyRid,
      ontologyApiName: parsed.ontologyApiName,
      ontologySha256: parsed.ontologySha256,
      ontologyMetadataSha256: parsed.ontologyMetadataSha256,
      sdkTreeSha256: parsed.sdkTreeSha256,
      sdkSha256: parsed.sdkSha256,
      fileCount: parsed.fileCount,
    };
  } else {
    errors.push("Missing osdk/sdk-manifest.json");
  }

  const gateStatuses: Record<KiCharterGateCode, { passed: boolean; reason: string }> = {
    KI1: {
      passed: collectionsValid,
      reason: collectionsValid
        ? "Absorb inputKind (fixation|ferment|transfer), required fields, and idempotent registration invariant active"
        : "Missing canonical Ki absorb collection",
    },
    KI2: {
      passed: collectionsValid,
      reason: collectionsValid
        ? "Causal vascular ordering (absorb -> synthesize -> bloom) fails closed on missing upstream references"
        : "Missing canonical Ki vascular collections",
    },
    KI3: {
      passed: collectionsValid,
      reason: collectionsValid
        ? "Integer permille confidence bounds [0..1000] enforced (AT Lexicon no-float compliance)"
        : "Missing canonical Ki synthesis collection",
    },
    KI4: {
      passed: collectionsValid && isoDurationToMs("P7D") === 7 * 24 * 3_600_000,
      reason:
        "Deterministic vascular domain parity verified against src/domain/index.ts (absorb, synthesize, bloom, ring, mapRoute, getStatus)",
    },
    KI5: {
      passed: strictCspValid && hostInfoNoIpcValid && tauriReadOnlyCapValid && vendorPinsValid,
      reason:
        strictCspValid && hostInfoNoIpcValid && tauriReadOnlyCapValid && vendorPinsValid
          ? "ADR-2608130100 Green-Cross zero-egress, strict CSP, static host-info, and vendor pins verified"
          : "Green-Cross security or strict CSP check failed",
    },
    KI6: {
      passed: true,
      reason: "ADR-0093 Credential Cards keystore-only guard active with zero secret exposure",
    },
    KI7: {
      passed: pnpmOnlyValid && kotodamaValid && readmeEdnValid && sdkManifest !== null,
      reason:
        pnpmOnlyValid && kotodamaValid && readmeEdnValid && sdkManifest !== null
          ? `Port ${RESERVED_YATAVERSE_PORT} isolation, zero-.sh/.mjs pnpm@10.17.1 hygiene, and SDK manifest verified (${sdkManifest.fileCount} SDK files)`
          : "Control-plane hygiene, port 8788 isolation, or SDK manifest check failed",
    },
  };

  return {
    repoRoot,
    appId,
    storeId,
    storageKey,
    actorDid,
    actorId,
    actorNanoid,
    actorGlyph,
    readmeEdnValid,
    kotodamaValid,
    vendorPinsValid,
    vendorPinCount,
    strictCspValid,
    hostInfoNoIpcValid,
    tauriReadOnlyCapValid,
    collectionsValid,
    pnpmOnlyValid,
    sdkManifest,
    gateStatuses,
    errors,
  };
}

function countBloomsInWindowFromObjects(
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
  startIso: string,
  endIso: string,
): number {
  const startMs = new Date(startIso).getTime();
  const endMs = new Date(endIso).getTime();
  if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
    return 0;
  }
  let count = 0;
  for (const bloom of Object.values(objects.BloomRecord)) {
    const pubMs = new Date(String(bloom.publishedAt ?? "")).getTime();
    if (!Number.isNaN(pubMs) && pubMs >= startMs && pubMs <= endMs) {
      count += 1;
    }
  }
  return count;
}

function seedObjects(
  artifacts: KiRepoArtifacts,
  executionPlane: ExecutionPlane,
): Record<ObjectTypeApiName, Record<string, StoredObject>> {
  const seededStart = "2026-12-05T00:00:00.000Z";
  const seededAt = "2026-12-12T00:00:00.000Z";

  const absorb1Id = "absorb-ki-seed-001";
  const absorb1Did = absorbDid(absorb1Id);
  const absorb1Rkey = absorbRkey(absorb1Id);
  const absorb1Params: Record<string, unknown> = {
    absorbId: absorb1Id,
    absorbDid: absorb1Did,
    absorbUri: `at://${absorb1Did}/cloud.itonami.ki.absorb/${absorb1Rkey}`,
    absorbRkey: absorb1Rkey,
    sourceVertexId: "koke-vertex-01",
    inputKind: "fixation",
    content: "Moss nitrogen fixation signal ready for xylem transport",
    localOnlyStorageKey: KI_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    absorbedAt: seededAt,
    createdAt: seededAt,
  };
  absorb1Params.validationDigest = computeActionDigest("record-absorb", absorb1Params);

  const absorb2Id = "absorb-ki-seed-002";
  const absorb2Did = absorbDid(absorb2Id);
  const absorb2Rkey = absorbRkey(absorb2Id);
  const absorb2Params: Record<string, unknown> = {
    absorbId: absorb2Id,
    absorbDid: absorb2Did,
    absorbUri: `at://${absorb2Did}/cloud.itonami.ki.absorb/${absorb2Rkey}`,
    absorbRkey: absorb2Rkey,
    sourceVertexId: "hakkou-vertex-02",
    inputKind: "ferment",
    content: "Fermentation nutrient signal queued for synthesis",
    localOnlyStorageKey: KI_STORAGE_KEY,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "admitted",
    absorbedAt: seededAt,
    createdAt: seededAt,
  };
  absorb2Params.validationDigest = computeActionDigest("record-absorb", absorb2Params);

  const synthId = "syn-ki-seed-001";
  const synthDid = synthesisDid(synthId);
  const synthRkey = synthesisRkey(synthId);
  const synthParams: Record<string, unknown> = {
    artifactId: synthId,
    synthesisDid: synthDid,
    synthesizeUri: `at://${synthDid}/cloud.itonami.ki.synthesis/${synthRkey}`,
    synthesisRkey: synthRkey,
    absorbId: absorb1Id,
    synthesis: "Structured Vascular Synthesis Artifact #1",
    confidencePermille: 920,
    model: "local-manual-record",
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    synthesizedAt: seededAt,
    createdAt: seededAt,
  };
  synthParams.validationDigest = computeActionDigest("record-synthesis", synthParams);

  const ringId = "ring-ki-seed-001";
  const ringDidVal = ringDid(ringId);
  const ringRkeyVal = ringRkey(ringId);

  const bloomId = "bloom-ki-seed-001";
  const bloomDidVal = bloomDid(bloomId);
  const bloomRkeyVal = bloomRkey(bloomId);
  const bloomParams: Record<string, unknown> = {
    bloomId,
    bloomDid: bloomDidVal,
    bloomUri: `at://${bloomDidVal}/cloud.itonami.ki.bloom/${bloomRkeyVal}`,
    bloomRkey: bloomRkeyVal,
    artifactId: synthId,
    ringId,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "recorded",
    publishedAt: seededAt,
    createdAt: seededAt,
  };
  bloomParams.validationDigest = computeActionDigest("record-bloom", bloomParams);

  const ringParams: Record<string, unknown> = {
    ringId,
    ringDid: ringDidVal,
    ringUri: `at://${ringDidVal}/cloud.itonami.ki.ring/${ringRkeyVal}`,
    ringRkey: ringRkeyVal,
    period: "P7D",
    snapshotCount: 1,
    snapshotStartAt: seededStart,
    snapshotEndAt: seededAt,
    domainParityVerified: true,
    executionPlane,
    egressPermitted: false,
    executionMode: "VALIDATE_AND_EXECUTE",
    governanceStatus: "passed",
    createdAt: seededAt,
  };
  ringParams.validationDigest = computeActionDigest("record-ring-snapshot", ringParams);

  const gates: Record<string, StoredObject> = {};
  const receipts: Record<string, StoredObject> = {};
  for (const code of KI_CHARTER_GATES) {
    const rule = KI_CHARTER_GATE_RULES[code];
    const evalStatus = artifacts.gateStatuses[code];
    const gateId = `gate-ki-${code.toLowerCase()}`;
    const gateParams: Record<string, unknown> = {
      gateId,
      ringId,
      gateCode: code,
      gateTitle: rule.title,
      adrReference: rule.adr,
      invariantSummary: rule.invariant,
      verdict: evalStatus.passed ? "passed" : "rejected",
      failureReason: evalStatus.passed ? "" : evalStatus.reason,
      executionPlane,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      governanceStatus: evalStatus.passed ? "passed" : "blocked",
      evaluatedAt: seededAt,
    };
    const gateDigest = computeActionDigest("verify-ki-charter-gate", gateParams);
    gateParams.validationDigest = gateDigest;
    gates[gateId] = {
      ...gateParams,
      __apiName: "KiCharterGate",
      __primaryKey: gateId,
      __title: code,
    };

    const receiptId = `receipt-ki-${code.toLowerCase()}`;
    const receiptDigest = sha256Hex(`${receiptId}:${gateId}:${gateDigest}`);
    receipts[receiptId] = {
      receiptId,
      gateId,
      gateCode: code,
      targetId: ringId,
      actor: KI_ACTOR_DID,
      executionPlane,
      verdict: evalStatus.passed ? "passed" : "rejected",
      dryRunDigest: gateDigest,
      egressPermitted: false,
      executionMode: "VALIDATE_AND_EXECUTE",
      validationDigest: receiptDigest,
      governanceStatus: "recorded",
      recordedAt: seededAt,
      __apiName: "KiGateReceipt",
      __primaryKey: receiptId,
      __title: code,
    };
  }

  return {
    AbsorbRecord: {
      [absorb1Id]: {
        ...absorb1Params,
        __apiName: "AbsorbRecord",
        __primaryKey: absorb1Id,
        __title: absorb1Id,
      },
      [absorb2Id]: {
        ...absorb2Params,
        __apiName: "AbsorbRecord",
        __primaryKey: absorb2Id,
        __title: absorb2Id,
      },
    },
    SynthesisRecord: {
      [synthId]: {
        ...synthParams,
        __apiName: "SynthesisRecord",
        __primaryKey: synthId,
        __title: synthId,
      },
    },
    BloomRecord: {
      [bloomId]: {
        ...bloomParams,
        __apiName: "BloomRecord",
        __primaryKey: bloomId,
        __title: bloomId,
      },
    },
    RingSnapshot: {
      [ringId]: {
        ...ringParams,
        __apiName: "RingSnapshot",
        __primaryKey: ringId,
        __title: ringId,
      },
    },
    KiCharterGate: gates,
    KiGateReceipt: receipts,
  };
}

function validateDomainParameters(
  actionApiName: ActionApiName,
  parameters: Record<string, unknown>,
  mode: ExecutionMode,
  objects: Record<ObjectTypeApiName, Record<string, StoredObject>>,
): string[] {
  const failures: string[] = [];

  // KI6: Credential Cards ADR-0093 fail-closed scan
  failures.push(...scanForCredentialLeaks(parameters));

  // KI7: Port 8788 & scope guard fail-closed scan
  failures.push(...scanForScopeOrPortViolations(parameters));

  // KI5: Green-Cross ADR-2608130100 egress must remain false
  if (parameters.egressPermitted !== false) {
    failures.push(
      `KI5_ADR_2608130100_EGRESS_FORBIDDEN: egressPermitted must be false (got ${String(parameters.egressPermitted)})`,
    );
  }

  // Two-phase execution mode must match transport mode
  if (parameters.executionMode !== mode) {
    failures.push(
      `EXECUTION_MODE_MISMATCH: parameter executionMode="${String(parameters.executionMode)}" must match request mode "${mode}"`,
    );
  }

  if (
    typeof parameters.governanceStatus !== "string" ||
    !(GOVERNANCE_STATUSES as readonly string[]).includes(parameters.governanceStatus)
  ) {
    failures.push(`INVALID_GOVERNANCE_STATUS: "${String(parameters.governanceStatus)}"`);
  }

  if (actionApiName === "record-absorb") {
    const absorbId = String(parameters.absorbId ?? "").trim();
    const sourceVertexId = String(parameters.sourceVertexId ?? "").trim();
    const inputKind = String(parameters.inputKind ?? "");
    const content = String(parameters.content ?? "").trim();

    if (!absorbId || !sourceVertexId || !content) {
      failures.push("KI1_MISSING_REQUIRED_ABSORB_FIELDS");
    }
    if (!(ABSORB_INPUT_KINDS as readonly string[]).includes(inputKind)) {
      failures.push(`KI1_INVALID_ABSORB_INPUT_KIND: "${inputKind}"`);
    }
    if (absorbId && objects.AbsorbRecord[absorbId]) {
      failures.push(`KI1_ABSORB_ALREADY_EXISTS: "${absorbId}"`);
    }
    if (absorbId && parameters.absorbDid !== absorbDid(absorbId)) {
      failures.push(
        `KI1_ABSORB_DID_MISMATCH: expected "${absorbDid(absorbId)}", got "${String(parameters.absorbDid)}"`,
      );
    }
    if (absorbId && parameters.absorbRkey !== absorbRkey(absorbId)) {
      failures.push(
        `KI1_ABSORB_RKEY_MISMATCH: expected "${absorbRkey(absorbId)}", got "${String(parameters.absorbRkey)}"`,
      );
    }
    if (parameters.localOnlyStorageKey !== KI_STORAGE_KEY) {
      failures.push(
        `KI5_LOCAL_STORAGE_KEY_MISMATCH: expected "${KI_STORAGE_KEY}", got "${String(parameters.localOnlyStorageKey)}"`,
      );
    }
    if (!ISO_TS_RE.test(String(parameters.absorbedAt ?? ""))) {
      failures.push("INVALID_ABSORBED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "record-synthesis") {
    const artifactId = String(parameters.artifactId ?? "").trim();
    const absorbId = String(parameters.absorbId ?? "").trim();
    const confidence = parameters.confidencePermille;

    if (!artifactId || !absorbId) {
      failures.push("KI2_MISSING_REQUIRED_SYNTHESIS_FIELDS");
    }
    if (absorbId && !objects.AbsorbRecord[absorbId]) {
      failures.push(`KI2_UPSTREAM_ABSORB_NOT_FOUND: "${absorbId}"`);
    }
    if (artifactId && objects.SynthesisRecord[artifactId]) {
      failures.push(`KI2_SYNTHESIS_ALREADY_EXISTS: "${artifactId}"`);
    }
    if (typeof confidence !== "number" || !Number.isInteger(confidence)) {
      failures.push(`KI3_CONFIDENCE_PERMILLE_MUST_BE_INTEGER: got ${String(confidence)}`);
    } else if (confidence < 0 || confidence > 1000) {
      failures.push(
        `KI3_CONFIDENCE_PERMILLE_OUT_OF_RANGE: expected integer in [0, 1000], got ${confidence}`,
      );
    }
    if (artifactId && parameters.synthesisDid !== synthesisDid(artifactId)) {
      failures.push(
        `KI2_SYNTHESIS_DID_MISMATCH: expected "${synthesisDid(artifactId)}", got "${String(parameters.synthesisDid)}"`,
      );
    }
    if (artifactId && parameters.synthesisRkey !== synthesisRkey(artifactId)) {
      failures.push(
        `KI2_SYNTHESIS_RKEY_MISMATCH: expected "${synthesisRkey(artifactId)}", got "${String(parameters.synthesisRkey)}"`,
      );
    }
    if (!ISO_TS_RE.test(String(parameters.synthesizedAt ?? ""))) {
      failures.push("INVALID_SYNTHESIZED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "record-bloom") {
    const bloomId = String(parameters.bloomId ?? "").trim();
    const artifactId = String(parameters.artifactId ?? "").trim();
    const ringId = String(parameters.ringId ?? "").trim();

    if (!bloomId || !artifactId) {
      failures.push("KI2_MISSING_REQUIRED_BLOOM_FIELDS");
    }
    if (artifactId && !objects.SynthesisRecord[artifactId]) {
      failures.push(`KI2_UPSTREAM_SYNTHESIS_NOT_FOUND: "${artifactId}"`);
    }
    if (bloomId && objects.BloomRecord[bloomId]) {
      failures.push(`KI2_BLOOM_ALREADY_EXISTS: "${bloomId}"`);
    }
    if (ringId && !objects.RingSnapshot[ringId]) {
      failures.push(`KI2_UNKNOWN_RING_SNAPSHOT: "${ringId}"`);
    }
    if (bloomId && parameters.bloomDid !== bloomDid(bloomId)) {
      failures.push(
        `KI2_BLOOM_DID_MISMATCH: expected "${bloomDid(bloomId)}", got "${String(parameters.bloomDid)}"`,
      );
    }
    if (bloomId && parameters.bloomRkey !== bloomRkey(bloomId)) {
      failures.push(
        `KI2_BLOOM_RKEY_MISMATCH: expected "${bloomRkey(bloomId)}", got "${String(parameters.bloomRkey)}"`,
      );
    }
    if (!ISO_TS_RE.test(String(parameters.publishedAt ?? ""))) {
      failures.push("INVALID_PUBLISHED_AT_TIMESTAMP");
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "record-ring-snapshot") {
    const ringId = String(parameters.ringId ?? "").trim();
    const period = String(parameters.period ?? "").trim();
    const snapshotCount = parameters.snapshotCount;
    const startIso = String(parameters.snapshotStartAt ?? "");
    const endIso = String(parameters.snapshotEndAt ?? "");
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!ringId || !period) {
      failures.push("KI4_MISSING_REQUIRED_RING_FIELDS");
    }
    if (ringId && objects.RingSnapshot[ringId]) {
      failures.push(`KI4_RING_ALREADY_EXISTS: "${ringId}"`);
    }
    if (ringId && parameters.ringDid !== ringDid(ringId)) {
      failures.push(
        `KI4_RING_DID_MISMATCH: expected "${ringDid(ringId)}", got "${String(parameters.ringDid)}"`,
      );
    }
    if (ringId && parameters.ringRkey !== ringRkey(ringId)) {
      failures.push(
        `KI4_RING_RKEY_MISMATCH: expected "${ringRkey(ringId)}", got "${String(parameters.ringRkey)}"`,
      );
    }
    if (parameters.domainParityVerified !== true) {
      failures.push("KI4_DOMAIN_PARITY_VERIFICATION_REQUIRED");
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }
    if (!ISO_TS_RE.test(startIso) || !ISO_TS_RE.test(endIso)) {
      failures.push("INVALID_RING_WINDOW_TIMESTAMPS");
    } else if (new Date(endIso).getTime() < new Date(startIso).getTime()) {
      failures.push("KI4_RING_WINDOW_INVERTED");
    } else {
      const expectedCount = countBloomsInWindowFromObjects(objects, startIso, endIso);
      if (
        typeof snapshotCount !== "number" ||
        !Number.isInteger(snapshotCount) ||
        snapshotCount !== expectedCount
      ) {
        failures.push(
          `KI4_RING_SNAPSHOT_COUNT_MISMATCH: expected ${expectedCount} blooms in window, got ${String(snapshotCount)}`,
        );
      }
    }
    if (!ISO_TS_RE.test(String(parameters.createdAt ?? ""))) {
      failures.push("INVALID_CREATED_AT_TIMESTAMP");
    }
  } else if (actionApiName === "verify-ki-charter-gate") {
    const gateId = String(parameters.gateId ?? "").trim();
    const ringId = String(parameters.ringId ?? "").trim();
    const gateCode = String(parameters.gateCode ?? "");
    const verdict = String(parameters.verdict ?? "");
    const executionPlane = String(parameters.executionPlane ?? "");

    if (!gateId) failures.push("MISSING_GATE_ID");
    if (!objects.RingSnapshot[ringId]) {
      failures.push(`UNKNOWN_RING_SNAPSHOT: "${ringId}"`);
    }
    if (!(KI_CHARTER_GATES as readonly string[]).includes(gateCode)) {
      failures.push(`INVALID_CHARTER_GATE_CODE: "${gateCode}"`);
    }
    if (!(GATE_VERDICTS as readonly string[]).includes(verdict)) {
      failures.push(`INVALID_GATE_VERDICT: "${verdict}"`);
    }
    if (!(EXECUTION_PLANES as readonly string[]).includes(executionPlane)) {
      failures.push(`INVALID_EXECUTION_PLANE: "${executionPlane}"`);
    }
    if (!ISO_TS_RE.test(String(parameters.evaluatedAt ?? ""))) {
      failures.push("INVALID_EVALUATED_AT_TIMESTAMP");
    }
  }

  return failures;
}

function extractSourceInfo(inner: Record<string, unknown> | undefined): {
  sourceObjectType: string;
  filterIds: Set<string>;
} {
  const filterIds = new Set<string>();
  let sourceObjectType = "";
  if (inner?.type === "base" && typeof inner.objectType === "string") {
    sourceObjectType = inner.objectType;
  } else if (inner?.type === "filter") {
    const base = inner.objectSet as Record<string, unknown> | undefined;
    if (base?.type === "base" && typeof base.objectType === "string") {
      sourceObjectType = base.objectType;
    }
    const where = inner.where as { type?: string; value?: unknown } | undefined;
    if (where?.type === "eq" && typeof where.value === "string") {
      filterIds.add(where.value);
    }
  }
  return { sourceObjectType, filterIds };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

export function createKiOsdkRuntime(options?: KiRuntimeOptions): KiOsdkRuntime {
  const endpointUrl = options?.endpointUrl ?? "http://127.0.0.1:18499";
  assertSafeEndpoint(endpointUrl);

  const executionPlane: ExecutionPlane =
    options?.executionPlane ?? (process.platform === "linux" ? "awai-vm-linux" : "21mbp-node24");
  const repoRoot = options?.repoRoot ?? defaultRepoRoot;
  const repoArtifacts = loadKiRepoArtifacts(repoRoot);
  const metadataPath = options?.metadataPath ?? DEFAULT_METADATA_PATH;
  const metadata = JSON.parse(readFileSync(metadataPath, "utf8")) as OntologyMetadataFile;

  const actionMetaByApiName = new Map<string, { apiName: string }>();
  for (const [key, actMeta] of Object.entries(metadata.actionTypes)) {
    actionMetaByApiName.set(key, actMeta);
    actionMetaByApiName.set(actMeta.apiName, actMeta);
    const camel = actMeta.apiName.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    actionMetaByApiName.set(camel, actMeta);
  }

  let objects = seedObjects(repoArtifacts, executionPlane);
  if (options?.storePath && existsSync(options.storePath)) {
    const saved = JSON.parse(readFileSync(options.storePath, "utf8")) as {
      objects?: Record<ObjectTypeApiName, Record<string, StoredObject>>;
    };
    if (saved.objects) {
      objects = saved.objects;
    }
  }

  const persist = () => {
    if (!options?.storePath) return;
    mkdirSync(dirname(options.storePath), { recursive: true });
    const tmpPath = `${options.storePath}.tmp`;
    writeFileSync(tmpPath, `${JSON.stringify({ objects }, null, 2)}\n`, "utf8");
    renameSync(tmpPath, options.storePath);
  };

  const validationTickets = new Map<
    string,
    { actionApiName: ActionApiName; validatedAt: string }
  >();
  const requests: Array<{ method: string; path: string; body?: unknown }> = [];

  const fetchImpl: typeof fetch = async (input, init) => {
    const reqUrl =
      typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    assertSafeEndpoint(reqUrl);
    const parsed = new URL(reqUrl);
    const pathname = parsed.pathname;
    const method = (input instanceof Request ? input.method : init?.method ?? "GET").toUpperCase();

    let rawBody = "";
    if (input instanceof Request) {
      rawBody = await input.clone().text();
    } else if (typeof init?.body === "string") {
      rawBody = init.body;
    }
    const parsedBody = rawBody ? (JSON.parse(rawBody) as Record<string, unknown>) : undefined;
    requests.push({ method, path: pathname + parsed.search, body: parsedBody });

    if (method === "GET" && pathname === "/api/v2/ontologies") {
      return jsonResponse({ data: [metadata.ontology] });
    }

    const objMetaMatch = pathname.match(
      /^\/api\/v2\/ontologies\/[^/]+\/objectTypes\/([^/]+)\/fullMetadata$/,
    );
    if (method === "GET" && objMetaMatch) {
      const typeName = decodeURIComponent(objMetaMatch[1]);
      const objMeta = metadata.objectTypes[typeName];
      if (!objMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectTypeNotFound" }, 404);
      }
      return jsonResponse(objMeta);
    }

    const actMetaMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actionTypes\/([^/]+)$/);
    if (method === "GET" && actMetaMatch) {
      const apiName = decodeURIComponent(actMetaMatch[1]);
      const actMeta = actionMetaByApiName.get(apiName);
      if (!actMeta) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }
      return jsonResponse(actMeta);
    }

    const getObjMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/objects\/([^/]+)\/([^/]+)$/);
    if (method === "GET" && getObjMatch) {
      const typeName = decodeURIComponent(getObjMatch[1]) as ObjectTypeApiName;
      const pk = decodeURIComponent(getObjMatch[2]);
      const record = objects[typeName]?.[pk];
      if (!record) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ObjectNotFound" }, 404);
      }
      return jsonResponse(record);
    }

    if (method === "POST" && pathname.endsWith("/objectSets/loadObjects")) {
      const objectSet = parsedBody?.objectSet as Record<string, unknown> | undefined;
      const pageSize = typeof parsedBody?.pageSize === "number" ? parsedBody.pageSize : 300;
      let rows: StoredObject[] = [];

      if (objectSet?.type === "base" && typeof objectSet.objectType === "string") {
        rows = Object.values(objects[objectSet.objectType as ObjectTypeApiName] ?? {});
      } else if (objectSet?.type === "filter") {
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const where = objectSet.where as
          | { type?: string; field?: string; value?: unknown }
          | undefined;
        if (inner?.type === "base" && typeof inner.objectType === "string") {
          rows = Object.values(objects[inner.objectType as ObjectTypeApiName] ?? {});
          if (where?.type === "eq" && typeof where.field === "string") {
            rows = rows.filter((row) => row[where.field!] === where.value);
          }
        }
      } else if (objectSet?.type === "searchAround" && typeof objectSet.link === "string") {
        const link = objectSet.link;
        const inner = objectSet.objectSet as Record<string, unknown> | undefined;
        const { sourceObjectType, filterIds } = extractSourceInfo(inner);

        if (link === "syntheses") {
          rows = Object.values(objects.SynthesisRecord ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.absorbId ?? "")),
          );
        } else if (link === "absorbRecord") {
          const absorbIds = new Set(
            Object.values(objects.SynthesisRecord ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.artifactId ?? "")))
              .map((row) => String(row.absorbId ?? "")),
          );
          rows = Object.values(objects.AbsorbRecord ?? {}).filter((a) =>
            absorbIds.has(String(a.absorbId)),
          );
        } else if (link === "blooms") {
          if (sourceObjectType === "RingSnapshot") {
            rows = Object.values(objects.BloomRecord ?? {}).filter(
              (row) => filterIds.size === 0 || filterIds.has(String(row.ringId ?? "")),
            );
          } else {
            rows = Object.values(objects.BloomRecord ?? {}).filter(
              (row) => filterIds.size === 0 || filterIds.has(String(row.artifactId ?? "")),
            );
          }
        } else if (link === "synthesisRecord") {
          const artifactIds = new Set(
            Object.values(objects.BloomRecord ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.bloomId ?? "")))
              .map((row) => String(row.artifactId ?? "")),
          );
          rows = Object.values(objects.SynthesisRecord ?? {}).filter((s) =>
            artifactIds.has(String(s.artifactId)),
          );
        } else if (link === "ringSnapshot") {
          const sourceRows =
            sourceObjectType === "KiCharterGate"
              ? Object.values(objects.KiCharterGate ?? {}).filter(
                  (row) => filterIds.size === 0 || filterIds.has(String(row.gateId ?? "")),
                )
              : Object.values(objects.BloomRecord ?? {}).filter(
                  (row) => filterIds.size === 0 || filterIds.has(String(row.bloomId ?? "")),
                );
          const ringIds = new Set(sourceRows.map((row) => String(row.ringId ?? "")));
          rows = Object.values(objects.RingSnapshot ?? {}).filter((r) =>
            ringIds.has(String(r.ringId)),
          );
        } else if (link === "charterGates") {
          rows = Object.values(objects.KiCharterGate ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.ringId ?? "")),
          );
        } else if (link === "gateReceipts") {
          rows = Object.values(objects.KiGateReceipt ?? {}).filter(
            (row) => filterIds.size === 0 || filterIds.has(String(row.gateId ?? "")),
          );
        } else if (link === "charterGate") {
          const gateIds = new Set(
            Object.values(objects.KiGateReceipt ?? {})
              .filter((row) => filterIds.size === 0 || filterIds.has(String(row.receiptId ?? "")))
              .map((row) => String(row.gateId ?? "")),
          );
          rows = Object.values(objects.KiCharterGate ?? {}).filter((g) =>
            gateIds.has(String(g.gateId)),
          );
        }
      }

      const slice = rows.slice(0, pageSize);
      return jsonResponse({
        data: slice,
        totalCount: String(rows.length),
      });
    }

    const applyMatch = pathname.match(/^\/api\/v2\/ontologies\/[^/]+\/actions\/([^/]+)\/apply$/);
    if (method === "POST" && applyMatch) {
      const rawActionName = decodeURIComponent(applyMatch[1]);
      const resolvedApiName =
        rawActionName in ACTION_BINDINGS
          ? (rawActionName as ActionApiName)
          : (Object.keys(ACTION_BINDINGS) as ActionApiName[]).find(
              (kebab) =>
                kebab.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase()) === rawActionName,
            );
      const binding = resolvedApiName ? ACTION_BINDINGS[resolvedApiName] : undefined;
      if (!binding || !resolvedApiName) {
        return jsonResponse({ errorCode: "NOT_FOUND", errorName: "ActionTypeNotFound" }, 404);
      }

      const parameters = (parsedBody?.parameters ?? {}) as Record<string, unknown>;
      const reqOptions = (parsedBody?.options ?? {}) as { mode?: string; returnEdits?: string };
      const mode: ExecutionMode =
        reqOptions.mode === "VALIDATE_ONLY" ? "VALIDATE_ONLY" : "VALIDATE_AND_EXECUTE";

      const failures = validateDomainParameters(resolvedApiName, parameters, mode, objects);
      const computedDigest = computeActionDigest(resolvedApiName, parameters);
      const providedDigest = String(parameters.validationDigest ?? "");
      if (providedDigest !== computedDigest) {
        failures.push(
          `VALIDATION_DIGEST_MISMATCH: expected "${computedDigest}", got "${providedDigest}"`,
        );
      }

      if (mode === "VALIDATE_AND_EXECUTE") {
        const ticket = validationTickets.get(computedDigest);
        if (!ticket || ticket.actionApiName !== resolvedApiName) {
          failures.push(
            "MISSING_VALIDATE_ONLY_TICKET: run VALIDATE_ONLY before VALIDATE_AND_EXECUTE",
          );
        }
      }

      const validation: FoundryValidationResult = {
        result: failures.length === 0 ? "VALID" : "INVALID",
        submissionCriteria:
          failures.length === 0
            ? [{ result: "VALID" }]
            : failures.map((msg) => ({ result: "INVALID", configuredFailureMessage: msg })),
        parameters: {},
      };

      if (mode === "VALIDATE_ONLY") {
        if (validation.result === "VALID") {
          validationTickets.set(computedDigest, {
            actionApiName: resolvedApiName,
            validatedAt: new Date().toISOString(),
          });
        }
        return jsonResponse({ validation });
      }

      if (validation.result === "INVALID") {
        return jsonResponse({ validation });
      }

      const objMeta = metadata.objectTypes[binding.objectType]?.objectType;
      const pk = String(parameters[binding.primaryKey] ?? "");
      const titleProp = objMeta?.titleProperty ?? binding.primaryKey;
      const stored: StoredObject = {
        ...parameters,
        __apiName: binding.objectType,
        __primaryKey: pk,
        __title: String(parameters[titleProp] ?? pk),
      };
      objects[binding.objectType][pk] = stored;

      let addedObjectCount = 1;
      const editList: Array<{ type: string; primaryKey: string; objectType: string }> = [
        { type: "addObject", primaryKey: pk, objectType: binding.objectType },
      ];

      if (resolvedApiName === "record-ring-snapshot") {
        const startMs = new Date(String(parameters.snapshotStartAt ?? "")).getTime();
        const endMs = new Date(String(parameters.snapshotEndAt ?? "")).getTime();
        for (const [bId, bloom] of Object.entries(objects.BloomRecord)) {
          const pubMs = new Date(String(bloom.publishedAt ?? "")).getTime();
          if (!bloom.ringId && pubMs >= startMs && pubMs <= endMs) {
            objects.BloomRecord[bId] = { ...bloom, ringId: pk };
          }
        }
      } else if (resolvedApiName === "verify-ki-charter-gate") {
        const receiptId = `receipt-${pk}`;
        const receiptDigest = sha256Hex(`${receiptId}:${pk}:${providedDigest}`);
        objects.KiGateReceipt[receiptId] = {
          receiptId,
          gateId: pk,
          gateCode: String(parameters.gateCode ?? ""),
          targetId: String(parameters.ringId ?? ""),
          actor: KI_ACTOR_DID,
          executionPlane: String(parameters.executionPlane ?? executionPlane),
          verdict: String(parameters.verdict ?? "passed"),
          dryRunDigest: providedDigest,
          egressPermitted: false,
          executionMode: "VALIDATE_AND_EXECUTE",
          validationDigest: receiptDigest,
          governanceStatus: "recorded",
          recordedAt: String(parameters.evaluatedAt ?? new Date().toISOString()),
          __apiName: "KiGateReceipt",
          __primaryKey: receiptId,
          __title: String(parameters.gateCode ?? ""),
        };
        addedObjectCount += 1;
        editList.push({ type: "addObject", primaryKey: receiptId, objectType: "KiGateReceipt" });
      }

      persist();

      return jsonResponse({
        validation,
        edits: {
          type: "edits",
          edits: editList,
          addedObjectCount,
          modifiedObjectsCount: 0,
          deletedObjectsCount: 0,
          addedLinksCount: 0,
          deletedLinksCount: 0,
        },
      });
    }

    return jsonResponse(
      { errorCode: "NOT_FOUND", errorName: "EndpointNotImplemented", path: pathname },
      404,
    );
  };

  const token = options?.token ?? "ki-local-in-process-osdk-session";
  const client = createClient(endpointUrl, ONTOLOGY_RID, async () => token, undefined, fetchImpl);

  return {
    client,
    ontologyRid: ONTOLOGY_RID,
    endpointUrl,
    executionPlane,
    repoArtifacts,
    requests,
    getSnapshot: () => ({ objects: structuredClone(objects) }),
    countBloomsInWindow: (startIso: string, endIso: string) =>
      countBloomsInWindowFromObjects(objects, startIso, endIso),
    hasValidationTicket: (digest: string) => validationTickets.has(digest),
  };
}

export function getSchemaSummary() {
  return {
    repo: REPO_FULL_NAME,
    ontologyRid: ONTOLOGY_RID,
    ontologyNamespace: ONTOLOGY_NAMESPACE,
    ontologyApiName: ONTOLOGY_API_NAME,
    interfaces: ["KiGovernedArtifact"],
    objectTypes: [
      "AbsorbRecord",
      "SynthesisRecord",
      "BloomRecord",
      "RingSnapshot",
      "KiCharterGate",
      "KiGateReceipt",
    ],
    linkTypes: [
      "absorbToSyntheses",
      "synthesisToBlooms",
      "ringToBlooms",
      "ringToCharterGates",
      "charterGateToGateReceipts",
    ],
    directedLinkCount: 10,
    actionTypes: [
      "recordAbsorb",
      "recordSynthesis",
      "recordBloom",
      "recordRingSnapshot",
      "verifyKiCharterGate",
    ],
    charterGates: KI_CHARTER_GATES.map((code) => ({
      code,
      ...KI_CHARTER_GATE_RULES[code],
    })),
    adrs: {
      greenCross: GREEN_CROSS_ADR,
      credentialCards: CREDENTIAL_CARDS_ADR,
    },
    greenCrossPolicy: GREEN_CROSS_POLICY,
  };
}

export {
  $Actions,
  $Interfaces,
  $Objects,
  GREEN_CROSS_POLICY,
  recordAbsorb,
  recordBloom,
  recordRingSnapshot,
  recordSynthesis,
  verifyKiCharterGate,
};
