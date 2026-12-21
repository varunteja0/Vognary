import type { PhotoRole } from "@/lib/supplier/workspace-types";

/** A dispatch saved on the phone first, so a dead signal at the loading bay never loses it. */
export type QueuedDispatch = {
  clientId: string;
  workspaceId: string;
  invoiceNo: string;
  cartons: string;
  vehicleNo: string;
  transporter: string;
  place: string;
  sealNo: string;
  dispatchedAt: string;
  photos: Partial<Record<PhotoRole, Blob>>;
  error: string | null;
};

const DB_NAME = "vognary-dispatch";
const STORE = "queue";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE)) request.result.createObjectStore(STORE, { keyPath: "clientId" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, act: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      const request = act(tx.objectStore(STORE));
      tx.oncomplete = () => resolve(request.result);
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function listQueued(workspaceId: string): Promise<QueuedDispatch[]> {
  const all = await withStore<QueuedDispatch[]>("readonly", store => store.getAll() as IDBRequest<QueuedDispatch[]>);
  return all.filter(item => item.workspaceId === workspaceId).sort((a, b) => a.dispatchedAt.localeCompare(b.dispatchedAt));
}

export const putQueued = (item: QueuedDispatch) => withStore("readwrite", store => store.put(item)).then(() => undefined);

export const removeQueued = (clientId: string) => withStore("readwrite", store => store.delete(clientId)).then(() => undefined);

export function dispatchForm(item: QueuedDispatch): FormData {
  const form = new FormData();
  form.set("clientId", item.clientId);
  form.set("invoiceNo", item.invoiceNo);
  form.set("dispatchedAt", item.dispatchedAt);
  for (const [name, value] of [["cartons", item.cartons], ["vehicleNo", item.vehicleNo], ["transporter", item.transporter], ["place", item.place], ["sealNo", item.sealNo]] as const) {
    if (value.trim()) form.set(name, value.trim());
  }
  for (const [role, blob] of Object.entries(item.photos)) {
    if (blob) form.set(role, blob, `${role}.jpg`);
  }
  return form;
}
