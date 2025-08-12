'use client'

import {useState, useEffect, useRef} from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation';
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Scale, Eye, EyeOff, Mail, Lock } from 'lucide-react'
import {apiPost} from "@/lib/api";
import { toast } from 'sonner'
import {LoginResponse} from "@/lib/types";

export default function SignInPage() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const router = useRouter();

    const shownToast = useRef(false);

    useEffect(() => {
        const token = localStorage.getItem('accessToken');
        if (token && !shownToast.current) {
            shownToast.current = true; // đánh dấu đã hiện
            toast.info('Đã đăng nhập', {
                description: 'Chuyển về trang chủ...',
                duration: 1500
            });
            router.replace('/');
        }
    }, [router]);


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsLoading(true)
        const body = {
            "email": email,
            "password": password,
        }
        try{
            const response = await apiPost<LoginResponse>('/auth/login', body);
            window.localStorage.setItem("accessToken", response.access_token)
            window.localStorage.setItem("refreshToken", response.refresh_token)
            window.localStorage.setItem("name", response.user.name);
            window.localStorage.setItem("email", response.user.email);

            toast.success('Đăng nhập thành công', {
                description: 'Chuyển về trang chủ...',
                duration: 1500
            })
            if(response.user.role === "ROLE_ADMIN"){
                router.replace('/admin');
                return;
            }
            router.replace('/');
        }catch (err){
            toast.error('Cảnh báo', {
                description: 'Đăng nhập không thành công',
                duration: 1500
            });
        }
        setIsLoading(false)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
                className="w-full max-w-md"
            >
                <div className="text-center mb-8">
                    <Link href="/" className="inline-flex items-center space-x-2 mb-4">
                        <Scale className="h-8 w-8 text-blue-600" />
                        <span className="text-2xl font-bold text-slate-900">LegalBot</span>
                    </Link>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">Chào mừng trở lại</h1>
                    <p className="text-slate-600">Đăng nhập vào tài khoản của bạn để tiếp tục</p>
                </div>

                <Card className="border-slate-200 shadow-lg">
                    {/*<CardHeader>*/}
                    {/*    <CardTitle>Đăng Nhập</CardTitle>*/}
                    {/*    <CardDescription>*/}
                    {/*        Nhập thông tin đăng nhập của bạn để truy cập vào tài khoản của bạn*/}
                    {/*    </CardDescription>*/}
                    {/*</CardHeader>*/}
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email</Label>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="Email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="pl-10 border-slate-300 focus:border-blue-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Mật khẩu</Label>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4 w-4" />
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Mật khẩu"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className="pl-10 pr-10 border-slate-300 focus:border-blue-500"
                                        required
                                    />
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </Button>
                                </div>
                            </div>

                            <div className="flex items-center justify-between">
                                <Link href="/forgot-password" className="text-sm text-blue-600 hover:text-blue-700">
                                    Quên mật khẩu?
                                </Link>
                            </div>

                            <Button
                                type="submit"
                                className="w-full bg-blue-600 hover:bg-blue-700"
                                disabled={isLoading}
                            >
                                {isLoading ? 'Đang Đăng Nhập...' : 'Đăng Nhập'}
                            </Button>
                        </form>

                        <div className="mt-6 text-center">
                            <p className="text-sm text-slate-600">
                                Bạn chưa có tài khoản?{' '}
                                <Link href="/signup" className="text-blue-600 hover:text-blue-700 font-medium">
                                    Đăng ký
                                </Link>
                            </p>
                        </div>
                    </CardContent>
                </Card>
            </motion.div>
        </div>
    )
}
