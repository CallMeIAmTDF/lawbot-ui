import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import React, { useState, useEffect } from "react";
import {FileStatsResponse} from "@/lib/types";
import {apiPost, apiPut} from "@/lib/api";
import { toast } from 'sonner'
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from "@/components/ui/select";
import {Label} from "@/components/ui/label";

interface EditFileModalProps {
    open: boolean;
    onClose: () => void;
    file: FileStatsResponse | null;
    onSave: () => void;
}
const categories = [
    "Luật Dân sự",
    "Luật Hình sự",
    "Luật Lao động",
    "Luật Đất đai",
    "Luật Thương mại",
    "Luật Hành chính",
    "Luật Khoa học, công nghệ",
];
export function EditFileModal({ open, onClose, file, onSave }: EditFileModalProps) {
    const [name, setName] = useState("");
    const [category, setCategory] = useState("");
    const [description, setDescription] = useState("");

    useEffect(() => {
        if (file) {
            setName(file.name);
            setCategory(file.category);
            setDescription(file.description || "");
        }
    }, [file]);

    const handleSave = async () => {
        try {
            const body = {
                "name": name,
                "category": category,
                "description": description }
            await apiPut(`/file/${file?.id}`, body)
            toast.success("Sửa thành công")
            onSave();
            onClose();
        } catch (err) {
            console.error(err);
            toast.error("Sửa thất bại")
        }
    };

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Chỉnh sửa file</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                    <div className="space-y-1">
                        <Label htmlFor="name">Tên file</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Nhập tên file"
                        />
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="category">Danh mục</Label>
                        <Select value={category} onValueChange={(value) => setCategory(value)}>
                            <SelectTrigger id="category" className="w-full">
                                <SelectValue placeholder="Chọn danh mục"/>
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map((cat) => (
                                    <SelectItem key={cat} value={cat}>
                                        {cat}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="description">Mô tả</Label>
                        <Input
                            id="description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Nhập mô tả"
                        />
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="secondary" onClick={onClose}>
                        Hủy
                    </Button>
                    <Button onClick={handleSave}>Lưu</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
