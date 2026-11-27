import { generateUrl } from ".";

export type RolePrivilege = {
  id: string;
  roleId: string;
  privilegeCode: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export function readRolePrivilegesByRole(roleId: string) {
  return generateUrl(`/roles/${roleId}/privileges`);
}

export function readRolesByPrivilege(privilegeCode: string) {
  return generateUrl(`/privileges/${privilegeCode}/roles`);
}

export function createRolePrivilege(roleId: string, payload: { privilegeCodes: string[] }) {
  return {
    endpoint: `/roles/${roleId}/privileges`,
    method: "POST" as const,
    body: payload,
  };
}

export function deleteRolePrivilege(roleId: string, privilegeCode: string) {
  return {
    endpoint: `/roles/${roleId}/privileges/${privilegeCode}`,
    method: "DELETE" as const,
  };
}
