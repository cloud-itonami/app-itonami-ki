<!-- Auto-generated from osdk/ontology.mts + osdk/ontology.oac.kotoba. Do not hand-edit. -->
# cloud-itonami/app-itonami-ki — Palantir OSDK & Kotoba OaC

- **Ontology RID**: `ri.ontology.main.ontology.cloud-itonami-app-itonami-ki-v1`
- **Display Name**: Ki Sap Ontology
- **Verification State**: `hypothesis`
- **Canonical Interface**: `gov.DomainGovernedArtifact` (zero local interface duplication)
- **Canonical Parent Target**: `oac.SekaiShushuDomain`
- **Cross-Ontology Links (2)**: `kiSapOntologyToRepositoryAnchor` -> `gov.RepositoryAnchor`, `kiSapOntologyToCanonicalParent` -> `oac.SekaiShushuDomain`
- **Indexed Markdown Artifacts**: 2 (`osdk/docs-manifest.oac.kotoba`)

## Local ObjectTypes (6)
- `AbsorbRecord` (PK: `entityId`) — A captured signal from koke (moss fixation) or hakkou (fermentation) sources, representing raw sap intake.
- `SynthesisRecord` (PK: `entityId`) — A synthesized artifact produced from absorbed inputs, recording name, confidence, and model without LLM inference.
- `BloomRecord` (PK: `entityId`) — A published artifact record marking a synthesis as publicly available within the local store.
- `RingSnapshot` (PK: `entityId`) — A growth-ring snapshot counting blooms within a defined ISO 8601 period.
- `KiCharterGate` (PK: `entityId`) — A governance gate enforcing charter compliance before execution, with verdict and validation digest.
- `RouteRecord` (PK: `entityId`) — A recorded path through the sap pipeline, tracking the flow from absorb through synthesize to bloom.
