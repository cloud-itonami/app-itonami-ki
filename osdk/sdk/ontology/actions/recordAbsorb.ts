import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordAbsorb {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    absorbDid: {
      displayName: 'AbsorbDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    absorbedAt: {
      displayName: 'AbsorbedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    absorbId: {
      displayName: 'AbsorbId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    absorbRkey: {
      displayName: 'AbsorbRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    absorbUri: {
      displayName: 'AbsorbUri';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    content: {
      displayName: 'Content';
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
    inputKind: {
      displayName: 'InputKind';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    localOnlyStorageKey: {
      displayName: 'LocalOnlyStorageKey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    sourceVertexId: {
      displayName: 'SourceVertexId';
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
    readonly absorbDid: ActionParam.PrimitiveType<'string'>;

    readonly absorbedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly absorbId: ActionParam.PrimitiveType<'string'>;

    readonly absorbRkey: ActionParam.PrimitiveType<'string'>;

    readonly absorbUri: ActionParam.PrimitiveType<'string'>;

    readonly content: ActionParam.PrimitiveType<'string'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly inputKind: ActionParam.PrimitiveType<'string'>;

    readonly localOnlyStorageKey: ActionParam.PrimitiveType<'string'>;

    readonly sourceVertexId: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordAbsorb.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordAbsorb.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} absorbDid
 * @param {ActionParam.PrimitiveType<"timestamp">} absorbedAt
 * @param {ActionParam.PrimitiveType<"string">} absorbId
 * @param {ActionParam.PrimitiveType<"string">} absorbRkey
 * @param {ActionParam.PrimitiveType<"string">} absorbUri
 * @param {ActionParam.PrimitiveType<"string">} content
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} inputKind
 * @param {ActionParam.PrimitiveType<"string">} localOnlyStorageKey
 * @param {ActionParam.PrimitiveType<"string">} sourceVertexId
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordAbsorb extends ActionDefinition<recordAbsorb.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordAbsorb';
    description: '';
    displayName: 'Record Absorb';
    modifiedEntities: {
      AbsorbRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: recordAbsorb.ParamsDefinition;
    rid: 'ri.action.record-absorb';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-absorb';

    signatures: recordAbsorb.Signatures;
  };
  apiName: 'recordAbsorb';
  type: 'action';
  unsanitizedApiName: 'record-absorb';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordAbsorb: recordAbsorb = {
  apiName: 'recordAbsorb',
  type: 'action',
  unsanitizedApiName: 'record-absorb',
  osdkMetadata: $osdkMetadata,
};
