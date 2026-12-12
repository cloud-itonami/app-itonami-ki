import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { SynthesisRecord } from './SynthesisRecord.js';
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

export namespace AbsorbRecord {
  export type PropertyKeys =
    | 'absorbDid'
    | 'absorbedAt'
    | 'absorbId'
    | 'absorbRkey'
    | 'absorbUri'
    | 'content'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'inputKind'
    | 'localOnlyStorageKey'
    | 'sourceVertexId'
    | 'validationDigest';

  export interface Links {
    readonly syntheses: SynthesisRecord.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AbsorbDid'
     */
    readonly absorbDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AbsorbedAt'
     */
    readonly absorbedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AbsorbId'
     */
    readonly absorbId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'AbsorbRkey'
     */
    readonly absorbRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'AbsorbUri'
     */
    readonly absorbUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Content'
     */
    readonly content: $PropType['string'] | undefined;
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
     *   display name: 'InputKind'
     */
    readonly inputKind: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'LocalOnlyStorageKey'
     */
    readonly localOnlyStorageKey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SourceVertexId'
     */
    readonly sourceVertexId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<AbsorbRecord, AbsorbRecord.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof AbsorbRecord.Props = keyof AbsorbRecord.Props,
  > = $Osdk.Instance<AbsorbRecord, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof AbsorbRecord.Props = keyof AbsorbRecord.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface AbsorbRecord extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'AbsorbRecord';
  primaryKeyApiName: 'absorbId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: AbsorbRecord.ObjectSet;
    props: AbsorbRecord.Props;
    linksType: AbsorbRecord.Links;
    strictProps: AbsorbRecord.StrictProps;
    requiredProps: 'absorbId';
    apiName: 'AbsorbRecord';
    description: 'Stage 1 xylem signal intake record (cloud.itonami.ki.absorb) from koke (fixation), hakkou (ferment), or transfer sources.';
    displayName: 'Absorb Record';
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
      syntheses: $ObjectMetadata.Link<SynthesisRecord, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'absorbId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AbsorbDid'
       */
      absorbDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AbsorbedAt'
       */
      absorbedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AbsorbId'
       */
      absorbId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AbsorbRkey'
       */
      absorbRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'AbsorbUri'
       */
      absorbUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Content'
       */
      content: $PropertyDef<'string', 'nullable', 'single'>;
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
       *   display name: 'InputKind'
       */
      inputKind: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'LocalOnlyStorageKey'
       */
      localOnlyStorageKey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SourceVertexId'
       */
      sourceVertexId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.AbsorbRecord';
    status: 'ACTIVE';
    titleProperty: 'absorbId';
    type: 'object';
    visibility: undefined;
  };
}

export const AbsorbRecord = {
  type: 'object',
  apiName: 'AbsorbRecord',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'absorbId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.AbsorbRecord',
  },
} satisfies AbsorbRecord & { internalDoNotUseMetadata: { rid: string } } as AbsorbRecord;
