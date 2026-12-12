import {
  defineCreateObjectAction,
  defineInterface,
  defineLink,
  defineObject,
  defineSharedPropertyType,
} from "@osdk/maker";
import {
  ABSORB_INPUT_KINDS,
  EXECUTION_MODES,
  EXECUTION_PLANES,
  GATE_VERDICTS,
  GOVERNANCE_STATUSES,
  KI_CHARTER_GATES,
} from "./constants.mts";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const requiredStr = () => ({ customParameterType: "string" as const, required: true });
const requiredInt = () => ({ customParameterType: "integer" as const, required: true });
const requiredBool = () => ({ customParameterType: "boolean" as const, required: true });
const requiredTs = () => ({ customParameterType: "timestamp" as const, required: true });
const requiredChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

export const sptValidationDigest = defineSharedPropertyType({
  apiName: "validationDigest",
  displayName: "Validation Digest",
  type: "string",
  description:
    "Canonical SHA-256 digest binding VALIDATE_ONLY admission to VALIDATE_AND_EXECUTE.",
});

export const sptExecutionMode = defineSharedPropertyType({
  apiName: "executionMode",
  displayName: "Execution Mode",
  type: "string",
  description:
    "Palantir OSDK governed execution mode (VALIDATE_ONLY or VALIDATE_AND_EXECUTE).",
});

export const sptEgressPermitted = defineSharedPropertyType({
  apiName: "egressPermitted",
  displayName: "Egress Permitted",
  type: "boolean",
  description:
    "Green-Cross ADR-2608130100 egress flag; defaults to false (fail-closed, zero network egress).",
});

export const sptGovernanceStatus = defineSharedPropertyType({
  apiName: "governanceStatus",
  displayName: "Governance Status",
  type: "string",
  description: "Fail-closed OSDK governance status.",
});

// 1 Interface: KiGovernedArtifact
export const kiGovernedArtifact = defineInterface({
  apiName: "KiGovernedArtifact",
  displayName: "Ki Governed Artifact",
  description:
    "Common interface for cloud-itonami/app-itonami-ki (Ki 樹液/sap) vascular synthesis objects governed under charter gates KI1-KI7, Green-Cross (ADR-2608130100), and Credential Cards (ADR-0093).",
  properties: {
    validationDigest: sptValidationDigest,
    executionMode: sptExecutionMode,
    egressPermitted: sptEgressPermitted,
    governanceStatus: sptGovernanceStatus,
  },
});

const interfaceMapping = [
  {
    implements: kiGovernedArtifact,
    propertyMapping: [
      { interfaceProperty: "validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

// 1/6: AbsorbRecord (cloud.itonami.ki.absorb)
export const absorbRecord = defineObject({
  apiName: "AbsorbRecord",
  displayName: "Absorb Record",
  pluralDisplayName: "Absorb Records",
  description:
    "Stage 1 xylem signal intake record (cloud.itonami.ki.absorb) from koke (fixation), hakkou (ferment), or transfer sources.",
  primaryKeyPropertyApiName: "absorbId",
  titlePropertyApiName: "absorbId",
  implementsInterfaces: interfaceMapping,
  properties: {
    absorbId: str(),
    absorbDid: str(),
    absorbUri: str(),
    absorbRkey: str(),
    sourceVertexId: str(),
    inputKind: str(),
    content: str(),
    localOnlyStorageKey: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    absorbedAt: ts(),
    createdAt: ts(),
  },
});

// 2/6: SynthesisRecord (cloud.itonami.ki.synthesis)
export const synthesisRecord = defineObject({
  apiName: "SynthesisRecord",
  displayName: "Synthesis Record",
  pluralDisplayName: "Synthesis Records",
  description:
    "Stage 2 vascular synthesis artifact (cloud.itonami.ki.synthesis) with integer permille confidence (0..1000) linked to an upstream AbsorbRecord.",
  primaryKeyPropertyApiName: "artifactId",
  titlePropertyApiName: "artifactId",
  implementsInterfaces: interfaceMapping,
  properties: {
    artifactId: str(),
    synthesisDid: str(),
    synthesizeUri: str(),
    synthesisRkey: str(),
    absorbId: str(),
    synthesis: str(),
    confidencePermille: int(),
    model: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    synthesizedAt: ts(),
    createdAt: ts(),
  },
});

// 3/6: BloomRecord (cloud.itonami.ki.bloom)
export const bloomRecord = defineObject({
  apiName: "BloomRecord",
  displayName: "Bloom Record",
  pluralDisplayName: "Bloom Records",
  description:
    "Stage 3 phloem publication record (cloud.itonami.ki.bloom) linked to an upstream SynthesisRecord and optionally captured by a RingSnapshot.",
  primaryKeyPropertyApiName: "bloomId",
  titlePropertyApiName: "bloomId",
  implementsInterfaces: interfaceMapping,
  properties: {
    bloomId: str(),
    bloomDid: str(),
    bloomUri: str(),
    bloomRkey: str(),
    artifactId: str(),
    ringId: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    publishedAt: ts(),
    createdAt: ts(),
  },
});

// 4/6: RingSnapshot (cloud.itonami.ki.ring)
export const ringSnapshot = defineObject({
  apiName: "RingSnapshot",
  displayName: "Ring Snapshot",
  pluralDisplayName: "Ring Snapshots",
  description:
    "Stage 4 dendrochronology time-window checkpoint (cloud.itonami.ki.ring) recording bloom count over an ISO-8601 duration with src/domain/index.ts parity.",
  primaryKeyPropertyApiName: "ringId",
  titlePropertyApiName: "ringId",
  implementsInterfaces: interfaceMapping,
  properties: {
    ringId: str(),
    ringDid: str(),
    ringUri: str(),
    ringRkey: str(),
    period: str(),
    snapshotCount: int(),
    snapshotStartAt: ts(),
    snapshotEndAt: ts(),
    domainParityVerified: bool(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    createdAt: ts(),
  },
});

// 5/6: KiCharterGate (KI1-KI7)
export const kiCharterGate = defineObject({
  apiName: "KiCharterGate",
  displayName: "Ki Charter Gate",
  pluralDisplayName: "Ki Charter Gates",
  description:
    "Fail-closed Ki charter gate (KI1-KI7) enforcing absorb input validation, causal stage ordering, integer permille confidence bounds, deterministic vascular parity, ADR-2608130100 Green-Cross, ADR-0093 Credential Cards, and control-plane hygiene.",
  primaryKeyPropertyApiName: "gateId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    gateId: str(),
    ringId: str(),
    gateCode: str(),
    gateTitle: str(),
    adrReference: str(),
    invariantSummary: str(),
    verdict: str(),
    failureReason: str(),
    executionPlane: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    evaluatedAt: ts(),
  },
});

// 6/6: KiGateReceipt
export const kiGateReceipt = defineObject({
  apiName: "KiGateReceipt",
  displayName: "Ki Gate Receipt",
  pluralDisplayName: "Ki Gate Receipts",
  description:
    "Verifiable admission and execution receipt for a Ki charter gate under VALIDATE_ONLY -> VALIDATE_AND_EXECUTE.",
  primaryKeyPropertyApiName: "receiptId",
  titlePropertyApiName: "gateCode",
  implementsInterfaces: interfaceMapping,
  properties: {
    receiptId: str(),
    gateId: str(),
    gateCode: str(),
    targetId: str(),
    actor: str(),
    executionPlane: str(),
    verdict: str(),
    dryRunDigest: str(),
    egressPermitted: bool(),
    executionMode: str(),
    validationDigest: str(),
    governanceStatus: str(),
    recordedAt: ts(),
  },
});

// 5 LinkTypes (10 directed links)
export const linkAbsorbToSyntheses = defineLink({
  apiName: "absorbToSyntheses",
  one: {
    object: absorbRecord,
    metadata: {
      apiName: "syntheses",
      displayName: "Synthesis Record",
      pluralDisplayName: "Synthesis Records",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: synthesisRecord,
    metadata: {
      apiName: "absorbRecord",
      displayName: "Absorb Record",
      pluralDisplayName: "Absorb Records",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "absorbId",
});

export const linkSynthesisToBlooms = defineLink({
  apiName: "synthesisToBlooms",
  one: {
    object: synthesisRecord,
    metadata: {
      apiName: "blooms",
      displayName: "Bloom Record",
      pluralDisplayName: "Bloom Records",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: bloomRecord,
    metadata: {
      apiName: "synthesisRecord",
      displayName: "Synthesis Record",
      pluralDisplayName: "Synthesis Records",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "artifactId",
});

export const linkRingToBlooms = defineLink({
  apiName: "ringToBlooms",
  one: {
    object: ringSnapshot,
    metadata: {
      apiName: "blooms",
      displayName: "Bloom Record",
      pluralDisplayName: "Bloom Records",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: bloomRecord,
    metadata: {
      apiName: "ringSnapshot",
      displayName: "Ring Snapshot",
      pluralDisplayName: "Ring Snapshots",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "ringId",
});

export const linkRingToCharterGates = defineLink({
  apiName: "ringToCharterGates",
  one: {
    object: ringSnapshot,
    metadata: {
      apiName: "charterGates",
      displayName: "Charter Gate",
      pluralDisplayName: "Charter Gates",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: kiCharterGate,
    metadata: {
      apiName: "ringSnapshot",
      displayName: "Ring Snapshot",
      pluralDisplayName: "Ring Snapshots",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "ringId",
});

export const linkCharterGateToGateReceipts = defineLink({
  apiName: "charterGateToGateReceipts",
  one: {
    object: kiCharterGate,
    metadata: {
      apiName: "gateReceipts",
      displayName: "Gate Receipt",
      pluralDisplayName: "Gate Receipts",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: kiGateReceipt,
    metadata: {
      apiName: "charterGate",
      displayName: "Charter Gate",
      pluralDisplayName: "Charter Gates",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "gateId",
});

// 5 ActionTypes (all enforcing VALIDATE_ONLY -> VALIDATE_AND_EXECUTE with SHA-256 ticket binding)
export const actionRecordAbsorb = defineCreateObjectAction({
  objectType: absorbRecord,
  apiName: "record-absorb",
  displayName: "Record Absorb",
  status: "active",
  parameterConfiguration: {
    absorbId: requiredStr(),
    absorbDid: requiredStr(),
    absorbUri: requiredStr(),
    absorbRkey: requiredStr(),
    sourceVertexId: requiredStr(),
    inputKind: requiredChoice(ABSORB_INPUT_KINDS),
    content: requiredStr(),
    localOnlyStorageKey: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    absorbedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionRecordSynthesis = defineCreateObjectAction({
  objectType: synthesisRecord,
  apiName: "record-synthesis",
  displayName: "Record Synthesis",
  status: "active",
  parameterConfiguration: {
    artifactId: requiredStr(),
    synthesisDid: requiredStr(),
    synthesizeUri: requiredStr(),
    synthesisRkey: requiredStr(),
    absorbId: requiredStr(),
    synthesis: requiredStr(),
    confidencePermille: requiredInt(),
    model: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    synthesizedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionRecordBloom = defineCreateObjectAction({
  objectType: bloomRecord,
  apiName: "record-bloom",
  displayName: "Record Bloom",
  status: "active",
  parameterConfiguration: {
    bloomId: requiredStr(),
    bloomDid: requiredStr(),
    bloomUri: requiredStr(),
    bloomRkey: requiredStr(),
    artifactId: requiredStr(),
    ringId: requiredStr(),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    publishedAt: requiredTs(),
    createdAt: requiredTs(),
  },
});

export const actionRecordRingSnapshot = defineCreateObjectAction({
  objectType: ringSnapshot,
  apiName: "record-ring-snapshot",
  displayName: "Record Ring Snapshot",
  status: "active",
  parameterConfiguration: {
    ringId: requiredStr(),
    ringDid: requiredStr(),
    ringUri: requiredStr(),
    ringRkey: requiredStr(),
    period: requiredStr(),
    snapshotCount: requiredInt(),
    snapshotStartAt: requiredTs(),
    snapshotEndAt: requiredTs(),
    domainParityVerified: requiredBool(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    createdAt: requiredTs(),
  },
});

export const actionVerifyKiCharterGate = defineCreateObjectAction({
  objectType: kiCharterGate,
  apiName: "verify-ki-charter-gate",
  displayName: "Verify Ki Charter Gate",
  status: "active",
  parameterConfiguration: {
    gateId: requiredStr(),
    ringId: requiredStr(),
    gateCode: requiredChoice(KI_CHARTER_GATES),
    gateTitle: requiredStr(),
    adrReference: requiredStr(),
    invariantSummary: requiredStr(),
    verdict: requiredChoice(GATE_VERDICTS),
    failureReason: requiredStr(),
    executionPlane: requiredChoice(EXECUTION_PLANES),
    egressPermitted: requiredBool(),
    executionMode: requiredChoice(EXECUTION_MODES),
    validationDigest: requiredStr(),
    governanceStatus: requiredChoice(GOVERNANCE_STATUSES),
    evaluatedAt: requiredTs(),
  },
});
