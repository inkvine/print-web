export type LegalEntityStatus = "UNVERIFIED" | "PENDING" | "VERIFIED" | "REJECTED";

export type LegalEntity = {
  id: string;
  userId: string;
  legalName?: string | null;
  bvn?: string | null;
  cacNumber?: string | null;
  status: LegalEntityStatus;
  createdAt: string;
  updatedAt: string;
};

export type LegalEntityPayload = {
  legalName: string;
  bvn?: string;
  cacNumber?: string;
};

export function readCurrentLegalEntity() {
  return "/legal-entities";
}

export function createLegalEntity(payload: LegalEntityPayload) {
  return {
    endpoint: "/legal-entities",
    method: "POST" as const,
    body: payload,
  };
}

export function updateLegalEntity(id: string, payload: LegalEntityPayload) {
  return {
    endpoint: `/legal-entities/${id}`,
    method: "PATCH" as const,
    body: payload,
  };
}
