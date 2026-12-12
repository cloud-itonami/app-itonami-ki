export const REPO_FULL_NAME = "cloud-itonami/app-itonami-ki" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-ki-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.ki" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiKi" as const;
export const ONTOLOGY_DISPLAY_NAME = "Ki Vascular Synthesis Ontology" as const;

export const KI_ACTOR_DID = "did:web:ki.itonami.cloud" as const;
export const KI_ACTOR_ID = "ki" as const;
export const KI_ACTOR_NANOID = "k1k1b001" as const;
export const KI_ACTOR_GLYPH = "木" as const;
export const KI_APP_ID = "cloud.itonami.ki" as const;
export const KI_STORE_ID = "network.itonami.ki" as const;
export const KI_STORAGE_KEY = "itonami.ki.v1" as const;

export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const GREEN_CROSS_POLICY = {
  adr: GREEN_CROSS_ADR,
  credentialCardsAdr: CREDENTIAL_CARDS_ADR,
  failClosed: true,
  egressPermittedByDefault: false,
  zeroUnreviewedFallback: true,
  credentialStoragePlane: "host-or-vm-keystore-only",
  credentialsNeverInPromptsOrLogs: true,
  reservedYataversePort: RESERVED_YATAVERSE_PORT,
  port8788Touched: false,
  allowedOrgs: ["kotoba-lang", "com-junkawasaki", "cloud-itonami", "network-awai"] as const,
  excludedOrgs: ["mithril-lang"] as const,
  excludedRepos: ["kotoba-lang/hikari-baito-ludo"] as const,
} as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const EXECUTION_PLANES = ["awai-vm-linux", "21mbp-node24"] as const;
export type ExecutionPlane = (typeof EXECUTION_PLANES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const ABSORB_INPUT_KINDS = ["fixation", "ferment", "transfer"] as const;
export type AbsorbInputKind = (typeof ABSORB_INPUT_KINDS)[number];

export const GATE_VERDICTS = ["passed", "rejected"] as const;
export type GateVerdict = (typeof GATE_VERDICTS)[number];

export const KI_CHARTER_GATES = ["KI1", "KI2", "KI3", "KI4", "KI5", "KI6", "KI7"] as const;
export type KiCharterGateCode = (typeof KI_CHARTER_GATES)[number];

export const KI_CHARTER_GATE_RULES: Record<
  KiCharterGateCode,
  {
    readonly title: string;
    readonly adr: string;
    readonly invariant: string;
  }
> = {
  KI1: {
    title: "Absorb Input Validation & Idempotent Registration",
    adr: "ADR-2605203000",
    invariant:
      "Every AbsorbRecord requires non-empty absorbId, sourceVertexId, content, and valid inputKind ('fixation' | 'ferment' | 'transfer') with idempotent alreadyExists parity.",
  },
  KI2: {
    title: "Causal Vascular Stage Ordering (absorb -> synthesize -> bloom)",
    adr: "ADR-2605203000",
    invariant:
      "SynthesisRecord requires an existing upstream AbsorbRecord and BloomRecord requires an existing upstream SynthesisRecord; missing upstream references fail closed.",
  },
  KI3: {
    title: "Integer Permille Confidence Bounds (AT Lexicon No-Float Compliance)",
    adr: "ADR-2605203000",
    invariant:
      "SynthesisRecord confidencePermille must be an integer in [0, 1000] (no floating-point values permitted under AT Lexicon integer schema).",
  },
  KI4: {
    title: "Deterministic Vascular Domain Parity",
    adr: "AWAI-3079",
    invariant:
      "OSDK vascular records and RingSnapshot counts verify parity directly against src/domain/index.ts (absorb, synthesize, bloom, ring, mapRoute, getStatus).",
  },
  KI5: {
    title: "Green-Cross Security Zero-Egress & Strict CSP Boundary",
    adr: GREEN_CROSS_ADR,
    invariant:
      "Fail-closed ADR-2608130100 policy: egressPermitted=false, descriptor operations: [] and workers: [], strict CSP, static host-info.js without IPC, and read-only allow-awai-host-info capability.",
  },
  KI6: {
    title: "Credential Cards Keystore Isolation",
    adr: CREDENTIAL_CARDS_ADR,
    invariant:
      "ADR-0093 keystore-only policy: secrets and tokens never appear in OSDK object properties, action parameters, prompts, or receipts.",
  },
  KI7: {
    title: "Control-Plane Hygiene, Port 8788 Isolation & Deterministic SDK Manifest",
    adr: "AWAI-4352",
    invariant:
      "Reserved Yataverse port 8788 is never contacted or bound (port8788Touched=false), *.gftd.*/excluded orgs fail closed, zero .sh/.mjs with pnpm@10.17.1, and deterministic SDK manifest parity.",
  },
};

export const KI_EXPECTED_COLLECTIONS = [
  "cloud.itonami.ki.absorb",
  "cloud.itonami.ki.synthesis",
  "cloud.itonami.ki.bloom",
  "cloud.itonami.ki.ring",
  "cloud.itonami.ki.route",
] as const;

export const KI_EXPECTED_CSP_PREFIX =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src ipc: http://ipc.localhost" as const;
