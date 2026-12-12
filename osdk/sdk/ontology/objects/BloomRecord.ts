import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SynthesisRecord } from './SynthesisRecord.js';
import type { RingSnapshot } from './RingSnapshot.js';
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

export namespace BloomRecord {
  export type PropertyKeys =
    | 'artifactId'
    | 'bloomDid'
    | 'bloomId'
    | 'bloomRkey'
    | 'bloomUri'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'publishedAt'
    | 'ringId'
    | 'validationDigest';

  export interface Links {
    readonly ringSnapshot: $SingleLinkAccessor<RingSnapshot>;
    readonly synthesisRecord: $SingleLinkAccessor<SynthesisRecord>;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'ArtifactId'
     */
    readonly artifactId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BloomDid'
     */
    readonly bloomDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BloomId'
     */
    readonly bloomId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'BloomRkey'
     */
    readonly bloomRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'BloomUri'
     */
    readonly bloomUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'CreatedAt'
     */
    readonly createdAt: $PropType['timestamp'] | undefined;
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
     *   display name: 'GovernanceStatus'
     */
    readonly governanceStatus: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'PublishedAt'
     */
    readonly publishedAt: $PropType['timestamp'] | undefined;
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
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<BloomRecord, BloomRecord.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BloomRecord.Props = keyof BloomRecord.Props,
  > = $Osdk.Instance<BloomRecord, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof BloomRecord.Props = keyof BloomRecord.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface BloomRecord extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'BloomRecord';
  primaryKeyApiName: 'bloomId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: BloomRecord.ObjectSet;
    props: BloomRecord.Props;
    linksType: BloomRecord.Links;
    strictProps: BloomRecord.StrictProps;
    requiredProps: 'bloomId';
    apiName: 'BloomRecord';
    description: 'Stage 3 phloem publication record (cloud.itonami.ki.bloom) linked to an upstream SynthesisRecord and optionally captured by a RingSnapshot.';
    displayName: 'Bloom Record';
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
      ringSnapshot: $ObjectMetadata.Link<RingSnapshot, false>;
      synthesisRecord: $ObjectMetadata.Link<SynthesisRecord, false>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'bloomId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'ArtifactId'
       */
      artifactId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BloomDid'
       */
      bloomDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BloomId'
       */
      bloomId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BloomRkey'
       */
      bloomRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'BloomUri'
       */
      bloomUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'CreatedAt'
       */
      createdAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
       *   display name: 'GovernanceStatus'
       */
      governanceStatus: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'PublishedAt'
       */
      publishedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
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
    };
    rid: 'ri.BloomRecord';
    status: 'ACTIVE';
    titleProperty: 'bloomId';
    type: 'object';
    visibility: undefined;
  };
}

export const BloomRecord = {
  type: 'object',
  apiName: 'BloomRecord',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'bloomId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.BloomRecord',
  },
} satisfies BloomRecord & { internalDoNotUseMetadata: { rid: string } } as BloomRecord;
