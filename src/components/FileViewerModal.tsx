import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { apiGetFile } from "@/lib/api"; // import hàm vừa tạo

interface FileViewerModalProps {
    open: boolean;
    onClose: () => void;
    fileUrl: string | null;
    fileName: string | null;
}

export default function FileViewerModal({ open, onClose, fileUrl, fileName }: FileViewerModalProps) {
    const [blobUrl, setBlobUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        if (open && fileUrl) {
            setLoading(true);
            apiGetFile(`/file/view/${fileUrl}`)
                .then(blob => {
                    // const url = URL.createObjectURL(blob);
                    const file = new File([blob], `${fileName}.pdf`, { type: blob.type });
                    console.log(`${fileName}.pdf`)
                    const url = URL.createObjectURL(file);
                    setBlobUrl(url);
                })
                .catch(err => console.error(err))
                .finally(() => setLoading(false));
        } else {
            setBlobUrl(null);
        }
    }, [open, fileUrl]);

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="w-[95vw] max-w-none h-[80vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Xem tài liệu</DialogTitle>
                </DialogHeader>

                {loading ? (
                    <div className="flex-1 flex items-center justify-center">
                        <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                    </div>
                ) : blobUrl ? (
                    <iframe src={blobUrl} className="flex-1 w-full h-full rounded-md border" />
                ) : (
                    <p className="text-center text-sm text-gray-500 flex-1 flex items-center justify-center">
                        Không thể hiển thị tài liệu
                    </p>
                )}

                {blobUrl && (
                    <div className="mt-4 flex justify-end">
                        <Button asChild>
                            <a href={blobUrl} download={fileName}>
                                Tải xuống
                            </a>
                        </Button>
                    </div>
                )}
            </DialogContent>
        </Dialog>

    );
}