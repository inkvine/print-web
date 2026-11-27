/** A store's team: its members and the invitations it has sent. */

export type SellerMember = {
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

export type SellerInvite = {
  id: string;
  email: string;
  roleId: string;
  roleName: string;
  invitedByName: string;
  expiresAt: string;
  createdAt: string;
};

/** What an invite link shows before anyone signs in. */
export type SellerInviteLookup = {
  sellerId: string;
  sellerName: string;
  roleName: string;
  email: string;
  invitedByName: string;
  expiresAt: string;
  hasAccount: boolean;
};

export const readMembers = () => "/seller-users";

export function changeMemberRole(id: string, roleId: string) {
  return { endpoint: `/seller-users/${id}`, method: "PATCH" as const, body: { roleId: roleId } };
}

export function removeMember(id: string) {
  return { endpoint: `/seller-users/${id}`, method: "DELETE" as const };
}

export const readInvites = () => "/seller-invites";

export function createInvite(payload: { email: string; roleId: string }) {
  return { endpoint: "/seller-invites", method: "POST" as const, body: payload };
}

export function resendInvite(id: string) {
  return { endpoint: `/seller-invites/${id}/resend`, method: "POST" as const };
}

export function revokeInvite(id: string) {
  return { endpoint: `/seller-invites/${id}`, method: "DELETE" as const };
}

// The invite token goes in the body, never the URL, so it stays out of server logs.

export function lookupInvite(token: string) {
  return { endpoint: "/seller-invites/lookup", method: "POST" as const, body: { token } };
}

export function acceptInvite(token: string) {
  return { endpoint: "/seller-invites/accept", method: "POST" as const, body: { token } };
}

export function declineInvite(token: string) {
  return { endpoint: "/seller-invites/decline", method: "POST" as const, body: { token } };
}

export function registerFromInvite(payload: {
  token: string;
  firstName: string;
  lastName: string;
  password: string;
}) {
  return { endpoint: "/seller-invites/register", method: "POST" as const, body: payload };
}
