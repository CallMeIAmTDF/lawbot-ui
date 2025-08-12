'use client'

import React, { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import {Message, FileCard, Pageable, FileCard as FileCardType} from '@/lib/types'
import { Send, Bot, User, FileText, Download, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { formatDistanceToNow } from 'date-fns'
import {apiGet, apiPost} from "@/lib/api";
import {toast} from "sonner"
import FileViewerModal from "@/components/FileViewerModal";

export default function ChatPage() {
    const [messages, setMessages] = useState<Message[]>([])

    const [input, setInput] = useState('')
    const [isTyping, setIsTyping] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const [openModal, setOpenModal] = useState(false);
    const [fileSelected, setFileSelected] = useState<string | null | undefined>(null);
    const [fileName, setFileName] = useState<string | null | undefined>(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
    useEffect(() => {
        const fetchChat = async () => {
            try {
                const res = await apiGet<Message[]>('/chat')
                setMessages(res)
            } catch (err) {
                console.error(err);
                if(err.message == "HTTP error! status: 401"){
                    toast.error("Vui lòng đăng nhập")
                    window.localStorage.clear()
                    window.location.href = "/signin";
                }else{
                    toast.error("Lỗi hệ thống, vui lòng thử lại sau")
                }
            }
        };

        fetchChat();
    }, []);

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const handleSend = async () => {
        if (!input.trim()) return

        const userMessage: Message = {
            id: Date.now().toString(),
            userId: 'user1',
            page: 0,
            content: input,
            role: 'USER',
        }

        setMessages(prev => [...prev, userMessage])
        setInput('')
        setIsTyping(true)
        try{
            const body = {
                "query": input
            }
            const response = await apiPost<Message>('/chat', body)

            setMessages(prev => [...prev, response])
            setIsTyping(false)
        }catch(e){
            toast.error("Có lỗi xảy ra. Vui lòng thử lại sau.")
        }
    }

    const generateBotResponse = (userInput: string): string => {
        const input = userInput.toLowerCase()

        if (input.includes('contract')) {
            return 'I can help you with contract law questions. A contract is a legally binding agreement between parties. Key elements include offer, acceptance, consideration, and mutual intent. I\'ve attached a comprehensive guide on contract law fundamentals for your reference.'
        } else if (input.includes('employment')) {
            return 'Employment law covers the rights and duties between employers and workers. This includes hiring practices, workplace safety, discrimination, wages, and termination procedures. What specific employment law question do you have?'
        } else if (input.includes('intellectual property') || input.includes('ip')) {
            return 'Intellectual Property (IP) law protects creations of the mind, including patents, trademarks, copyrights, and trade secrets. Each type offers different protections and durations. What type of IP protection are you interested in?'
        } else {
            return 'Thank you for your question. I\'m here to help with various legal matters including contract law, employment law, intellectual property, corporate governance, and more. Could you provide more specific details about your legal question so I can give you more targeted assistance?'
        }
    }

    const formatTime = (timestamp: string) => {
        try {
            return formatDistanceToNow(new Date(timestamp), { addSuffix: true })
        } catch {
            return 'Just now'
        }
    }

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes'
        const k = 1024
        const sizes = ['Bytes', 'KB', 'MB', 'GB']
        const i = Math.floor(Math.log(bytes) / Math.log(k))
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
            {/* Header */}
            <div className="bg-white border-b border-slate-200 px-4 py-4">
                <div className="max-w-4xl mx-auto flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                        <Link href="/">
                            <Button variant="ghost" size="sm">
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back
                            </Button>
                        </Link>
                        <div className="flex items-center space-x-2">
                            <Bot className="h-6 w-6 text-blue-600" />
                            <h1 className="text-xl font-semibold text-slate-900">Trợ Lý Pháp Luật</h1>
                        </div>
                    </div>
                    <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                        Online
                    </Badge>
                </div>
            </div>

            {/* Chat Container */}
            <div className="max-w-4xl mx-auto p-2">
                <Card className="h-[calc(100vh-90px)] flex flex-col border-slate-200 shadow-lg">
                    <CardHeader className="border-b border-slate-200">
                        <CardTitle className="text-lg">Trò chuyện với luật sư AI</CardTitle>
                    </CardHeader>

                    {/* Messages */}
                    <CardContent className="flex-1 overflow-y-auto p-6 space-y-6">
                        <AnimatePresence>
                            {messages.map((message) => (
                                <motion.div
                                    key={message.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -20 }}
                                    transition={{ duration: 0.3 }}
                                    className={`flex ${message.role === 'USER' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex max-w-[80%] ${message.role === 'USER' ? 'flex-row-reverse' : 'flex-row'} items-start space-x-3`}>
                                        <Avatar className="w-8 h-8 flex-shrink-0">
                                            <AvatarFallback className={message.role === 'USER' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-600'}>
                                                {message.role === 'USER' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div className={`${message.role === 'USER' ? 'mr-3' : 'ml-3'}`}>
                                            <div
                                                className={`rounded-lg px-4 py-3 ${
                                                    message.role === 'USER'
                                                        ? 'bg-blue-600 text-white'
                                                        : 'bg-white border border-slate-200 text-slate-900'
                                                }`}
                                            >
                                                <p className="text-sm leading-relaxed whitespace-pre-line">
                                                    {message.content}
                                                </p>
                                            </div>

                                            {/* File Attachment */}
                                            {message.file && (
                                                <motion.div
                                                    initial={{ opacity: 0, scale: 0.95 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    transition={{ duration: 0.2, delay: 0.1 }}
                                                    className="mt-3 p-3 bg-slate-50 border border-slate-200 rounded-lg"
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center space-x-3">
                                                            <FileText className="h-8 w-8 text-blue-600" />
                                                            <div>
                                                                <p className="font-medium text-slate-900 text-sm">{message.file.name}</p>
                                                                <p className="text-xs text-slate-600">{formatFileSize(message.file.size)}</p>
                                                            </div>
                                                        </div>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => {
                                                                setFileSelected(message.file?.url)
                                                                setOpenModal(true)
                                                                setFileName(message.file?.name)
                                                            }}
                                                        >
                                                            <Download className="h-4 w-4" />
                                                        </Button>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}

                            <FileViewerModal
                                open={openModal}
                                onClose={() => setOpenModal(false)}
                                fileUrl={fileSelected ?? null}
                                fileName={fileName ?? null}
                            />
                        </AnimatePresence>

                        {/* Typing Indicator */}
                        {isTyping && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="flex justify-start"
                            >
                                <div className="flex items-start space-x-3">
                                    <Avatar className="w-8 h-8">
                                        <AvatarFallback className="bg-slate-100 text-slate-600">
                                            <Bot className="h-4 w-4" />
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className="bg-white border border-slate-200 rounded-lg px-4 py-3">
                                        <div className="flex space-x-1">
                                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                                            <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}

                        <div ref={messagesEndRef} />
                    </CardContent>

                    {/* Input */}
                    <div className="border-t border-slate-200 p-4">
                        <div className="flex space-x-2">
                            <Input
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Hỏi tôi bất cứ điều gì về vấn đề pháp lý"
                                className="flex-1 border-slate-300 focus:border-blue-500"
                                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
                                disabled={isTyping}
                            />
                            <Button
                                onClick={handleSend}
                                disabled={!input.trim() || isTyping}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <Send className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </Card>
            </div>
        </div>
    )
}
