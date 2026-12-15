/** A store's team: its members and the invitations it has sent. */

export type StoreMember = {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  roleId: string;
  roleName: string;
  isOwner: boolean;
  status: string;
  createdAt: string;
};

export type StoreInvite = {
  id: string;
  email: string;
  roleId: string;
  roleName: string;
  invitedByName: string;
  expiresAt: string;
  createdAt: string;
};

/** What an invite link shows before anyone signs in. */
export type StoreInviteLookup = {
  storeId: string;
  storeName: string;
  roleName: string;
  email: string;
  invitedByName: string;
  expiresAt: string;
  hasAccount: boolean;
};

export const readMembers = () => "/store-users";

export function changeMemberRole(id: string, roleId: string) {
  return { endpoint: `/store-users/${id}`, method: "PATCH" as const, body: { roleId: roleId } };
}

export function removeMember(id: string) {
  return { endpoint: `/store-users/${id}`, method: "DELETE" as const };
}

export const readInvites = () => "/store-invites";

export function createInvite(payload: { email: string; roleId: string }) {
  return { endpoint: "/store-invites", method: "POST" as const, body: payload };
}

export function resendInvite(id: string) {
  return { endpoint: `/store-invites/${id}/resend`, method: "POST" as const };
}

export function revokeInvite(id: string) {
  return { endpoint: `/store-invites/${id}`, method: "DELETE" as const };
}

// The invite token goes in the body, never the URL, so it stays out of server logs.

export function lookupInvite(token: string) {
  return { endpoint: "/store-invites/lookup", method: "POST" as const, body: { token } };
}

export function acceptInvite(token: string) {
  return { endpoint: "/store-invites/accept", method: "POST" as const, body: { token } };
}

export function declineInvite(token: string) {
  return { endpoint: "/store-invites/decline", method: "POST" as const, body: { token } };
}

export function registerFromInvite(payload: {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
}) {
  return { endpoint: "/store-invites/register", method: "POST" as const, body: payload };
}
