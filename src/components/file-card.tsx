'use client'

import { FileCard as FileCardType } from '@/lib/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { FileText, Download, Calendar, HardDrive } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'
import React, {useState} from "react";
import FileViewerModal from "@/components/FileViewerModal";

interface FileCardProps {
    file: FileCardType
    onSelect?: (file: FileCardType) => void
}

export default function FileCard({ file, onSelect }: FileCardProps) {
    const [openModal, setOpenModal] = useState(false);
    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    const formatDate = (dateString: string) => {
        try {
            return formatDistanceToNow(new Date(dateString), { addSuffix: true })
        } catch {
            return 'Unknown date'
        }
    }

    return (
        <Card className="group hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-slate-200 hover:border-blue-300">
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                        <FileText className="h-5 w-5 text-blue-600" />
                        <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
                            {file.category}
                        </Badge>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                            setOpenModal(true)
                        }}
                    >
                        <Download className="h-4 w-4" />
                    </Button>

                    <FileViewerModal
                        open={openModal}
                        onClose={() => setOpenModal(false)}
                        fileUrl={file.url}
                        fileName={file.name}
                    />
                </div>
                <CardTitle className="text-lg font-semibold text-slate-900 line-clamp-2">
                    {file.name}
                </CardTitle>
            </CardHeader>
            <CardContent>
                <CardDescription className="text-slate-600 mb-4 line-clamp-3">
                    {file.description}
                </CardDescription>
                <div className="flex items-center justify-between text-sm text-slate-500">
                    <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>{formatDate(file.createdAt)}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                        <HardDrive className="h-4 w-4" />
                        <span>{formatFileSize(file.size)}</span>
                    </div>
                </div>
                {onSelect && (
                    <Button
                        className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
                        onClick={() => onSelect(file)}
                    >
                        Select File
                    </Button>
                )}
            </CardContent>
        </Card>
    )
}
