import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordBloom {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    artifactId: {
      displayName: 'ArtifactId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    bloomDid: {
      displayName: 'BloomDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    bloomId: {
      displayName: 'BloomId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    bloomRkey: {
      displayName: 'BloomRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    bloomUri: {
      displayName: 'BloomUri';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    egressPermitted: {
      displayName: 'EgressPermitted';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
    };
    executionMode: {
      displayName: 'ExecutionMode';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    governanceStatus: {
      displayName: 'GovernanceStatus';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    publishedAt: {
      displayName: 'PublishedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    ringId: {
      displayName: 'RingId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly artifactId: ActionParam.PrimitiveType<'string'>;

    readonly bloomDid: ActionParam.PrimitiveType<'string'>;

    readonly bloomId: ActionParam.PrimitiveType<'string'>;

    readonly bloomRkey: ActionParam.PrimitiveType<'string'>;

    readonly bloomUri: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly publishedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly ringId: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordBloom.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordBloom.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} artifactId
 * @param {ActionParam.PrimitiveType<"string">} bloomDid
 * @param {ActionParam.PrimitiveType<"string">} bloomId
 * @param {ActionParam.PrimitiveType<"string">} bloomRkey
 * @param {ActionParam.PrimitiveType<"string">} bloomUri
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"timestamp">} publishedAt
 * @param {ActionParam.PrimitiveType<"string">} ringId
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordBloom extends ActionDefinition<recordBloom.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordBloom';
    description: '';
    displayName: 'Record Bloom';
    modifiedEntities: {
      BloomRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: recordBloom.ParamsDefinition;
    rid: 'ri.action.record-bloom';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-bloom';

    signatures: recordBloom.Signatures;
  };
  apiName: 'recordBloom';
  type: 'action';
  unsanitizedApiName: 'record-bloom';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordBloom: recordBloom = {
  apiName: 'recordBloom',
  type: 'action',
  unsanitizedApiName: 'record-bloom',
  osdkMetadata: $osdkMetadata,
};
