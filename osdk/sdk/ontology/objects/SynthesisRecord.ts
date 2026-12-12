import type { PropertyDef as $PropertyDef } from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';
import type { $ExpectedClientVersion } from '../../OntologyMetadata.js';
import type { AbsorbRecord } from './AbsorbRecord.js';
import type { BloomRecord } from './BloomRecord.js';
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

export namespace SynthesisRecord {
  export type PropertyKeys =
    | 'absorbId'
    | 'artifactId'
    | 'confidencePermille'
    | 'createdAt'
    | 'egressPermitted'
    | 'executionMode'
    | 'governanceStatus'
    | 'model'
    | 'synthesis'
    | 'synthesisDid'
    | 'synthesisRkey'
    | 'synthesizedAt'
    | 'synthesizeUri'
    | 'validationDigest';

  export interface Links {
    readonly absorbRecord: $SingleLinkAccessor<AbsorbRecord>;
    readonly blooms: BloomRecord.ObjectSet;
  }

  export interface Props {
    /**
     *   property status: active
     *
     *   display name: 'AbsorbId'
     */
    readonly absorbId: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ArtifactId'
     */
    readonly artifactId: $PropType['string'];
    /**
     *   property status: active
     *
     *   display name: 'ConfidencePermille'
     */
    readonly confidencePermille: $PropType['integer'] | undefined;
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
     *   display name: 'Model'
     */
    readonly model: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'Synthesis'
     */
    readonly synthesis: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SynthesisDid'
     */
    readonly synthesisDid: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SynthesisRkey'
     */
    readonly synthesisRkey: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SynthesizedAt'
     */
    readonly synthesizedAt: $PropType['timestamp'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'SynthesizeUri'
     */
    readonly synthesizeUri: $PropType['string'] | undefined;
    /**
     *   property status: active
     *
     *   display name: 'ValidationDigest'
     */
    readonly validationDigest: $PropType['string'] | undefined;
  }
  export type StrictProps = Props;

  export interface ObjectSet extends $ObjectSet<SynthesisRecord, SynthesisRecord.ObjectSet> {}

  export type OsdkInstance<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SynthesisRecord.Props = keyof SynthesisRecord.Props,
  > = $Osdk.Instance<SynthesisRecord, OPTIONS, K>;

  /** @deprecated use OsdkInstance */
  export type OsdkObject<
    OPTIONS extends never | '$rid' = never,
    K extends keyof SynthesisRecord.Props = keyof SynthesisRecord.Props,
  > = OsdkInstance<OPTIONS, K>;
}

export interface SynthesisRecord extends $ObjectTypeDefinition {
  osdkMetadata: typeof $osdkMetadata;
  type: 'object';
  apiName: 'SynthesisRecord';
  primaryKeyApiName: 'artifactId';
  primaryKeyType: 'string';
  __DefinitionMetadata?: {
    objectSet: SynthesisRecord.ObjectSet;
    props: SynthesisRecord.Props;
    linksType: SynthesisRecord.Links;
    strictProps: SynthesisRecord.StrictProps;
    requiredProps: 'artifactId';
    apiName: 'SynthesisRecord';
    description: 'Stage 2 vascular synthesis artifact (cloud.itonami.ki.synthesis) with integer permille confidence (0..1000) linked to an upstream AbsorbRecord.';
    displayName: 'Synthesis Record';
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
      absorbRecord: $ObjectMetadata.Link<AbsorbRecord, false>;
      blooms: $ObjectMetadata.Link<BloomRecord, true>;
    };
    pluralDisplayName: '';
    primaryKeyApiName: 'artifactId';
    primaryKeyType: 'string';
    properties: {
      /**
       *   property status: active
       *
       *   display name: 'AbsorbId'
       */
      absorbId: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ArtifactId'
       */
      artifactId: $PropertyDef<'string', 'non-nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ConfidencePermille'
       */
      confidencePermille: $PropertyDef<'integer', 'nullable', 'single'>;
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
       *   display name: 'Model'
       */
      model: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'Synthesis'
       */
      synthesis: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SynthesisDid'
       */
      synthesisDid: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SynthesisRkey'
       */
      synthesisRkey: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SynthesizedAt'
       */
      synthesizedAt: $PropertyDef<'timestamp', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'SynthesizeUri'
       */
      synthesizeUri: $PropertyDef<'string', 'nullable', 'single'>;
      /**
       *   property status: active
       *
       *   display name: 'ValidationDigest'
       */
      validationDigest: $PropertyDef<'string', 'nullable', 'single'>;
    };
    rid: 'ri.SynthesisRecord';
    status: 'ACTIVE';
    titleProperty: 'artifactId';
    type: 'object';
    visibility: undefined;
  };
}

export const SynthesisRecord = {
  type: 'object',
  apiName: 'SynthesisRecord',
  osdkMetadata: $osdkMetadata,
  primaryKeyApiName: 'artifactId',
  primaryKeyType: 'string',
  internalDoNotUseMetadata: {
    rid: 'ri.SynthesisRecord',
  },
} satisfies SynthesisRecord & { internalDoNotUseMetadata: { rid: string } } as SynthesisRecord;
