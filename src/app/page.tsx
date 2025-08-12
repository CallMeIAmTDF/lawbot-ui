'use client'

import {useState, useEffect, useCallback} from 'react'
import { motion } from 'framer-motion'
import Navbar from '@/components/ui/navbar'
import FileCard from '@/components/file-card'
import SearchFilters from '@/components/search-filters'
import { Button } from '@/components/ui/button'
import {FileCard as FileCardType, FileSearchRequest, Pageable} from '@/lib/types'
import { MessageCircle, Scale, Shield, Zap, ChevronRight } from 'lucide-react'
import Link from 'next/link'
import {apiGet, apiPost} from "@/lib/api";
import {toast} from "sonner";

const categories = [
    "Luật Dân sự",
    "Luật Hình sự",
    "Luật Lao động",
    "Luật Đất đai",
    "Luật Thương mại",
    "Luật Hành chính",
    "Luật Khoa học, công nghệ"
];

export default function HomePage() {
    const [files, setFiles] = useState<FileCardType[]>()
    const [filteredFiles, setFilteredFiles] = useState<FileCardType[]>()
    const [isLoading, setIsLoading] = useState(false)
    const [totalPages, setTotalPages] = useState(0)
    const [page, setPage] = useState(0)

    const handleSearch = useCallback(async (request: FileSearchRequest) => {
        setIsLoading(true);
        try{
            const data = await apiPost<Pageable<FileCardType>>('/file/search', request);
            setFilteredFiles(data.content)
            setTotalPages(data.totalPages)
            setPage(data.pageable.pageNumber)
        }catch (err){
            toast.error("Lỗi tải dữ liệu");
            setFilteredFiles([])
            setTotalPages(0)
            setPage(0)
        }
        setIsLoading(false)
    }, [files, page]);

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50">
            <Navbar />
            <section className="py-5 px-4 sm:px-6 lg:px-8 bg-white">
                <div className="max-w-7xl mx-auto">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.6 }}
                        className="text-center mb-12"
                    >
                        <h2 className="text-3xl font-bold text-slate-900 mb-4">Thư viện văn bản pháp lý</h2>
                    </motion.div>
                    <div className="mb-8">
                        <SearchFilters onSearch={handleSearch} categories={categories} />
                    </div>
                    {isLoading ? (
                        <div className="flex justify-center items-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
                        </div>
                    ) : (
                        <div className="max-h-[600px] overflow-y-auto pr-2">
                            <motion.div
                                initial={{opacity: 0}}
                                animate={{opacity: 1}}
                                transition={{duration: 0.5}}
                                className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
                            >
                                {filteredFiles && filteredFiles.map((file, index) => (
                                    <motion.div
                                        key={file.id}
                                        initial={{opacity: 0, y: 20}}
                                        animate={{opacity: 1, y: 0}}
                                        transition={{duration: 0.5, delay: index * 0.1}}
                                    >
                                        <FileCard file={file}/>
                                    </motion.div>
                                ))}
                            </motion.div>
                            {totalPages > 1 && (
                                <div className="flex justify-center items-center gap-2 mt-6">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page === 0}
                                        onClick={() => setPage(prevState => prevState - 1)}
                                    >
                                        Prev
                                    </Button>

                                    {[...Array(totalPages)].map((_, i) => (
                                        <Button
                                            key={i}
                                            size="sm"
                                            variant={i === page ? "default" : "outline"}
                                            onClick={() => setPage(i)}
                                        >
                                            {i + 1}
                                        </Button>
                                    ))}

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={page === totalPages - 1}
                                        onClick={() => setPage(prevState => prevState + 1)}
                                    >
                                        Next
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                    {filteredFiles && filteredFiles.length === 0 && !isLoading && (
                        <div className="text-center py-12">
                            <p className="text-slate-600 text-lg">Không tìm thấy file phù hợp</p>
                        </div>
                    )}
                </div>
            </section>
            {(
                <motion.div
                    initial={{opacity: 0, scale: 0.9}}
                    animate={{opacity: 1, scale: 1}}
                    exit={{opacity: 0, scale: 0.9}}
                    transition={{duration: 0.3}}
                    className="fixed bottom-6 right-6 z-50"
                >
                    <Link href="/chat" className="group">
                        <Button
                            size="lg"
                            className="flex items-center gap-4 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg hover:shadow-2xl transition-all duration-300 px-7 py-5 text-lg font-semibold"
                        >
                            <MessageCircle className="h-7 w-7 transition-transform group-hover:scale-110"/>
                            <span>Chat với luật sư AI</span>
                        </Button>
                    </Link>
                </motion.div>
            )}
        </div>
    )
}
