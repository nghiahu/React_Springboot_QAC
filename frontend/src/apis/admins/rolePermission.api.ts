import { RolePermission } from "@/interfaces/rolePermission.interface";
import api from "@/services/api"

export const getRolePermissions = async (params: {
  keyword?: string;
  status?: string;
  page: number;
  size: number;
}) => {
  const response = await api.get("/role-permissions", {
    params: {
      page: params.page,
      size: params.size,
      sort: "createdDate",
      direction: "desc",
      keyword: params.keyword || "",
      ...(params.status !== "ALL" && { status: params.status }),
    },
  });
  return response.data;
};

export const approveRolePermission = async (rolePermission: RolePermission) => {
    // Gửi object với User được set đúng cách
    const payload = {
        id: rolePermission.id,
        roleName: rolePermission.roleName,
        text: rolePermission.text,
        status: rolePermission.status,
        user: {
            id: rolePermission.userId
        }
    };
    const response = await api.post(`/role-permissions/approve`, payload);
    return response.data;
}

export const rejectRolePermission = async (rolePermission: RolePermission) => {
    // Gửi object với User được set đúng cách
    const payload = {
        id: rolePermission.id,
        roleName: rolePermission.roleName,
        text: rolePermission.text,
        status: rolePermission.status,
        user: {
            id: rolePermission.userId
        }
    };
    const response = await api.post(`/role-permissions/reject`, payload);
    return response.data;
}