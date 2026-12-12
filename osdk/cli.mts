import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  GREEN_CROSS_POLICY,
  KI_CHARTER_GATES,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import {
  $Objects,
  createKiOsdkRuntime,
  getSchemaSummary,
  verifyDomainVascularParity,
} from "./runtime.mts";

function parseArgs(argv: readonly string[]): {
  command: string;
  flags: Record<string, string | boolean>;
} {
  const [command = "validate", ...rest] = argv;
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < rest.length; i += 1) {
    const token = rest[i];
    if (token.startsWith("--")) {
      const key = token.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith("--")) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    }
  }
  return { command, flags };
}

export async function runValidate() {
  const runtime = createKiOsdkRuntime();
  const artifacts = runtime.repoArtifacts;

  const absorbs = await runtime.client($Objects.AbsorbRecord).fetchPage({ $pageSize: 50 });
  const syntheses = await runtime.client($Objects.SynthesisRecord).fetchPage({ $pageSize: 50 });
  const blooms = await runtime.client($Objects.BloomRecord).fetchPage({ $pageSize: 50 });
  const rings = await runtime.client($Objects.RingSnapshot).fetchPage({ $pageSize: 50 });
  const gates = await runtime.client($Objects.KiCharterGate).fetchPage({ $pageSize: 50 });
  const receipts = await runtime.client($Objects.KiGateReceipt).fetchPage({ $pageSize: 50 });

  const seedRing = rings.data[0];
  const linkedGates = seedRing
    ? await runtime
        .client($Objects.RingSnapshot)
        .where({ ringId: { $eq: seedRing.ringId } })
        .pivotTo("charterGates")
        .fetchPage({ $pageSize: 50 })
    : { data: [] };

  const allGatesPassed =
    linkedGates.data.length === KI_CHARTER_GATES.length &&
    linkedGates.data.every((g) => g.verdict === "passed" && g.egressPermitted === false);

  const parityCheck = await verifyDomainVascularParity(artifacts.repoRoot);
  const domainParityOk = parityCheck.distAvailable ? parityCheck.parity : false;

  const ok =
    artifacts.errors.length === 0 &&
    absorbs.data.length >= 2 &&
    syntheses.data.length >= 1 &&
    blooms.data.length >= 1 &&
    rings.data.length >= 1 &&
    gates.data.length === KI_CHARTER_GATES.length &&
    receipts.data.length === KI_CHARTER_GATES.length &&
    allGatesPassed &&
    domainParityOk;

  return {
    ok,
    command: "validate",
    executionPlane: runtime.executionPlane,
    schema: getSchemaSummary(),
    counts: {
      absorbRecords: absorbs.data.length,
      synthesisRecords: syntheses.data.length,
      bloomRecords: blooms.data.length,
      ringSnapshots: rings.data.length,
      kiCharterGates: gates.data.length,
      kiGateReceipts: receipts.data.length,
    },
    domainParity: {
      distAvailable: parityCheck.distAvailable,
      parity: domainParityOk,
      snapshotCount: parityCheck.snapshotCount,
      checks: parityCheck.checks,
    },
    guardrails: {
      greenCrossAdr: GREEN_CROSS_ADR,
      egressPermitted: false,
      credentialCardsAdr: CREDENTIAL_CARDS_ADR,
      credentialStoragePlane: GREEN_CROSS_POLICY.credentialStoragePlane,
      reservedYataversePort: RESERVED_YATAVERSE_PORT,
      port8788Touched: false,
    },
    repoInvariants: {
      readmeEdnValid: artifacts.readmeEdnValid,
      kotodamaValid: artifacts.kotodamaValid,
      vendorPinsValid: artifacts.vendorPinsValid,
      vendorPinCount: artifacts.vendorPinCount,
      strictCspValid: artifacts.strictCspValid,
      hostInfoNoIpcValid: artifacts.hostInfoNoIpcValid,
      tauriReadOnlyCapValid: artifacts.tauriReadOnlyCapValid,
      collectionsValid: artifacts.collectionsValid,
      pnpmOnlyValid: artifacts.pnpmOnlyValid,
      allCharterGatesPassed: allGatesPassed,
    },
    sdkManifest: artifacts.sdkManifest,
    errors: artifacts.errors,
  };
}

export async function runInspect() {
  const runtime = createKiOsdkRuntime();
  const snapshot = runtime.getSnapshot();
  const absorbs = Object.values(snapshot.objects.AbsorbRecord).map((a) => ({
    absorbId: a.absorbId,
    sourceVertexId: a.sourceVertexId,
    inputKind: a.inputKind,
  }));
  const syntheses = Object.values(snapshot.objects.SynthesisRecord).map((s) => ({
    artifactId: s.artifactId,
    absorbId: s.absorbId,
    confidencePermille: s.confidencePermille,
  }));
  const blooms = Object.values(snapshot.objects.BloomRecord).map((b) => ({
    bloomId: b.bloomId,
    artifactId: b.artifactId,
    ringId: b.ringId,
  }));
  const rings = Object.values(snapshot.objects.RingSnapshot).map((r) => ({
    ringId: r.ringId,
    period: r.period,
    snapshotCount: r.snapshotCount,
  }));
  const gates = Object.values(snapshot.objects.KiCharterGate).map((g) => ({
    gateCode: g.gateCode,
    verdict: g.verdict,
    adrReference: g.adrReference,
  }));

  return {
    ok: runtime.repoArtifacts.errors.length === 0,
    command: "inspect",
    executionPlane: runtime.executionPlane,
    ontology: getSchemaSummary(),
    vascular: {
      absorbCount: absorbs.length,
      synthesisCount: syntheses.length,
      bloomCount: blooms.length,
      ringCount: rings.length,
      absorbs,
      syntheses,
      blooms,
      rings,
    },
    charterGates: gates,
    sdkManifest: runtime.repoArtifacts.sdkManifest,
  };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { command } = parseArgs(process.argv.slice(2));
  let output: Record<string, unknown>;
  if (command === "validate") {
    output = await runValidate();
  } else if (command === "inspect") {
    output = await runInspect();
  } else {
    console.error(`Unknown command: ${command}. Expected validate | inspect`);
    process.exit(1);
  }
  console.log(JSON.stringify(output, null, 2));
  if (output.ok !== true) {
    process.exit(1);
  }
}
