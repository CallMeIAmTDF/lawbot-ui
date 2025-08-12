import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { apiPostForm } from "@/lib/api";
import { toast } from "sonner";

const categories = [
    "Luật Dân sự",
    "Luật Hình sự",
    "Luật Lao động",
    "Luật Đất đai",
    "Luật Thương mại",
    "Luật Hành chính",
    "Luật Khoa học, công nghệ",
];

interface UploadFileModalProps {
    open: boolean;
    onClose: () => void;
    onUploaded?: () => void;
}

export default function UploadFileModal({ open, onClose, onUploaded }: UploadFileModalProps) {
    const [file, setFile] = useState<File | null>(null);
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!file) {
            toast.error("Vui lòng chọn file PDF");
            return;
        }
        if (file.type !== "application/pdf") {
            toast.error("Chỉ được upload file PDF");
            return;
        }
        if (!name.trim() || !category.trim()) {
            toast.error("Tên và category là bắt buộc");
            return;
        }

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("file", file);
            formData.append("name", name);
            formData.append("category", category);
            formData.append("description", description);

            await apiPostForm("/file/upload", formData);

            toast.success("Tải file thành công. File sẽ được xử lý");
            setFile(null);
            setName("");
            setCategory("");
            setDescription("");
            onClose();
            onUploaded?.();
        } catch (err) {
            console.error(err);
            toast.error("Tải file thất bại");
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle>Upload PDF</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Name */}
                    <div className="flex flex-col space-y-1">
                        <Label htmlFor="file-name">Tên file</Label>
                        <Input
                            id="file-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Nhập tên file"
                        />
                    </div>

                    {/* Category */}
                    <div className="flex flex-col space-y-2">
                            <Label htmlFor="category">Danh mục</Label>
                        <select
                            id="category"
                            className="border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                        >
                            <option value="">-- Chọn danh mục --</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Description */}
                    <div className="flex flex-col space-y-1">
                        <Label htmlFor="description">Mô tả</Label>
                        <Textarea
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Nhập mô tả"
                        />
                    </div>

                    {/* File */}
                    <div className="flex flex-col space-y-1">
                        <Label htmlFor="file">File PDF</Label>
                        <Input
                            id="file"
                            type="file"
                            accept="application/pdf"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                        />
                    </div>
                </div>

                <DialogFooter className="mt-4">
                    <Button variant="outline" onClick={onClose} disabled={loading}>
                        Hủy
                    </Button>
                    <Button onClick={handleSubmit} disabled={loading}>
                        {loading ? "Đang tải..." : "Tải lên"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
