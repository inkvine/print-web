import { generateUrl } from ".";

export type Store = {
  id: string;
  userId: string;
  legalEntityId?: string;
  name: string;
  description?: string | null;
  logo?: string | null;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export function readStores() {
  return generateUrl("/stores");
}

export function createStore(payload: {
  name: string;
  description?: string | null;
  logo?: string | null;
  status?: string;
}) {
  return { endpoint: "/api/stores", method: "POST" as const, body: payload };
}

export function updateStore(
  id: string,
  payload: Partial<Omit<Store, "id" | "userId" | "createdAt" | "updatedAt">>,
): { endpoint: string; method: "PATCH"; body: typeof payload } {
  return { endpoint: `/stores/${id}`, method: "PATCH", body: payload };
}

export function deleteStore(id: string) {
  return { endpoint: `/api/stores/${id}`, method: "DELETE" as const };
}

export function readStoreById(id: string) {
  return generateUrl(`/stores/${id}`);
}

export function readStoreByUserId() {
  return generateUrl("/stores/me");
}
