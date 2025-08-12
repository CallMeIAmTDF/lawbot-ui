"use client"
import React, { useEffect, useState, useMemo } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle
} from "@/components/ui/dialog";

interface UserResponse {
    id: string;
    email: string;
    name: string;
    dob: string; // ISO date string
    avatar: string;
    no_password: boolean;
    is_locked: boolean;
}
interface ConfirmLockModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    userId: string | null;
    lock: boolean;
    onConfirm: () => void;
}

function ConfirmLockModal({ open, onOpenChange, userId, lock, onConfirm }: ConfirmLockModalProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Xác nhận {lock ? "khóa" : "mở khóa"} tài khoản</DialogTitle>
                    <DialogDescription>
                        Bạn có chắc chắn muốn {lock ? "khóa" : "mở khóa"} tài khoản này? Hành động này có thể ảnh hưởng đến quyền truy cập của người dùng.
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>Hủy</Button>
                    <Button variant={lock ? "destructive" : "default"} onClick={onConfirm}>
                        {lock ? "Khóa" : "Mở khóa"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
export default function UserManagement() {
    const [users, setUsers] = useState<UserResponse[]>([]);
    const [search, setSearch] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
    const [lockAction, setLockAction] = useState<boolean>(true);
    const pageSize = 10;

    const fetchUsers = async () => {
        try {
            const data = await apiGet<UserResponse[]>("/admin/users");
            setUsers(data);
        } catch (err) {
            console.error(err);
            toast.error("Không thể tải danh sách người dùng");
            window.localStorage.clear()
            window.location.href = "/signin";
        }
    };

    const handleToggleLock = (id: string, lock: boolean) => {
        setSelectedUserId(id);
        setLockAction(lock);
        setConfirmOpen(true);
    };

    const confirmToggleLock = async () => {
        if (!selectedUserId) return;
        try {
            await apiGet(`/admin/users/${selectedUserId}/lock`);
            toast.success(lockAction ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản");
            fetchUsers();
        } catch (err) {
            console.error(err);
            toast.error("Thao tác thất bại");
        } finally {
            setConfirmOpen(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        return users.filter(
            (u) =>
                u.name.toLowerCase().includes(search.toLowerCase()) ||
                u.email.toLowerCase().includes(search.toLowerCase())
        );
    }, [users, search]);

    const totalPages = Math.ceil(filteredUsers.length / pageSize) || 1;
    const paginatedUsers = filteredUsers.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    return (
        <div className="p-4">
            <h1 className="text-xl font-bold mb-4">Quản lý người dùng</h1>

            {/* Search */}
            <div className="mb-4 flex gap-2">
                <Input
                    placeholder="Tìm theo tên hoặc email..."
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="max-w-sm"
                />
            </div>

            {/* Table */}
            <div className="overflow-x-auto border rounded-lg shadow-sm">
                <table className="min-w-full text-sm">
                    <thead className="bg-gray-100">
                    <tr>
                        <th className="px-4 py-2 text-left">Tên</th>
                        <th className="px-4 py-2 text-left">Email</th>
                        <th className="px-4 py-2">Trạng thái</th>
                        <th className="px-4 py-2 text-center">Hành động</th>
                    </tr>
                    </thead>
                    <tbody>
                    {paginatedUsers.length > 0 ? (
                        paginatedUsers.map((user) => (
                            <tr
                                key={user.id}
                                className="border-t hover:bg-gray-50 transition"
                            >
                                <td className="px-4 py-2 flex items-center gap-2">
                                    {user.avatar && (
                                        <img
                                            src={user.avatar}
                                            alt={user.name}
                                            className="w-8 h-8 rounded-full object-cover"
                                        />
                                    )}
                                    {user.name}
                                </td>
                                <td className="px-4 py-2">{user.email}</td>
                                <td className="px-4 py-2 text-center">
                                    {user.is_locked ? (
                                        <span className="text-red-500 font-medium">Đã khóa</span>
                                    ) : (
                                        <span className="text-green-600 font-medium">Hoạt động</span>
                                    )}
                                </td>
                                <td className="px-4 py-2 text-center">
                                    {user.is_locked ? (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleToggleLock(user.id, false)}
                                        >
                                            Mở khóa
                                        </Button>
                                    ) : (
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleToggleLock(user.id, true)}
                                        >
                                            Khóa
                                        </Button>
                                    )}
                                </td>
                                <ConfirmLockModal
                                    open={confirmOpen}
                                    onOpenChange={setConfirmOpen}
                                    userId={selectedUserId}
                                    lock={lockAction}
                                    onConfirm={confirmToggleLock}
                                />
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan={6}
                                className="px-4 py-6 text-center text-gray-500"
                            >
                                Không có dữ liệu
                            </td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-center items-center gap-4 mt-4">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                >
                    Trước
                </Button>
                <span className="px-3 py-1 border rounded-md text-sm">
          Trang {currentPage} / {totalPages}
        </span>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                >
                    Sau
                </Button>
            </div>
        </div>
    );
}
