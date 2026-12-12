import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordRingSnapshot {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    createdAt: {
      displayName: 'CreatedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    domainParityVerified: {
      displayName: 'DomainParityVerified';
      multiplicity: false;
      nullable: false;
      type: 'boolean';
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
    executionPlane: {
      displayName: 'ExecutionPlane';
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
    period: {
      displayName: 'Period';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ringDid: {
      displayName: 'RingDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ringId: {
      displayName: 'RingId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ringRkey: {
      displayName: 'RingRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    ringUri: {
      displayName: 'RingUri';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    snapshotCount: {
      displayName: 'SnapshotCount';
      multiplicity: false;
      nullable: false;
      type: 'integer';
    };
    snapshotEndAt: {
      displayName: 'SnapshotEndAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    snapshotStartAt: {
      displayName: 'SnapshotStartAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    validationDigest: {
      displayName: 'ValidationDigest';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
  };

  export interface Params {
    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly domainParityVerified: ActionParam.PrimitiveType<'boolean'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly executionPlane: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly period: ActionParam.PrimitiveType<'string'>;

    readonly ringDid: ActionParam.PrimitiveType<'string'>;

    readonly ringId: ActionParam.PrimitiveType<'string'>;

    readonly ringRkey: ActionParam.PrimitiveType<'string'>;

    readonly ringUri: ActionParam.PrimitiveType<'string'>;

    readonly snapshotCount: ActionParam.PrimitiveType<'integer'>;

    readonly snapshotEndAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly snapshotStartAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordRingSnapshot.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordRingSnapshot.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} domainParityVerified
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} executionPlane
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} period
 * @param {ActionParam.PrimitiveType<"string">} ringDid
 * @param {ActionParam.PrimitiveType<"string">} ringId
 * @param {ActionParam.PrimitiveType<"string">} ringRkey
 * @param {ActionParam.PrimitiveType<"string">} ringUri
 * @param {ActionParam.PrimitiveType<"integer">} snapshotCount
 * @param {ActionParam.PrimitiveType<"timestamp">} snapshotEndAt
 * @param {ActionParam.PrimitiveType<"timestamp">} snapshotStartAt
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordRingSnapshot extends ActionDefinition<recordRingSnapshot.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordRingSnapshot';
    description: '';
    displayName: 'Record Ring Snapshot';
    modifiedEntities: {
      RingSnapshot: {
        created: true;
        modified: false;
      };
    };
    parameters: recordRingSnapshot.ParamsDefinition;
    rid: 'ri.action.record-ring-snapshot';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-ring-snapshot';

    signatures: recordRingSnapshot.Signatures;
  };
  apiName: 'recordRingSnapshot';
  type: 'action';
  unsanitizedApiName: 'record-ring-snapshot';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordRingSnapshot: recordRingSnapshot = {
  apiName: 'recordRingSnapshot',
  type: 'action',
  unsanitizedApiName: 'record-ring-snapshot',
  osdkMetadata: $osdkMetadata,
};
