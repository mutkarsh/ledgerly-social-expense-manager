/**
 * Minimal TypeScript shim for the "cloudflare:workers" module.
 *
 * This file declares the module used by worker code:
 *   import { DurableObject } from 'cloudflare:workers';
 *
 * It provides lightweight, permissive types for Durable Objects that satisfy the
 * typechecker for the template's core-utils and entities. These types are intended
 * only for compile-time checks and do not implement runtime behaviour.
 *
 * Place this file under `worker/` so the worker TypeScript compilation unit picks it up.
 */
declare module 'cloudflare:workers' {
  /**
   * Durable Object id representation (string or object with toString).
   */
  export type DurableObjectId = string | { toString(): string };
  /**
   * Minimal storage interface used by core-utils.ts.
   * The real runtime API is richer; this is intentionally small and permissive.
   */
  export interface DurableObjectStorage {
    get<T = any>(key: string): Promise<T | undefined>;
    put(key: string, value: any): Promise<void>;
    delete(key: string): Promise<void>;
    /**
     * List keys (template expects a Map<string, unknown>).
     * Implementations in tests/mocks may return a Map.
     */
    list(opts?: Record<string, unknown>): Promise<Map<string, unknown>>;
    /**
     * Transaction wrapper used by core-utils.casPut and other helpers.
     * The function receives a "transactional" storage object (shape compatible with DurableObjectStorage).
     */
    transaction<T>(fn: (txn: DurableObjectStorage) => Promise<T>): Promise<T>;
    /**
     * Optional convenience method to delete all keys; used by indexDrop in template.
     */
    deleteAll?(): Promise<void>;
  }
  /**
   * DurableObjectState passed to DurableObject constructors (ctx in template).
   */
  export interface DurableObjectState {
    storage: DurableObjectStorage;
    // optional metadata - runtime exposes more fields; not required here.
    id?: DurableObjectId;
  }
  /**
   * Minimal stub type representing a Durable Object stub returned by namespace.get(id).
   * Template's core-utils uses several methods on the stub; expose them here.
   */
  export interface DurableObjectStub<T = any> {
    /**
     * CAS helper used by core-utils: casPut(key, expectedV, data) => { ok, v }
     * May be implemented on the stub in the provided runtime shim.
     */
    casPut?(key: string, expectedV: number, data: any): Promise<{ ok: boolean; v: number }>;
    /**
     * Fetch a stored document.
     */
    getDoc?<U = any>(key: string): Promise<{ v: number; data: U } | null>;
    has?(key: string): Promise<boolean>;
    del?(key: string): Promise<boolean>;
    /**
     * Index helpers used by the Index entity.
     */
    indexAddBatch?(items: any[]): Promise<void>;
    indexRemoveBatch?(items: any[]): Promise<number>;
    /**
     * List prefix helper used by Index.page
     */
    listPrefix?(prefix: string, startAfter?: string | null, limit?: number): Promise<{ keys: string[]; next: string | null }>;
    // Allow additional properties to keep the type permissive for runtime stubs
    [key: string]: any;
  }
  /**
   * Minimal namespace type used to obtain Durable Object stubs by name/id.
   */
  export interface DurableObjectNamespace<T = any> {
    idFromName(name: string): DurableObjectId;
    get(id: DurableObjectId): DurableObjectStub<T>;
    // Other runtime helpers (newUniqueId, idFromString) are omitted intentionally.
  }
  /**
   * Minimal DurableObject base class that worker code extends.
   * The real runtime exposes more behavior; we only model what the template needs.
   */
  export class DurableObject<TEnv = any, TState = any> {
    constructor(state: DurableObjectState, env: TEnv);
    // Template accesses ctx and env on instances.
    ctx: DurableObjectState;
    env: TEnv;
  }
}
export {}; // Ensure this file is treated as a module