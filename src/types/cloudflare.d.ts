/**
 * Minimal type shim for the "cloudflare:workers" module and global Durable Object types.
 *
 * This file provides small, permissive type definitions for DurableObject-related
 * constructs used by the template (e.g. GlobalDurableObject, DurableObjectNamespace, DurableObjectState).
 *
 * NOTE: These are intentionally lightweight and permissive to avoid touching the
 * real runtime implementation. They exist solely to keep the TypeScript compiler
 * satisfied in the developer environment.
 *
 * Do not export runtime behaviour from here — this is only a compile-time shim.
 */
declare module 'cloudflare:workers' {
  // A Durable Object id may be represented in various ways in runtime APIs.
  export type DurableObjectId = string | { toString(): string };
  // Minimal storage interface used by the template's core-utils.
  export interface DurableObjectStorage {
    get<T = any>(key: string): Promise<T | undefined>;
    put(key: string, value: any): Promise<void>;
    delete(key: string): Promise<void>;
    // Returns a Map-like listing of keys -> values (template expects Map<string, unknown>)
    list(opts?: Record<string, unknown>): Promise<Map<string, unknown>>;
    // Transactional helper used by core-utils.
    transaction<T>(fn: (txn: DurableObjectStorage) => Promise<T>): Promise<T>;
    // Convenience for clearing the storage (used in indexDrop).
    deleteAll?(): Promise<void>;
  }
  // The DurableObjectState passed to DurableObject constructors (ctx in the template).
  export interface DurableObjectState {
    storage: DurableObjectStorage;
    // Generic metadata; runtime has more but not required here.
    id?: DurableObjectId;
  }
  /**
   * Generic DurableObject base class.
   * Template code extends this class (see worker/core-utils.ts).
   * The shape here is intentionally minimal.
   */
  export class DurableObject<TEnv = any, TState = any> {
    constructor(state: DurableObjectState, env: TEnv);
    // Template references 'ctx' property on instances.
    ctx: DurableObjectState;
    env: TEnv;
  }
  // Minimal stub type representing a Durable Object stub returned by namespace.get(id).
  export interface DurableObjectStub<T = any> {
    // Methods used by the template's core-utils:
    casPut?(key: string, expectedV: number, data: any): Promise<{ ok: boolean; v: number }>;
    getDoc?<U = any>(key: string): Promise<{ v: number; data: U } | null>;
    has?(key: string): Promise<boolean>;
    del?(key: string): Promise<boolean>;
    indexAddBatch?(items: any[]): Promise<void>;
    indexRemoveBatch?(items: any[]): Promise<number>;
    listPrefix?(prefix: string, startAfter?: string | null, limit?: number): Promise<{ keys: string[]; next: string | null }>;
    // The stub may expose other runtime methods; keep the type permissive.
    [key: string]: any;
  }
  // Minimal namespace type used to obtain stubs.
  export interface DurableObjectNamespace<T = any> {
    idFromName(name: string): DurableObjectId;
    get(id: DurableObjectId): DurableObjectStub<T>;
    // Some runtimes also expose newUniqueId etc; omitted for brevity.
  }
}
// Also expose these types in the global scope so unqualified references compile.
declare global {
  // Expose the DurableObject constructor type globally.
  const DurableObject: typeof import('cloudflare:workers').DurableObject;
  // Type aliases for convenience in global scope (used by some code paths).
  type DurableObjectNamespace<T = any> = import('cloudflare:workers').DurableObjectNamespace<T>;
  type DurableObjectState = import('cloudflare:workers').DurableObjectState;
  type DurableObjectStub<T = any> = import('cloudflare:workers').DurableObjectStub<T>;
}
export {}; // Make this file a module