import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { RingSnapshot } from './RingSnapshot.js';
import type { KiGateReceipt } from './KiGateReceipt.js';
import type {
  PropertyKeys as $PropertyKeys,
  ObjectTypeDefinition as $ObjectTypeDefinition,
  ObjectMetadata as $ObjectMetadata,
} from '@osdk/client';
import type {
  ObjectSet as $ObjectSet,
  Osdk as $Osdk,
  OsdkObject as $OsdkObject,
  PropertyValueWireToClient as $PropType,
  SingleLinkAccessor as $SingleLinkAccessor,
} from '@osdk/client';

export namespace KiCharterGate {
  export type PropertyKeys =
    | 'adrReference'
    | 'egressPermitted'
    | 'evaluatedAt'
    | 'executionMode'
    | 'executionPlane'
    | 'failureReason'
    | 'gateCode'
    | 'gateId'
    | 'gateTitle'
    | 'governanceStatus'
    | 'invariantSummary'
    | 'ringId'
    | 'validationDigest'
    | 'verdict';

  export interface Links {
    readonly gateReceipts: KiGateReceipt.ObjectSet;
    readonly ringSnapshot: $SingleLinkAccessor<RingSnapshot>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AdrReference'
     */
    readonly adrReference: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EvaluatedAt'
     */
    readonly evaluatedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionMode'
     */
    readonly executionMode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ExecutionPlane'
     */
    readonly executionPlane: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'FailureReason'
     */
    readonly failureReason: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GateCode'
     */
    readonly gateCode: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GateId'
     */
    readonly gateId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'GateTitle'
     */
    readonly gateTitle: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'InvariantSummary'
     */
    readonly invariantSummary: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RingId'
     */
    readonly ringId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Verdict'
     */
    readonly verdict: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<KiCharterGate, KiCharterGate.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KiCharterGate.Props = keyof KiCharterGate.Props,
  > = $Osdk.Instance<KiCharterGate, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof KiCharterGate.Props = keyof KiCharterGate.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface KiCharterGate extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'KiCharterGate';
  primaryKeyApiName: 'gateId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: KiCharterGate.ObjectSet;
    props: KiCharterGate.Props;
    linksType: KiCharterGate.Links;
    strictProps: KiCharterGate.StrictProps;
    requiredProps: 'gateId';
    apiName: 'KiCharterGate';
    description: 'Fail-closed Ki charter gate (KI1-KI7) enforcing absorb input validation, causal stage ordering, integer permille confidence bounds, deterministic vascular parity, ADR-2608130100 Green-Cross, ADR-0093 Credential Cards, and control-plane hygiene.';
    displayName: 'Ki Charter Gate';
    icon: {
      type: 'blueprint';
      color: '#2D72D2';
      name: 'cube';
    };
    implements: [];
    interfaceMap: {
      KiGovernedArtifact: {};
    };
    inverseInterfaceMap: {
      KiGovernedArtifact: {};
    };
    links: {
      gateReceipts: $ObjectMetadata.Link<KiGateReceipt, true>;
      ringSnapshot: $ObjectMetadata.Link<RingSnapshot, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'gateId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AdrReference'
       */
      adrReference: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EvaluatedAt'
       */
      evaluatedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionMode'
       */
      executionMode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ExecutionPlane'
       */
      executionPlane: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'FailureReason'
       */
      failureReason: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GateCode'
       */
      gateCode: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GateId'
       */
      gateId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GateTitle'
       */
      gateTitle: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'InvariantSummary'
       */
      invariantSummary: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RingId'
       */
      ringId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Verdict'
       */
      verdict: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.KiCharterGate';
    status: 'ACTIVE';
    titleProperty: 'gateCode';
    type: 'object';
    visibility: undefined;
  };
}

export const KiCharterGate = {
  type: 'object',
  apiName: 'KiCharterGate',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'gateId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.KiCharterGate',
  },
} satisfies KiCharterGate & { internalDoNotUseMetadata: { rid: string } } as KiCharterGate;
