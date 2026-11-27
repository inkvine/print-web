import { generateUrl } from ".";

export type UserAddress = {
  id: string;
  userId: string;
  label?: string | null;
  recipientName: string;
  phoneNumber?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  /** Null on addresses saved before LGAs were collected. */
  lga?: string | null;
  state: string;
  postalCode?: string | null;
  countryCode: string;
  isDefault: boolean;
};

export type UserAddressCreatePayload = {
  label?: string | null;
  recipientName: string;
  phoneNumber?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  lga: string;
  state: string;
  postalCode?: string | null;
  countryCode?: string;
  isDefault?: boolean;
};

export type UserAddressUpdatePayload = Partial<UserAddressCreatePayload>;

export function readUserAddresses() {
  return generateUrl("/addresses");
}

export function readUserAddressById(id: string) {
  return generateUrl(`/addresses/${id}`);
}

export function createUserAddress(payload: UserAddressCreatePayload) {
  return { endpoint: "/addresses", method: "POST" as const, body: payload };
}

export function updateUserAddress(id: string, payload: UserAddressUpdatePayload) {
  return { endpoint: `/addresses/${id}`, method: "PATCH" as const, body: payload };
}

export function deleteUserAddress(id: string) {
  return { endpoint: `/addresses/${id}`, method: "DELETE" as const };
}

export function setDefaultUserAddress(id: string) {
  return { endpoint: `/addresses/${id}/set-default`, method: "POST" as const };
}

export type SellerAddress = {
  id: string;
  sellerId: string;
  label: string;
  phoneNumber?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  /** Null on addresses saved before LGAs were collected. */
  lga?: string | null;
  state: string;
  postalCode?: string | null;
  countryCode: string;
  isPrimary: boolean;
  pickupEnabled: boolean;
};

export type SellerAddressCreatePayload = {
  label: string;
  phoneNumber?: string | null;
  line1: string;
  line2?: string | null;
  city: string;
  lga: string;
  state: string;
  postalCode?: string | null;
  countryCode?: string;
  isPrimary?: boolean;
  pickupEnabled?: boolean;
};

export type SellerAddressUpdatePayload = Partial<SellerAddressCreatePayload>;

export function readSellerPickupLocation(sellerId: string) {
  return generateUrl(`/sellers/${sellerId}/pickup-location`);
}

export function readSellerAddresses(params?: { page?: number; size?: number }) {
  return generateUrl("/seller-addresses", params);
}

export function readSellerAddressById(id: string) {
  return generateUrl(`/seller-addresses/${id}`);
}

export function createSellerAddress(payload: SellerAddressCreatePayload) {
  return { endpoint: "/seller-addresses", method: "POST" as const, body: payload };
}

export function updateSellerAddress(id: string, payload: SellerAddressUpdatePayload) {
  return { endpoint: `/seller-addresses/${id}`, method: "PATCH" as const, body: payload };
}

export function deleteSellerAddress(id: string) {
  return { endpoint: `/seller-addresses/${id}`, method: "DELETE" as const };
}

export function setPrimarySellerAddress(id: string) {
  return { endpoint: `/seller-addresses/${id}/set-primary`, method: "POST" as const };
}

export function formatAddressLine(
  address: Pick<UserAddress, "line1" | "line2" | "city" | "lga" | "state" | "postalCode">,
) {
  // The LGA often shares the city's name (Ikeja, Ikeja); show it once.
  const lga =
    address.lga && address.lga.toLowerCase() !== address.city.trim().toLowerCase()
      ? address.lga
      : null;
  const parts = [
    address.line1,
    address.line2,
    address.city,
    lga,
    address.state,
    address.postalCode,
  ].filter(Boolean);
  return parts.join(", ");
}
