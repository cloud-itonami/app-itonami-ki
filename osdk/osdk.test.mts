import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, it } from "node:test";
import {
  CREDENTIAL_CARDS_ADR,
  GREEN_CROSS_ADR,
  KI_CHARTER_GATES,
  KI_STORAGE_KEY,
  ONTOLOGY_API_NAME,
  ONTOLOGY_NAMESPACE,
  ONTOLOGY_RID,
  RESERVED_YATAVERSE_PORT,
} from "./constants.mts";
import { runInspect, runValidate } from "./cli.mts";
import {
  $Objects,
  absorbDid,
  absorbRkey,
  assertSafeEndpoint,
  bloomDid,
  bloomRkey,
  computeActionDigest,
  createKiOsdkRuntime,
  getSchemaSummary,
  recordAbsorb,
  recordBloom,
  recordRingSnapshot,
  recordSynthesis,
  ringDid,
  ringRkey,
  synthesisDid,
  synthesisRkey,
  verifyDomainVascularParity,
  verifyKiCharterGate,
} from "./runtime.mts";

const osdkDir = import.meta.dirname;
const repoRoot = resolve(osdkDir, "..");

describe("Ki Palantir OSDK Ontology & Runtime", () => {
  it("matches generated ontology metadata and deterministic SDK manifest", () => {
    const manifest = JSON.parse(readFileSync(join(osdkDir, "sdk-manifest.json"), "utf8")) as {
      ontologyRid: string;
      ontologyApiName: string;
      ontologySha256: string;
      ontologyMetadataSha256: string;
      sdkTreeSha256: string;
      sdkSha256: string;
      fileCount: number;
      files: Array<{ path: string; sha256: string }>;
    };
    const schema = getSchemaSummary();

    assert.equal(manifest.ontologyRid, ONTOLOGY_RID);
    assert.equal(manifest.ontologyApiName, ONTOLOGY_API_NAME);
    assert.equal(schema.ontologyNamespace, ONTOLOGY_NAMESPACE);
    assert.equal(manifest.fileCount, manifest.files.length);
    assert.equal(manifest.fileCount, 19);
    assert.match(manifest.ontologySha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkTreeSha256, /^[0-9a-f]{64}$/);
    assert.match(manifest.sdkSha256, /^[0-9a-f]{64}$/);

    assert.equal(schema.interfaces.length, 1);
    assert.deepEqual(schema.interfaces, ["KiGovernedArtifact"]);
    assert.equal(schema.objectTypes.length, 6);
    assert.equal(schema.linkTypes.length, 5);
    assert.equal(schema.directedLinkCount, 10);
    assert.equal(schema.actionTypes.length, 5);
    assert.equal(schema.charterGates.length, 7);
    assert.equal(schema.adrs.greenCross, GREEN_CROSS_ADR);
    assert.equal(schema.adrs.credentialCards, CREDENTIAL_CARDS_ADR);
    assert.equal(schema.greenCrossPolicy.reservedYataversePort, RESERVED_YATAVERSE_PORT);
    assert.equal(schema.greenCrossPolicy.port8788Touched, false);
  });

  it("loads seeded vascular objects and traverses all 5 OSDK links via pivotTo", async () => {
    const runtime = createKiOsdkRuntime({ repoRoot });
    assert.equal(runtime.repoArtifacts.errors.length, 0);

    const absorbs = await runtime.client($Objects.AbsorbRecord).fetchPage({ $pageSize: 20 });
    assert.equal(absorbs.data.length, 2);

    // 1. AbsorbRecord -> SynthesisRecord (syntheses)
    const synthesesFromAbsorb = await runtime
      .client($Objects.AbsorbRecord)
      .where({ absorbId: { $eq: "absorb-ki-seed-001" } })
      .pivotTo("syntheses")
      .fetchPage({ $pageSize: 20 });
    assert.equal(synthesesFromAbsorb.data.length, 1);
    assert.equal(synthesesFromAbsorb.data[0].artifactId, "syn-ki-seed-001");
    assert.equal(synthesesFromAbsorb.data[0].confidencePermille, 920);

    // 2. SynthesisRecord -> BloomRecord (blooms)
    const bloomsFromSynth = await runtime
      .client($Objects.SynthesisRecord)
      .where({ artifactId: { $eq: "syn-ki-seed-001" } })
      .pivotTo("blooms")
      .fetchPage({ $pageSize: 20 });
    assert.equal(bloomsFromSynth.data.length, 1);
    assert.equal(bloomsFromSynth.data[0].bloomId, "bloom-ki-seed-001");

    // 3. RingSnapshot -> BloomRecord (blooms)
    const bloomsFromRing = await runtime
      .client($Objects.RingSnapshot)
      .where({ ringId: { $eq: "ring-ki-seed-001" } })
      .pivotTo("blooms")
      .fetchPage({ $pageSize: 20 });
    assert.equal(bloomsFromRing.data.length, 1);
    assert.equal(bloomsFromRing.data[0].bloomId, "bloom-ki-seed-001");

    // 4. RingSnapshot -> KiCharterGate (charterGates)
    const linkedGates = await runtime
      .client($Objects.RingSnapshot)
      .where({ ringId: { $eq: "ring-ki-seed-001" } })
      .pivotTo("charterGates")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedGates.data.length, KI_CHARTER_GATES.length);

    // 5. KiCharterGate -> KiGateReceipt (gateReceipts)
    const linkedReceipts = await runtime
      .client($Objects.KiCharterGate)
      .where({ gateId: { $eq: "gate-ki-ki1" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 20 });
    assert.equal(linkedReceipts.data.length, 1);
  });

  it("executes VALIDATE_ONLY -> VALIDATE_AND_EXECUTE across all 5 actions with KI1-KI4 parity", async () => {
    const runtime = createKiOsdkRuntime({ repoRoot });
    const now = "2026-12-12T06:00:00.000Z";
    const windowStart = "2026-12-12T05:00:00.000Z";
    const windowEnd = "2026-12-12T07:00:00.000Z";

    // 1. recordAbsorb
    const absId = "abs-cycle49-01";
    const absDidVal = absorbDid(absId);
    const absRkeyVal = absorbRkey(absId);
    const absCore = {
      absorbId: absId,
      absorbDid: absDidVal,
      absorbUri: `at://${absDidVal}/cloud.itonami.ki.absorb/${absRkeyVal}`,
      absorbRkey: absRkeyVal,
      sourceVertexId: "koke-vertex-49",
      inputKind: "fixation" as const,
      content: "Cycle 49 vascular fixation signal",
      localOnlyStorageKey: KI_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      absorbedAt: now,
      createdAt: now,
    };
    const absDigest = computeActionDigest("record-absorb", absCore);
    const absVal = await runtime
      .client(recordAbsorb)
      .applyAction(
        { ...absCore, executionMode: "VALIDATE_ONLY", validationDigest: absDigest },
        { $validateOnly: true },
      );
    assert.equal(absVal.result, "VALID");
    assert.equal(runtime.hasValidationTicket(absDigest), true);

    await runtime
      .client(recordAbsorb)
      .applyAction(
        { ...absCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: absDigest },
        { $returnEdits: true },
      );

    // 2. recordSynthesis (linked to abs-cycle49-01)
    const synId = "syn-cycle49-01";
    const synDidVal = synthesisDid(synId);
    const synRkeyVal = synthesisRkey(synId);
    const synCore = {
      artifactId: synId,
      synthesisDid: synDidVal,
      synthesizeUri: `at://${synDidVal}/cloud.itonami.ki.synthesis/${synRkeyVal}`,
      synthesisRkey: synRkeyVal,
      absorbId: absId,
      synthesis: "Cycle 49 synthesized knowledge artifact",
      confidencePermille: 875,
      model: "local-manual-record",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      synthesizedAt: now,
      createdAt: now,
    };
    const synDigest = computeActionDigest("record-synthesis", synCore);
    const synVal = await runtime
      .client(recordSynthesis)
      .applyAction(
        { ...synCore, executionMode: "VALIDATE_ONLY", validationDigest: synDigest },
        { $validateOnly: true },
      );
    assert.equal(synVal.result, "VALID");

    await runtime
      .client(recordSynthesis)
      .applyAction(
        { ...synCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: synDigest },
        { $returnEdits: true },
      );

    // 3. recordBloom (linked to syn-cycle49-01, un-ringed initially)
    const blmId = "bloom-cycle49-01";
    const blmDidVal = bloomDid(blmId);
    const blmRkeyVal = bloomRkey(blmId);
    const blmCore = {
      bloomId: blmId,
      bloomDid: blmDidVal,
      bloomUri: `at://${blmDidVal}/cloud.itonami.ki.bloom/${blmRkeyVal}`,
      bloomRkey: blmRkeyVal,
      artifactId: synId,
      ringId: "",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      publishedAt: now,
      createdAt: now,
    };
    const blmDigest = computeActionDigest("record-bloom", blmCore);
    const blmVal = await runtime
      .client(recordBloom)
      .applyAction(
        { ...blmCore, executionMode: "VALIDATE_ONLY", validationDigest: blmDigest },
        { $validateOnly: true },
      );
    assert.equal(blmVal.result, "VALID");

    await runtime
      .client(recordBloom)
      .applyAction(
        { ...blmCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: blmDigest },
        { $returnEdits: true },
      );

    // 4. recordRingSnapshot over [windowStart, windowEnd] capturing bloom-cycle49-01
    const expectedCount = runtime.countBloomsInWindow(windowStart, windowEnd);
    assert.equal(expectedCount, 1);

    const parityCheck = await verifyDomainVascularParity(repoRoot);
    assert.equal(parityCheck.distAvailable, true);
    assert.equal(parityCheck.parity, true);

    const rngId = "ring-cycle49-01";
    const rngDidVal = ringDid(rngId);
    const rngRkeyVal = ringRkey(rngId);
    const rngCore = {
      ringId: rngId,
      ringDid: rngDidVal,
      ringUri: `at://${rngDidVal}/cloud.itonami.ki.ring/${rngRkeyVal}`,
      ringRkey: rngRkeyVal,
      period: "PT2H",
      snapshotCount: expectedCount,
      snapshotStartAt: windowStart,
      snapshotEndAt: windowEnd,
      domainParityVerified: true,
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      createdAt: windowEnd,
    };
    const rngDigest = computeActionDigest("record-ring-snapshot", rngCore);
    const rngVal = await runtime
      .client(recordRingSnapshot)
      .applyAction(
        { ...rngCore, executionMode: "VALIDATE_ONLY", validationDigest: rngDigest },
        { $validateOnly: true },
      );
    assert.equal(rngVal.result, "VALID");

    await runtime
      .client(recordRingSnapshot)
      .applyAction(
        { ...rngCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: rngDigest },
        { $returnEdits: true },
      );

    // Verify ring captured the un-ringed bloom via link traversal
    const ringBlooms = await runtime
      .client($Objects.RingSnapshot)
      .where({ ringId: { $eq: rngId } })
      .pivotTo("blooms")
      .fetchPage({ $pageSize: 10 });
    assert.equal(ringBlooms.data.length, 1);
    assert.equal(ringBlooms.data[0].bloomId, blmId);

    // 5. verifyKiCharterGate (emits linked KiGateReceipt)
    const gateCore = {
      gateId: "gate-cycle49-ki4",
      ringId: rngId,
      gateCode: "KI4" as const,
      gateTitle: "Deterministic Vascular Domain Parity",
      adrReference: "AWAI-3079",
      invariantSummary:
        "Verified 4-stage vascular pipeline and RingSnapshot count=1 match src/domain/index.ts.",
      verdict: "passed" as const,
      failureReason: "",
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      evaluatedAt: windowEnd,
    };
    const gateDigest = computeActionDigest("verify-ki-charter-gate", gateCore);
    const gateVal = await runtime
      .client(verifyKiCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_ONLY", validationDigest: gateDigest },
        { $validateOnly: true },
      );
    assert.equal(gateVal.result, "VALID");
    await runtime
      .client(verifyKiCharterGate)
      .applyAction(
        { ...gateCore, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: gateDigest },
        { $returnEdits: true },
      );

    const emittedReceipts = await runtime
      .client($Objects.KiCharterGate)
      .where({ gateId: { $eq: "gate-cycle49-ki4" } })
      .pivotTo("gateReceipts")
      .fetchPage({ $pageSize: 10 });
    assert.equal(emittedReceipts.data.length, 1);
    assert.equal(emittedReceipts.data[0].dryRunDigest, gateDigest);
  });

  it("fails closed when VALIDATE_AND_EXECUTE skips VALIDATE_ONLY admission", async () => {
    const runtime = createKiOsdkRuntime({ repoRoot });
    const now = "2026-12-12T02:00:00.000Z";
    const absId = "abs-skip-validate";
    const core = {
      absorbId: absId,
      absorbDid: absorbDid(absId),
      absorbUri: `at://${absorbDid(absId)}/cloud.itonami.ki.absorb/${absorbRkey(absId)}`,
      absorbRkey: absorbRkey(absId),
      sourceVertexId: "koke-vertex-01",
      inputKind: "transfer" as const,
      content: "Should fail without ticket",
      localOnlyStorageKey: KI_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      absorbedAt: now,
      createdAt: now,
    };
    const digest = computeActionDigest("record-absorb", core);
    await assert.rejects(
      async () =>
        runtime
          .client(recordAbsorb)
          .applyAction(
            { ...core, executionMode: "VALIDATE_AND_EXECUTE", validationDigest: digest },
            { $returnEdits: true },
          ),
      /ActionValidationError|INVALID|MISSING_VALIDATE_ONLY_TICKET/i,
    );
    assert.equal(runtime.getSnapshot().objects.AbsorbRecord[absId], undefined);
  });

  it("enforces KI1 (inputKind/duplicate), KI2 (causal ordering), KI3 (permille 0..1000), KI4 (ring count parity) fail-closed", async () => {
    const runtime = createKiOsdkRuntime({ repoRoot });
    const now = "2026-12-12T03:00:00.000Z";

    // KI1: duplicate absorbId rejected
    const dupAbsId = "absorb-ki-seed-001";
    const dupCore = {
      absorbId: dupAbsId,
      absorbDid: absorbDid(dupAbsId),
      absorbUri: `at://${absorbDid(dupAbsId)}/cloud.itonami.ki.absorb/${absorbRkey(dupAbsId)}`,
      absorbRkey: absorbRkey(dupAbsId),
      sourceVertexId: "koke-vertex-01",
      inputKind: "fixation" as const,
      content: "Duplicate absorb",
      localOnlyStorageKey: KI_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      absorbedAt: now,
      createdAt: now,
    };
    const dupVal = await runtime
      .client(recordAbsorb)
      .applyAction(
        {
          ...dupCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-absorb", dupCore),
        },
        { $validateOnly: true },
      );
    assert.equal(dupVal.result, "INVALID");
    assert.ok(
      dupVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI1_ABSORB_ALREADY_EXISTS"),
      ),
    );

    // KI2 + KI3: missing upstream absorb AND out-of-range confidencePermille rejected
    const badSynId = "syn-bad-upstream-and-conf";
    const badSynCore = {
      artifactId: badSynId,
      synthesisDid: synthesisDid(badSynId),
      synthesizeUri: `at://${synthesisDid(badSynId)}/cloud.itonami.ki.synthesis/${synthesisRkey(badSynId)}`,
      synthesisRkey: synthesisRkey(badSynId),
      absorbId: "nonexistent-absorb-999",
      synthesis: "Invalid synthesis",
      confidencePermille: 1200,
      model: "local-manual-record",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      synthesizedAt: now,
      createdAt: now,
    };
    const badSynVal = await runtime
      .client(recordSynthesis)
      .applyAction(
        {
          ...badSynCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-synthesis", badSynCore),
        },
        { $validateOnly: true },
      );
    assert.equal(badSynVal.result, "INVALID");
    assert.ok(
      badSynVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI2_UPSTREAM_ABSORB_NOT_FOUND"),
      ),
    );
    assert.ok(
      badSynVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI3_CONFIDENCE_PERMILLE_OUT_OF_RANGE"),
      ),
    );

    // KI3: float confidence rejected (AT Lexicon no-float compliance)
    const floatSynId = "syn-float-conf";
    const floatSynCore = {
      artifactId: floatSynId,
      synthesisDid: synthesisDid(floatSynId),
      synthesizeUri: `at://${synthesisDid(floatSynId)}/cloud.itonami.ki.synthesis/${synthesisRkey(floatSynId)}`,
      synthesisRkey: synthesisRkey(floatSynId),
      absorbId: "absorb-ki-seed-001",
      synthesis: "Float confidence rejected",
      confidencePermille: 0.95,
      model: "local-manual-record",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      synthesizedAt: now,
      createdAt: now,
    };
    const floatSynVal = await runtime
      .client(recordSynthesis)
      .applyAction(
        {
          ...floatSynCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-synthesis", floatSynCore),
        },
        { $validateOnly: true },
      );
    assert.equal(floatSynVal.result, "INVALID");
    assert.ok(
      floatSynVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI3_CONFIDENCE_PERMILLE_MUST_BE_INTEGER"),
      ),
    );

    // KI2: bloom without upstream synthesis rejected
    const badBloomId = "bloom-missing-syn";
    const badBloomCore = {
      bloomId: badBloomId,
      bloomDid: bloomDid(badBloomId),
      bloomUri: `at://${bloomDid(badBloomId)}/cloud.itonami.ki.bloom/${bloomRkey(badBloomId)}`,
      bloomRkey: bloomRkey(badBloomId),
      artifactId: "nonexistent-syn-999",
      ringId: "",
      egressPermitted: false,
      governanceStatus: "recorded" as const,
      publishedAt: now,
      createdAt: now,
    };
    const badBloomVal = await runtime
      .client(recordBloom)
      .applyAction(
        {
          ...badBloomCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-bloom", badBloomCore),
        },
        { $validateOnly: true },
      );
    assert.equal(badBloomVal.result, "INVALID");
    assert.ok(
      badBloomVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI2_UPSTREAM_SYNTHESIS_NOT_FOUND"),
      ),
    );

    // KI4: forged ring snapshotCount rejected
    const forgedRingId = "ring-forged-count";
    const forgedRingCore = {
      ringId: forgedRingId,
      ringDid: ringDid(forgedRingId),
      ringUri: `at://${ringDid(forgedRingId)}/cloud.itonami.ki.ring/${ringRkey(forgedRingId)}`,
      ringRkey: ringRkey(forgedRingId),
      period: "P7D",
      snapshotCount: 99,
      snapshotStartAt: "2026-12-05T00:00:00.000Z",
      snapshotEndAt: "2026-12-12T00:00:00.000Z",
      domainParityVerified: true,
      executionPlane: "awai-vm-linux" as const,
      egressPermitted: false,
      governanceStatus: "passed" as const,
      createdAt: now,
    };
    const forgedRingVal = await runtime
      .client(recordRingSnapshot)
      .applyAction(
        {
          ...forgedRingCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-ring-snapshot", forgedRingCore),
        },
        { $validateOnly: true },
      );
    assert.equal(forgedRingVal.result, "INVALID");
    assert.ok(
      forgedRingVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI4_RING_SNAPSHOT_COUNT_MISMATCH"),
      ),
    );
  });

  it("enforces KI5 (ADR-2608130100 egress), KI6 (ADR-0093 secrets), and KI7 (Port 8788 / scope) fail-closed", async () => {
    assert.throws(() => assertSafeEndpoint("http://127.0.0.1:8788"), /PORT_8788_ISOLATION_VIOLATION/);
    assert.throws(() => assertSafeEndpoint("http://localhost:8788"), /PORT_8788_ISOLATION_VIOLATION/);
    assert.throws(
      () => assertSafeEndpoint("http://host.lima.internal:8788"),
      /PORT_8788_ISOLATION_VIOLATION/,
    );
    assert.throws(() => assertSafeEndpoint("https://api.gftd.co.jp"), /SCOPE_VIOLATION_GFTD_HOST/);
    assert.throws(
      () => assertSafeEndpoint("https://external.example.com"),
      /ADR_2608130100_EGRESS_DENIED/,
    );

    const runtime = createKiOsdkRuntime({ repoRoot });
    const now = "2026-12-12T04:00:00.000Z";

    // KI5: egressPermitted=true rejected
    const egressAbsId = "abs-egress-blocked";
    const egressCore = {
      absorbId: egressAbsId,
      absorbDid: absorbDid(egressAbsId),
      absorbUri: `at://${absorbDid(egressAbsId)}/cloud.itonami.ki.absorb/${absorbRkey(egressAbsId)}`,
      absorbRkey: absorbRkey(egressAbsId),
      sourceVertexId: "koke-vertex-01",
      inputKind: "fixation" as const,
      content: "Egress forbidden",
      localOnlyStorageKey: KI_STORAGE_KEY,
      egressPermitted: true,
      governanceStatus: "admitted" as const,
      absorbedAt: now,
      createdAt: now,
    };
    const egressVal = await runtime
      .client(recordAbsorb)
      .applyAction(
        {
          ...egressCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-absorb", egressCore),
        },
        { $validateOnly: true },
      );
    assert.equal(egressVal.result, "INVALID");
    assert.ok(
      egressVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI5_ADR_2608130100_EGRESS_FORBIDDEN"),
      ),
    );

    // KI6: secret token leak rejected
    const syntheticToken = ["ghp", "1234567890abcdefghij1234567890"].join("_");
    const leakAbsId = "abs-secret-leak";
    const leakCore = {
      absorbId: leakAbsId,
      absorbDid: absorbDid(leakAbsId),
      absorbUri: `at://${absorbDid(leakAbsId)}/cloud.itonami.ki.absorb/${absorbRkey(leakAbsId)}`,
      absorbRkey: absorbRkey(leakAbsId),
      sourceVertexId: "koke-vertex-01",
      inputKind: "fixation" as const,
      content: `Leaked credential ${syntheticToken}`,
      localOnlyStorageKey: KI_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      absorbedAt: now,
      createdAt: now,
    };
    const leakVal = await runtime
      .client(recordAbsorb)
      .applyAction(
        {
          ...leakCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-absorb", leakCore),
        },
        { $validateOnly: true },
      );
    assert.equal(leakVal.result, "INVALID");
    assert.ok(
      leakVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI6_ADR_0093_CREDENTIAL_LEAK"),
      ),
    );

    // KI7: port 8788 reference rejected
    const portAbsId = "abs-port-8788";
    const portCore = {
      absorbId: portAbsId,
      absorbDid: absorbDid(portAbsId),
      absorbUri: `at://${absorbDid(portAbsId)}/cloud.itonami.ki.absorb/${absorbRkey(portAbsId)}`,
      absorbRkey: absorbRkey(portAbsId),
      sourceVertexId: "http://127.0.0.1:8788/api/v2/ontologies",
      inputKind: "transfer" as const,
      content: "Port 8788 isolation test",
      localOnlyStorageKey: KI_STORAGE_KEY,
      egressPermitted: false,
      governanceStatus: "admitted" as const,
      absorbedAt: now,
      createdAt: now,
    };
    const portVal = await runtime
      .client(recordAbsorb)
      .applyAction(
        {
          ...portCore,
          executionMode: "VALIDATE_ONLY",
          validationDigest: computeActionDigest("record-absorb", portCore),
        },
        { $validateOnly: true },
      );
    assert.equal(portVal.result, "INVALID");
    assert.ok(
      portVal.submissionCriteria.some((c) =>
        c.configuredFailureMessage?.includes("KI7_PORT_8788_ISOLATION_VIOLATION"),
      ),
    );
  });

  it("runs CLI validate and inspect cleanly", async () => {
    const valOut = await runValidate();
    assert.equal(valOut.ok, true);
    assert.equal(valOut.counts.absorbRecords, 2);
    assert.equal(valOut.counts.synthesisRecords, 1);
    assert.equal(valOut.counts.bloomRecords, 1);
    assert.equal(valOut.counts.ringSnapshots, 1);
    assert.equal(valOut.counts.kiCharterGates, 7);
    assert.equal(valOut.counts.kiGateReceipts, 7);
    assert.equal(valOut.domainParity.parity, true);
    assert.equal(valOut.domainParity.snapshotCount, 1);
    assert.equal(valOut.guardrails.port8788Touched, false);
    assert.equal(valOut.repoInvariants.allCharterGatesPassed, true);

    const inspectOut = await runInspect();
    assert.equal(inspectOut.ok, true);
    assert.equal(inspectOut.vascular.absorbCount, 2);
    assert.equal(inspectOut.vascular.synthesisCount, 1);
    assert.equal(inspectOut.vascular.bloomCount, 1);
    assert.equal(inspectOut.vascular.ringCount, 1);
    assert.equal(inspectOut.charterGates.length, 7);
  });
});
