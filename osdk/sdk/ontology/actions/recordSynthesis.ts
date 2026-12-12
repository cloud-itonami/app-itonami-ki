import type {
  ActionDefinition,
  ActionMetadata,
  ActionParam,
  ActionReturnTypeForOptions,
  ApplyActionOptions,
  ApplyBatchActionOptions,
} from '@osdk/client';
import { $osdkMetadata } from '../../OntologyMetadata.js';

export namespace recordSynthesis {
  // Represents the definition of the parameters for the action
  export type ParamsDefinition = {
    absorbId: {
      displayName: 'AbsorbId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    artifactId: {
      displayName: 'ArtifactId';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    confidencePermille: {
      displayName: 'ConfidencePermille';
      multiplicity: false;
      nullable: false;
      type: 'integer';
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
    model: {
      displayName: 'Model';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    synthesis: {
      displayName: 'Synthesis';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    synthesisDid: {
      displayName: 'SynthesisDid';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    synthesisRkey: {
      displayName: 'SynthesisRkey';
      multiplicity: false;
      nullable: false;
      type: 'string';
    };
    synthesizedAt: {
      displayName: 'SynthesizedAt';
      multiplicity: false;
      nullable: false;
      type: 'timestamp';
    };
    synthesizeUri: {
      displayName: 'SynthesizeUri';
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
    readonly absorbId: ActionParam.PrimitiveType<'string'>;

    readonly artifactId: ActionParam.PrimitiveType<'string'>;

    readonly confidencePermille: ActionParam.PrimitiveType<'integer'>;

    readonly createdAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly egressPermitted: ActionParam.PrimitiveType<'boolean'>;

    readonly executionMode: ActionParam.PrimitiveType<'string'>;

    readonly governanceStatus: ActionParam.PrimitiveType<'string'>;

    readonly model: ActionParam.PrimitiveType<'string'>;

    readonly synthesis: ActionParam.PrimitiveType<'string'>;

    readonly synthesisDid: ActionParam.PrimitiveType<'string'>;

    readonly synthesisRkey: ActionParam.PrimitiveType<'string'>;

    readonly synthesizedAt: ActionParam.PrimitiveType<'timestamp'>;

    readonly synthesizeUri: ActionParam.PrimitiveType<'string'>;

    readonly validationDigest: ActionParam.PrimitiveType<'string'>;
  }

  // Represents a fqn of the action
  export interface Signatures {
    applyAction<OP extends ApplyActionOptions>(
      args: recordSynthesis.Params,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;

    batchApplyAction<OP extends ApplyBatchActionOptions>(
      args: ReadonlyArray<recordSynthesis.Params>,
      options?: OP,
    ): Promise<ActionReturnTypeForOptions<OP>>;
  }
}

/**
 *
 * @param {ActionParam.PrimitiveType<"string">} absorbId
 * @param {ActionParam.PrimitiveType<"string">} artifactId
 * @param {ActionParam.PrimitiveType<"integer">} confidencePermille
 * @param {ActionParam.PrimitiveType<"timestamp">} createdAt
 * @param {ActionParam.PrimitiveType<"boolean">} egressPermitted
 * @param {ActionParam.PrimitiveType<"string">} executionMode
 * @param {ActionParam.PrimitiveType<"string">} governanceStatus
 * @param {ActionParam.PrimitiveType<"string">} model
 * @param {ActionParam.PrimitiveType<"string">} synthesis
 * @param {ActionParam.PrimitiveType<"string">} synthesisDid
 * @param {ActionParam.PrimitiveType<"string">} synthesisRkey
 * @param {ActionParam.PrimitiveType<"timestamp">} synthesizedAt
 * @param {ActionParam.PrimitiveType<"string">} synthesizeUri
 * @param {ActionParam.PrimitiveType<"string">} validationDigest
 */
export interface recordSynthesis extends ActionDefinition<recordSynthesis.Signatures> {
  __DefinitionMetadata?: {
    apiName: 'recordSynthesis';
    description: '';
    displayName: 'Record Synthesis';
    modifiedEntities: {
      SynthesisRecord: {
        created: true;
        modified: false;
      };
    };
    parameters: recordSynthesis.ParamsDefinition;
    rid: 'ri.action.record-synthesis';
    status: 'ACTIVE';
    type: 'action';
    unsanitizedApiName: 'record-synthesis';

    signatures: recordSynthesis.Signatures;
  };
  apiName: 'recordSynthesis';
  type: 'action';
  unsanitizedApiName: 'record-synthesis';
  osdkMetadata: typeof $osdkMetadata;
}

export const recordSynthesis: recordSynthesis = {
  apiName: 'recordSynthesis',
  type: 'action',
  unsanitizedApiName: 'record-synthesis',
  osdkMetadata: $osdkMetadata,
};
