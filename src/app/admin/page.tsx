// app/admin/dashboard/page.tsx
"use client";

import {useEffect, useState} from "react";
import {Card, CardHeader, CardTitle, CardContent} from "@/components/ui/card";
import {BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer} from "recharts";
import {Table, TableHeader, TableRow, TableHead, TableBody, TableCell} from "@/components/ui/table";
import {apiGet} from "@/lib/api";
import {AdminDashboardResponse, Message} from "@/lib/types";
import Navbar from "@/components/ui/navbar";
import {formatDate} from "@/lib/date";


export default function AdminDashboard() {
    const [data, setData] = useState<AdminDashboardResponse | null>(null);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const res = await apiGet<AdminDashboardResponse>('/admin/dashboard');
                const formatted: AdminDashboardResponse = {
                    ...res,
                    messageStats: res.messageStats.map(stat => ({
                        ...stat,
                        date: formatDate(stat.date)
                    })),
                };

                // console.log(formatted);

                setData(formatted);
            } catch (err) {
                window.localStorage.clear()
                window.location.href = "/signin";

                // console.error(err);
            }
        };

        fetchDashboard()
    }, []);

    if (!data) {
        return <div className="p-6">Loading...</div>;
    }

    return (
        <>
            {/*<Navbar/>*/}
            <div className="p-6 space-y-6">
                {/* Top Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold">Tổng số người dùng</CardTitle>
                        </CardHeader>
                        <CardContent className="text-2xl font-bold">{data.totalUsers}</CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold">Tổng số tài liệu luật trên hệ thống</CardTitle>
                        </CardHeader>
                        <CardContent className="text-2xl font-bold">{data.totalFiles}</CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold">Số tin nhắn đã trả lời</CardTitle>
                        </CardHeader>
                        <CardContent className="text-2xl font-bold">{data.totalMessages}</CardContent>
                    </Card>
                </div>

                {/* Chart + Table */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Message Stats Chart */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold">Thống kê tin nhắn</CardTitle>
                        </CardHeader>
                        <CardContent className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={data.messageStats}>
                                    <XAxis dataKey="date"/>
                                    <YAxis/>
                                    <Tooltip/>
                                    <Bar dataKey="count" fill="#3b82f6" radius={[4, 4, 0, 0]}/>
                                </BarChart>
                            </ResponsiveContainer>
                        </CardContent>
                    </Card>

                    {/* File Stats Table */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg font-semibold">Thống kê tài liệu</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Count</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {data.fileStats.map((file, idx) => (
                                        <TableRow key={idx}>
                                            <TableCell>{file.category}</TableCell>
                                            <TableCell>{file.count}</TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
