export const REPO_FULL_NAME = "cloud-itonami/app-itonami-ki" as const;
export const ONTOLOGY_RID = "ri.ontology.main.ontology.cloud-itonami-app-itonami-ki-v1" as const;
export const ONTOLOGY_NAMESPACE = "cloud.itonami.kisapontology" as const;
export const ONTOLOGY_API_NAME = "cloudItonamiAppItonamiKi" as const;
export const ONTOLOGY_DISPLAY_NAME = "Ki Sap Ontology" as const;
export const ONTOLOGY_SUMMARY = "Ontology for the Ki sap-flow pipeline: absorb signals from moss and fermentation, synthesize artifacts, bloom them as published records, and snapshot ring growth cycles." as const;
export const INTERFACE_API_NAME = "gov.DomainGovernedArtifact" as const;
export const CROSS_ONTOLOGY_MODE = true as const;
export const ONTOLOGY_VERIFICATION_STATE = "hypothesis" as const;
export const CANONICAL_PARENT_OBJECT = "oac.SekaiShushuDomain" as const;
export const CANONICAL_PARENT_INTERFACE = "gov.DomainGovernedArtifact" as const;
export const IMPORTED_ONTOLOGY_REFS = ["west-manifest.governance-core (gov.DomainGovernedArtifact, gov.RepositoryAnchor)","itonami.oac.keisan.shushu (oac.SekaiShushuDomain)"] as const;
export const CROSS_ONTOLOGY_LINKS = [
  {
    "apiName": "kiSapOntologyToRepositoryAnchor",
    "fromObject": "AbsorbRecord",
    "targetObject": "gov.RepositoryAnchor",
    "targetOntology": "west-manifest.governance-core",
    "foreignKey": "repositoryAnchorId"
  },
  {
    "apiName": "kiSapOntologyToCanonicalParent",
    "fromObject": "AbsorbRecord",
    "targetObject": "oac.SekaiShushuDomain",
    "targetOntology": "itonami.oac.keisan.shushu",
    "foreignKey": "canonicalTargetId"
  }
] as const;
export const MD_DOCS_INDEXED = 2 as const;
export const SDK_PACKAGE_NAME = "@itonami/ki-sap-ontology-osdk/1" as const;
export const GREEN_CROSS_ADR = "ADR-2608130100" as const;
export const CREDENTIAL_CARDS_ADR = "ADR-0093" as const;
export const RESERVED_YATAVERSE_PORT = 8788 as const;

export const EXECUTION_MODES = ["VALIDATE_ONLY", "VALIDATE_AND_EXECUTE"] as const;
export type ExecutionMode = (typeof EXECUTION_MODES)[number];

export const GOVERNANCE_STATUSES = ["admitted", "passed", "recorded", "blocked"] as const;
export type GovernanceStatus = (typeof GOVERNANCE_STATUSES)[number];

export const OBJECT_TYPE_PRIMARY_KEYS = {
  "AbsorbRecord": "entityId",
  "SynthesisRecord": "entityId",
  "BloomRecord": "entityId",
  "RingSnapshot": "entityId",
  "KiCharterGate": "entityId",
  "RouteRecord": "entityId"
} as const;
export const ACTION_BINDINGS = {
  "record-absorb": {
    "objectType": "AbsorbRecord",
    "primaryKey": "entityId"
  },
  "record-synthesis": {
    "objectType": "SynthesisRecord",
    "primaryKey": "entityId"
  },
  "record-bloom": {
    "objectType": "BloomRecord",
    "primaryKey": "entityId"
  },
  "record-ring-snapshot": {
    "objectType": "RingSnapshot",
    "primaryKey": "entityId"
  },
  "verify-ki-charter-gate": {
    "objectType": "KiCharterGate",
    "primaryKey": "entityId"
  },
  "record-route": {
    "objectType": "RouteRecord",
    "primaryKey": "entityId"
  }
} as const;
export type ActionApiName = keyof typeof ACTION_BINDINGS;
