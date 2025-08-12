"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {Home, Users, FileText, LayoutDashboard, LogOut} from "lucide-react";
import clsx from "clsx";
import React from "react";

const menuItems = [
    { label: "Trang chủ", href: "/admin", icon: Home },
    { label: "Quản lý người dùng", href: "/admin/users", icon: Users },
    { label: "Quản lý file", href: "/admin/files", icon: FileText },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        window.location.href = "/signin";
    };

    return (
        <div className="h-screen w-60 bg-white border-r shadow-sm flex flex-col">
            {/* Header */}
            <div className="flex items-center gap-2 px-4 py-3 border-b">
                <LayoutDashboard className="h-5 w-5 text-blue-600" />
                <span className="text-lg font-bold text-gray-800 tracking-wide">Admin Panel</span>
            </div>

            {/* Menu */}
            <nav className="flex-1 px-2 py-4 space-y-2">
                {menuItems.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={clsx(
                                "flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors",
                                active
                                    ? "bg-blue-100 text-blue-600"
                                    : "text-gray-700 hover:bg-gray-100 hover:text-blue-600"
                            )}
                        >
                            <Icon className="h-5 w-5 mr-3" />
                            {item.label}
                        </Link>
                    );
                })}
            </nav>

            {/* Logout */}
            <div className="px-2 py-4 border-t">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-700 hover:bg-red-100 hover:text-red-600 transition-colors"
                >
                    <LogOut className="h-5 w-5 mr-3" />
                    Đăng xuất
                </button>
            </div>
        </div>
    );
}
