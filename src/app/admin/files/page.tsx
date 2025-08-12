"use client";

import React, { useEffect, useState, useMemo } from "react";
import {apiDelete, apiGet} from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format } from "date-fns";
import UploadFileModal from "@/components/UploadFileModal";
import { toast } from 'sonner'
import {EditFileModal} from "@/components/EditFileModal";
interface FileStatsResponse {
    id: string;
    name: string;
    category: string;
    description: string;
    createdAt: string;
    size: number;
    url: string;
    deleted: boolean;
}

export default function FileTable() {
    const [files, setFiles] = useState<FileStatsResponse[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchName, setSearchName] = useState("");
    const [searchCategory, setSearchCategory] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize] = useState(5);
    const [openUpload, setOpenUpload] = useState(false);
    const [fileEdit, setFileEdit] = useState<FileStatsResponse | null>(null);
    const [openEdit, setOpenEdit] = useState(false);

    const fetchFiles = async () => {
        setLoading(true);
        try {
            const data = await apiGet<FileStatsResponse[]>("/admin/files");
            setFiles(data);
        } catch (err) {
            window.localStorage.clear()
            window.location.href = "/signin";

            // console.error(err);
        }
        setLoading(false);
    };

    const handleToggleDelete = async (id: string, deleted: boolean) => {
        try {
            await apiDelete<FileStatsResponse>(`/file/${id}`)
            toast.success("Thành công")
            fetchFiles();
        } catch (err) {
            toast.error("Thất bại")
        }
    };

    const handleEdit = (file: FileStatsResponse) => {
        setFileEdit(file)
        setOpenEdit(true);
    };

    useEffect(() => {
        fetchFiles();
    }, []);

    const categories = [
        "Luật Dân sự",
        "Luật Hình sự",
        "Luật Lao động",
        "Luật Đất đai",
        "Luật Thương mại",
        "Luật Hành chính",
        "Luật Khoa học, công nghệ"
    ];

    const filteredFiles = useMemo(() => {
        return files.filter((f) => {
            const matchName = f.name.toLowerCase().includes(searchName.toLowerCase());
            const matchCategory = searchCategory ? f.category === searchCategory : true;
            return matchName && matchCategory;
        });
    }, [files, searchName, searchCategory]);

    const totalPages = Math.ceil(filteredFiles.length / pageSize);
    const paginatedFiles = useMemo(() => {
        const start = (currentPage - 1) * pageSize;
        return filteredFiles.slice(start, start + pageSize);
    }, [filteredFiles, currentPage, pageSize]);

    return (
        <div className="p-6">
            <h1 className="text-xl font-bold mb-4">Quản lý Files</h1>

            <div className="flex gap-4 mb-4">
                <Input
                    placeholder="Tìm theo tên..."
                    value={searchName}
                    onChange={(e) => {
                        setSearchName(e.target.value);
                        setCurrentPage(1);
                    }}
                    className="max-w-xs"
                />
                <Select
                    value={searchCategory}
                    onValueChange={(val) => {
                        setSearchCategory(val);
                        setCurrentPage(1);
                    }}
                >
                    <SelectTrigger className="max-w-xs">
                        <SelectValue placeholder="Lọc theo category"/>
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Tất cả</SelectItem>
                        {categories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                                {cat}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <Button onClick={() => setOpenUpload(true)}>Tải lên</Button>
                <UploadFileModal
                    open={openUpload}
                    onClose={() => setOpenUpload(false)}
                    onUploaded={fetchFiles}
                />
                <EditFileModal open={openEdit} onClose={() => {
                    setOpenEdit(false);
                    setFileEdit(null)
                }} file={fileEdit} onSave={fetchFiles} />
            </div>

            {/* Table */}
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Tên file</TableHead>
                            <TableHead>Danh mục</TableHead>
                            <TableHead>Kích thước</TableHead>
                            <TableHead>Ngày tạo</TableHead>
                            <TableHead className="text-right">Hành động</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-4">
                                    Đang tải...
                                </TableCell>
                            </TableRow>
                        ) : paginatedFiles.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center py-4">
                                    Không có file nào
                                </TableCell>
                            </TableRow>
                        ) : (
                            paginatedFiles.map((file) => (
                                <TableRow key={file.id}>
                                    <TableCell>{file.name}</TableCell>
                                    <TableCell>{file.category}</TableCell>
                                    <TableCell>{(file.size / 1024).toFixed(2)} KB</TableCell>
                                    <TableCell>{format(new Date(file.createdAt), "dd/MM/yyyy HH:mm")}</TableCell>

                                    <TableCell className="text-right">
                                        <div className="flex justify-end space-x-2">
                                            <Button
                                                variant={file.deleted ? "secondary" : "destructive"}
                                                size="sm"
                                                onClick={() => handleToggleDelete(file.id, file.deleted)}
                                            >
                                                {file.deleted ? "Khôi phục" : "Xóa"}
                                            </Button>
                                            <Button variant="outline" size="sm" onClick={() => handleEdit(file)}>
                                                Sửa
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {/* Pagination */}
            {totalPages != 0 && (
                <div className="flex justify-center items-center gap-1 mt-4">
                    {/* Prev */}
                    <Button
                        variant="outline"
                        size="icon"
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage((p) => p - 1)}
                        className="rounded-full"
                    >
                        ←
                    </Button>

                    {/* Page numbers */}
                    {Array.from({length: totalPages}, (_, i) => i + 1).map((page) => (
                        <Button
                            key={page}
                            variant={page === currentPage ? "default" : "outline"}
                            size="icon"
                            className={`rounded-full ${
                                page === currentPage ? "bg-blue-600 text-white" : ""
                            }`}
                            onClick={() => setCurrentPage(page)}
                        >
                            {page}
                        </Button>
                    ))}

                    {/* Next */}
                    <Button
                        variant="outline"
                        size="icon"
                        disabled={currentPage === totalPages || totalPages === 0}
                        onClick={() => setCurrentPage((p) => p + 1)}
                        className="rounded-full"
                    >
                        →
                    </Button>
                </div>
            )}
        </div>
    );
}
