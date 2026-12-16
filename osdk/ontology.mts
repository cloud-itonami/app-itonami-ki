import {
  type InterfaceType,
  type ObjectType,
  OntologyEntityTypeEnum,
  defineCreateObjectAction,
  defineLink,
  defineObject,
  importOntologyEntity,
  importSharedPropertyType,
} from "@osdk/maker";

const str = () => ({ type: "string" as const });
const int = () => ({ type: "integer" as const });
const dbl = () => ({ type: "double" as const });
const bool = () => ({ type: "boolean" as const });
const ts = () => ({ type: "timestamp" as const });

const oneOf = (values: readonly string[]) => ({
  type: "oneOf" as const,
  oneOf: values.map((value) => ({
    label: value,
    value: { type: "string" as const, string: value },
  })),
});

const reqStr = () => ({ customParameterType: "string" as const, required: true });
const reqInt = () => ({ customParameterType: "integer" as const, required: true });
const reqDbl = () => ({ customParameterType: "double" as const, required: true });
const reqBool = () => ({ customParameterType: "boolean" as const, required: true });
const reqTs = () => ({ customParameterType: "timestamp" as const, required: true });
const reqChoice = (values: readonly string[]) => ({
  customParameterType: "string" as const,
  required: true,
  allowedValues: oneOf(values),
});

// Canonical SharedPropertyTypes imported from com-junkawasaki/west-manifest governance-core (zero local duplication)
export const sptValidationDigest = importSharedPropertyType({
  apiName: "validationDigest",
  packageName: "gov",
  typeHint: "string",
});
export const sptExecutionMode = importSharedPropertyType({
  apiName: "executionMode",
  packageName: "gov",
  typeHint: "string",
});
export const sptEgressPermitted = importSharedPropertyType({
  apiName: "egressPermitted",
  packageName: "gov",
  typeHint: "boolean",
});
export const sptGovernanceStatus = importSharedPropertyType({
  apiName: "governanceStatus",
  packageName: "gov",
  typeHint: "string",
});

// Canonical InterfaceType imported from west-manifest.governance-core
export const extDomainGovernedArtifact = {
  __type: OntologyEntityTypeEnum.INTERFACE_TYPE,
  apiName: "gov.DomainGovernedArtifact",
  displayMetadata: {
    displayName: "DomainGovernedArtifact",
    description: "Canonical governed artifact interface imported from west-manifest governance-core.",
  },
  status: { type: "active" as const },
  extendsInterfaces: [],
  links: [],
  propertiesV2: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
  propertiesV3: {
    "gov.validationDigest": { required: true, sharedPropertyType: sptValidationDigest },
    "gov.executionMode": { required: true, sharedPropertyType: sptExecutionMode },
    "gov.egressPermitted": { required: true, sharedPropertyType: sptEgressPermitted },
    "gov.governanceStatus": { required: true, sharedPropertyType: sptGovernanceStatus },
  },
} as const;
importOntologyEntity(extDomainGovernedArtifact as unknown as Parameters<typeof importOntologyEntity>[0]);

// Canonical parent ObjectTypes imported for cross-ontology defineLink
export const extRepositoryAnchor = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "gov.RepositoryAnchor",
  displayName: "Repository Anchor",
  pluralDisplayName: "Repository Anchors",
  primaryKeyPropertyApiName: "repoId",
  titlePropertyApiName: "repoId",
  properties: [
    { apiName: "repoId", type: "string", displayName: "Repository ID" },
    { apiName: "org", type: "string", displayName: "Owned Organization" },
    { apiName: "verificationState", type: "string", displayName: "Verification State" },
  ],
} as const;
importOntologyEntity(extRepositoryAnchor as unknown as Parameters<typeof importOntologyEntity>[0]);

export const extCanonicalParent = {
  __type: OntologyEntityTypeEnum.OBJECT_TYPE,
  apiName: "oac.SekaiShushuDomain",
  displayName: "Sekai Shushu Domain",
  pluralDisplayName: "Sekai Shushu Domains",
  primaryKeyPropertyApiName: "domainId",
  titlePropertyApiName: "domainId",
  properties: [
    { apiName: "domainId", type: "string", displayName: "Canonical Parent ID" },
    { apiName: "canonicalCode", type: "string", displayName: "Canonical Code" },
  ],
} as const;
importOntologyEntity(extCanonicalParent as unknown as Parameters<typeof importOntologyEntity>[0]);

const interfaceMapping = [
  {
    implements: extDomainGovernedArtifact as unknown as InterfaceType,
    propertyMapping: [
      { interfaceProperty: "gov.validationDigest", mapsTo: "validationDigest" },
      { interfaceProperty: "gov.executionMode", mapsTo: "executionMode" },
      { interfaceProperty: "gov.egressPermitted", mapsTo: "egressPermitted" },
      { interfaceProperty: "gov.governanceStatus", mapsTo: "governanceStatus" },
    ],
  },
];

export const objAbsorbRecord = defineObject({
  apiName: "AbsorbRecord",
  displayName: "Absorb Record",
  pluralDisplayName: "Absorb Records",
  description: "A captured signal from koke (moss fixation) or hakkou (fermentation) sources, representing raw sap intake.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    inputKind: str(),
    capturedAt: ts(),
    signalPayload: str(),
    isVerified: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objSynthesisRecord = defineObject({
  apiName: "SynthesisRecord",
  displayName: "Synthesis Record",
  pluralDisplayName: "Synthesis Records",
  description: "A synthesized artifact produced from absorbed inputs, recording name, confidence, and model without LLM inference.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    artifactName: str(),
    confidence: dbl(),
    modelName: str(),
    synthesizedAt: ts(),
    hasInference: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objBloomRecord = defineObject({
  apiName: "BloomRecord",
  displayName: "Bloom Record",
  pluralDisplayName: "Bloom Records",
  description: "A published artifact record marking a synthesis as publicly available within the local store.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    publishedAt: ts(),
    bloomStatus: str(),
    isPublic: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objRingSnapshot = defineObject({
  apiName: "RingSnapshot",
  displayName: "Ring Snapshot",
  pluralDisplayName: "Ring Snapshots",
  description: "A growth-ring snapshot counting blooms within a defined ISO 8601 period.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    periodIso: str(),
    bloomCount: int(),
    snapshotAt: ts(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objKiCharterGate = defineObject({
  apiName: "KiCharterGate",
  displayName: "Ki Charter Gate",
  pluralDisplayName: "Ki Charter Gates",
  description: "A governance gate enforcing charter compliance before execution, with verdict and validation digest.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    gateVerdict: str(),
    evaluatedAt: ts(),
    statusLabel: str(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const objRouteRecord = defineObject({
  apiName: "RouteRecord",
  displayName: "Route Record",
  pluralDisplayName: "Route Records",
  description: "A recorded path through the sap pipeline, tracking the flow from absorb through synthesize to bloom.",
  primaryKeyPropertyApiName: "entityId",
  titlePropertyApiName: "entityId",
  implementsInterfaces: interfaceMapping,
  properties: {
    entityId: str(),
    routePath: str(),
    startedAt: ts(),
    completedAt: ts(),
    isComplete: bool(),
    repositoryAnchorId: str(),
    canonicalTargetId: str(),
    ontologyVerificationState: str(),
    validationDigest: { type: "string" as const, sharedPropertyType: sptValidationDigest },
    executionMode: { type: "string" as const, sharedPropertyType: sptExecutionMode },
    egressPermitted: { type: "boolean" as const, sharedPropertyType: sptEgressPermitted },
    governanceStatus: { type: "string" as const, sharedPropertyType: sptGovernanceStatus },
    createdAt: ts(),
    updatedAt: ts(),
  },
});

export const linkAbsorbFeedsSynthesis = defineLink({
  apiName: "absorbFeedsSynthesis",
  one: {
    object: objAbsorbRecord,
    metadata: {
      apiName: "synthesisRecords",
      displayName: "synthesisRecords",
      pluralDisplayName: "synthesisRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSynthesisRecord,
    metadata: {
      apiName: "absorbRecords",
      displayName: "absorbRecords",
      pluralDisplayName: "absorbRecords",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkSynthesisBlooms = defineLink({
  apiName: "synthesisBlooms",
  one: {
    object: objSynthesisRecord,
    metadata: {
      apiName: "bloomRecords",
      displayName: "bloomRecords",
      pluralDisplayName: "bloomRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBloomRecord,
    metadata: {
      apiName: "synthesisRecords",
      displayName: "synthesisRecords",
      pluralDisplayName: "synthesisRecords",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkBloomCountsInRing = defineLink({
  apiName: "bloomCountsInRing",
  one: {
    object: objBloomRecord,
    metadata: {
      apiName: "ringSnapshots",
      displayName: "ringSnapshots",
      pluralDisplayName: "ringSnapshots",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objRingSnapshot,
    metadata: {
      apiName: "bloomRecords",
      displayName: "bloomRecords",
      pluralDisplayName: "bloomRecords",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkCharterGateAuthorizes = defineLink({
  apiName: "charterGateAuthorizes",
  one: {
    object: objKiCharterGate,
    metadata: {
      apiName: "synthesisRecords",
      displayName: "synthesisRecords",
      pluralDisplayName: "synthesisRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objSynthesisRecord,
    metadata: {
      apiName: "charterGates",
      displayName: "charterGates",
      pluralDisplayName: "charterGates",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkRouteTraverses = defineLink({
  apiName: "routeTraverses",
  one: {
    object: objRouteRecord,
    metadata: {
      apiName: "bloomRecords",
      displayName: "bloomRecords",
      pluralDisplayName: "bloomRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objBloomRecord,
    metadata: {
      apiName: "routeRecords",
      displayName: "routeRecords",
      pluralDisplayName: "routeRecords",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "entityId",
});

export const linkToRepositoryAnchor = defineLink({
  apiName: "kiSapOntologyToRepositoryAnchor",
  one: {
    object: extRepositoryAnchor as unknown as ObjectType,
    metadata: {
      apiName: "kiSapOntologyGovernedRecords",
      displayName: "kiSapOntologyGovernedRecords",
      pluralDisplayName: "kiSapOntologyGovernedRecords",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objAbsorbRecord,
    metadata: {
      apiName: "repositoryAnchor",
      displayName: "repositoryAnchor",
      pluralDisplayName: "repositoryAnchor",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "repositoryAnchorId",
});

export const linkToCanonicalParent = defineLink({
  apiName: "kiSapOntologyToCanonicalParent",
  one: {
    object: extCanonicalParent as unknown as ObjectType,
    metadata: {
      apiName: "kiSapOntologyDomainItems",
      displayName: "kiSapOntologyDomainItems",
      pluralDisplayName: "kiSapOntologyDomainItems",
      visibility: "NORMAL",
    },
  },
  toMany: {
    object: objAbsorbRecord,
    metadata: {
      apiName: "canonicalDomain",
      displayName: "canonicalDomain",
      pluralDisplayName: "canonicalDomain",
      visibility: "NORMAL",
    },
  },
  manyForeignKeyProperty: "canonicalTargetId",
});

export const actionRecordAbsorb = defineCreateObjectAction({
  objectType: objAbsorbRecord,
  apiName: "record-absorb",
  displayName: "Record Absorb",
  description: "Capture a new signal from koke or hakkou sources into the sap pipeline.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    inputKind: reqStr(),
    capturedAt: reqTs(),
    signalPayload: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordSynthesis = defineCreateObjectAction({
  objectType: objSynthesisRecord,
  apiName: "record-synthesis",
  displayName: "Record Synthesis",
  description: "Produce a synthesized artifact from absorbed inputs, recording name, confidence, and model.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    artifactName: reqStr(),
    confidence: reqDbl(),
    modelName: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordBloom = defineCreateObjectAction({
  objectType: objBloomRecord,
  apiName: "record-bloom",
  displayName: "Record Bloom",
  description: "Mark a synthesis record as published within the local store.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    publishedAt: reqTs(),
    bloomStatus: reqStr(),
    isPublic: reqBool(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordRingSnapshot = defineCreateObjectAction({
  objectType: objRingSnapshot,
  apiName: "record-ring-snapshot",
  displayName: "Record Ring Snapshot",
  description: "Count blooms within an ISO 8601 period and create a growth-ring snapshot.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    periodIso: reqStr(),
    bloomCount: reqInt(),
    snapshotAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionVerifyKiCharterGate = defineCreateObjectAction({
  objectType: objKiCharterGate,
  apiName: "verify-ki-charter-gate",
  displayName: "Verify Ki Charter Gate",
  description: "Evaluate charter compliance and produce a gate verdict with validation digest.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    gateVerdict: reqStr(),
    evaluatedAt: reqTs(),
    statusLabel: reqStr(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});

export const actionRecordRoute = defineCreateObjectAction({
  objectType: objRouteRecord,
  apiName: "record-route",
  displayName: "Record Route",
  description: "Log the path through the sap pipeline from absorb through synthesize to bloom.",
  status: "active",
  parameterConfiguration: {
    entityId: reqStr(),
    routePath: reqStr(),
    startedAt: reqTs(),
    completedAt: reqTs(),
    egressPermitted: reqBool(),
    executionMode: reqChoice(["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"]),
    validationDigest: reqStr(),
    governanceStatus: reqChoice(["admitted", "passed", "recorded", "blocked"]),
    createdAt: reqTs(),
  },
});
