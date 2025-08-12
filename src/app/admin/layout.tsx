import AdminSidebar from "@/components/AdminSidebar";
import {Gauge} from "lucide-react";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="flex h-screen bg-gray-50">
            {/* Sidebar */}
            <AdminSidebar />

            {/* Main content */}
            <div className="flex-1 flex flex-col">
                {/* Header navbar của bạn */}
                <header className="h-14 border-b bg-white flex items-center px-4 gap-2">
                    <Gauge className="h-5 w-5 text-blue-600"/>
                    <h1 className="font-semibold text-lg text-gray-800 tracking-wide">Admin Dashboard</h1>
                </header>

                {/* Nội dung */}
                <main className="flex-1 overflow-y-auto p-4">{children}</main>
            </div>
        </div>
    );
}