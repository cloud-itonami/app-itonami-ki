import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { BloomRecord } from './BloomRecord.js';
import type { KiCharterGate } from './KiCharterGate.js';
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

export namespace RingSnapshot {
  export type PropertyKeys =
    | 'createdAt'
    | 'domainParityVerified'
    | 'egressPermitted'
    | 'executionMode'
    | 'executionPlane'
    | 'governanceStatus'
    | 'period'
    | 'ringDid'
    | 'ringId'
    | 'ringRkey'
    | 'ringUri'
    | 'snapshotCount'
    | 'snapshotEndAt'
    | 'snapshotStartAt'
    | 'validationDigest';

  export interface Links {
    readonly blooms: BloomRecord.ObjectSet;
    readonly charterGates: KiCharterGate.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'DomainParityVerified'
     */
    readonly domainParityVerified: $PropType['boolean'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'EgressPermitted'
     */
    readonly egressPermitted: $PropType['boolean'] | undefined;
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
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Period'
     */
    readonly period: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RingDid'
     */
    readonly ringDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RingId'
     */
    readonly ringId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'RingRkey'
     */
    readonly ringRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'RingUri'
     */
    readonly ringUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SnapshotCount'
     */
    readonly snapshotCount: $PropType['integer'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SnapshotEndAt'
     */
    readonly snapshotEndAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SnapshotStartAt'
     */
    readonly snapshotStartAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<RingSnapshot, RingSnapshot.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RingSnapshot.Props = keyof RingSnapshot.Props,
  > = $Osdk.Instance<RingSnapshot, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof RingSnapshot.Props = keyof RingSnapshot.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface RingSnapshot extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'RingSnapshot';
  primaryKeyApiName: 'ringId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: RingSnapshot.ObjectSet;
    props: RingSnapshot.Props;
    linksType: RingSnapshot.Links;
    strictProps: RingSnapshot.StrictProps;
    requiredProps: 'ringId';
    apiName: 'RingSnapshot';
    description: 'Stage 4 dendrochronology time-window checkpoint (cloud.itonami.ki.ring) recording bloom count over an ISO-8601 duration with src/domain/index.ts parity.';
    displayName: 'Ring Snapshot';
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
      blooms: $ObjectMetadata.Link<BloomRecord, true>;
      charterGates: $ObjectMetadata.Link<KiCharterGate, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'ringId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'DomainParityVerified'
       */
      domainParityVerified: $PropertyDef<'boolean', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'EgressPermitted'
       */
      egressPermitted: $PropertyDef<'boolean', 'nullable', 'single'>;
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
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Period'
       */
      period: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RingDid'
       */
      ringDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RingId'
       */
      ringId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RingRkey'
       */
      ringRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'RingUri'
       */
      ringUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SnapshotCount'
       */
      snapshotCount: $PropertyDef<'integer', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SnapshotEndAt'
       */
      snapshotEndAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SnapshotStartAt'
       */
      snapshotStartAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.RingSnapshot';
    status: 'ACTIVE';
    titleProperty: 'ringId';
    type: 'object';
    visibility: undefined;
  };
}

export const RingSnapshot = {
  type: 'object',
  apiName: 'RingSnapshot',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'ringId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.RingSnapshot',
  },
} satisfies RingSnapshot & { internalDoNotUseMetadata: { rid: string } } as RingSnapshot;
