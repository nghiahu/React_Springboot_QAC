import React, { useEffect, useMemo, useState } from "react";
import { ArrowUp, ArrowDown } from "lucide-react";
import Pagination from "../../components/Pagination";
import type { RolePermission } from "../../interfaces/rolePermission.interface";
import {
  approveRolePermission,
  getRolePermissions,
  rejectRolePermission,
} from "@/apis/admins/rolePermission.api";

const RolePermissionPage: React.FC = () => {
  const [data, setData] = useState<RolePermission[]>([]);
  const [filterQuery, setFilterQuery] = useState("");
  const [sortColumn, setSortColumn] =
    useState<keyof RolePermission>("roleName");
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(5);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "PENDING" | "APPROVED" | "REJECTED"
  >("ALL");

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log(
          "[RolePermission] Fetching with token:",
          localStorage.getItem("accessToken"),
        );
        const res = await getRolePermissions({
          keyword: filterQuery,
          status: statusFilter === "ALL" ? undefined : statusFilter,
          page: currentPage - 1,
          size: rowsPerPage,
        });

        setData(res.data.content);
        setTotalPages(res.data.totalPages);
        console.log(res.data.content);
      } catch (error: any) {
        console.error("Failed to fetch role permissions:", error);
      }
    };

    fetchData();
  }, [filterQuery, statusFilter, currentPage, rowsPerPage]);

  const filteredData = useMemo(() => {
    const list = Array.isArray(data) ? [...data] : [];

    list.sort((a, b) => {
      if (!a[sortColumn] || !b[sortColumn]) return 0;
      if (a[sortColumn] < b[sortColumn])
        return sortDirection === "asc" ? -1 : 1;
      if (a[sortColumn] > b[sortColumn])
        return sortDirection === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [data, sortColumn, sortDirection]);

  const handleSort = (column: keyof RolePermission) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const SortIcon = ({ column }: { column: keyof RolePermission }) =>
    sortColumn === column ? (
      sortDirection === "asc" ? (
        <ArrowUp className="h-4 w-4 ml-1" />
      ) : (
        <ArrowDown className="h-4 w-4 ml-1" />
      )
    ) : null;

  const handleApprove = async (item: RolePermission) => {
    try {
      await approveRolePermission(item);
      setData((prev) =>
        prev.map((rp) =>
          rp.id === item.id ? { ...rp, status: "APPROVED" } : rp,
        ),
      );
    } catch (err) {
      console.error("Approve failed", err);
    }
  };

  const handleReject = async (item: RolePermission) => {
    try {
      await rejectRolePermission(item);
      setData((prev) =>
        prev.map((rp) =>
          rp.id === item.id ? { ...rp, status: "REJECTED" } : rp,
        ),
      );
    } catch (err) {
      console.error("Reject failed", err);
    }
  };

  return (
    <div className="p-8 bg-white min-h-screen">
      {/* Header */}
      <div className="flex justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Role Permission</h1>
          <p className="text-sm text-gray-500">
            Manage permissions for each role.
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="mb-4 flex gap-3 items-center">
        {/* Search */}
        <input
          value={filterQuery}
          onChange={(e) => setFilterQuery(e.target.value)}
          placeholder="Search permission..."
          className="px-4 py-2 border rounded-md w-full max-w-sm"
        />

        {/* Status filter */}
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as any)
            setCurrentPage(1)
          }}
          className="px-3 py-2 border rounded-md"
        >
          <option value="ALL">All status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {/* Table */}
      <div className="border rounded-lg overflow-visible">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3 text-left">User</th>
              <th
                onClick={() => handleSort("roleName")}
                className="px-4 py-3 text-left cursor-pointer"
              >
                <div className="flex items-center">
                  Role <SortIcon column="roleName" />
                </div>
              </th>
              <th
                onClick={() => handleSort("text")}
                className="px-4 py-3 text-left cursor-pointer"
              >
                <div className="flex items-center">
                  Permission <SortIcon column="text" />
                </div>
              </th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created Date</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {filteredData.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-4 py-3">
                  <div className="flex flex-col">
                    <span className="font-medium">{item.fullName || "—"}</span>
                    <span className="text-xs text-gray-500">
                      @{item.username}
                    </span>
                  </div>
                </td>

                <td className="px-4 py-3 font-medium">{item.roleName}</td>
                <td className="px-4 py-3">{item.text}</td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                      item.status === "APPROVED"
                        ? "bg-green-100 text-green-700"
                        : item.status === "PENDING"
                          ? "bg-yellow-100 text-yellow-700"
                          : "bg-red-100 text-red-700"
                    }`}
                  >
                    {item.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">
                  {item.createdDate
                    ? new Date(item.createdDate).toLocaleString("vi-VN")
                    : "—"}
                </td>
                <td className="px-4 py-3">
                  {item.status === "PENDING" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(item)}
                        className="px-3 py-1 text-xs font-medium rounded-md
                   bg-green-100 text-green-700 hover:bg-green-200"
                      >
                        Approve
                      </button>

                      <button
                        onClick={() => handleReject(item)}
                        className="px-3 py-1 text-xs font-medium rounded-md
                   bg-red-100 text-red-700 hover:bg-red-200"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        rowsPerPage={rowsPerPage}
        onPageChange={setCurrentPage}
        onRowsPerPageChange={(value) => {
          setRowsPerPage(value);
          setCurrentPage(1);
        }}
      />
    </div>
  );
};

export default RolePermissionPage;
