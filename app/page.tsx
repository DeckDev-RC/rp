'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { User, Lock, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        setError(error.message)
      } else {
        router.push('/dashboard')
      }
    } catch (err) {
      setError('Ocorreu um erro inesperado.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen w-full relative overflow-hidden">
      {/* Diagonal Background */}
      <div className="absolute inset-0">
        {/* Dark Blue Section - Top Left */}
        <div
          className="absolute inset-0 bg-[#0B2C5F]"
          style={{
            clipPath: 'polygon(0 0, 100% 0, 0 100%)'
          }}
        />
        {/* White Section - Bottom Right */}
        <div
          className="absolute inset-0 bg-white"
          style={{
            clipPath: 'polygon(100% 0, 100% 100%, 0 100%)'
          }}
        />
      </div>

      {/* Floating Login Card */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <div
          className="bg-white w-full max-w-[400px] rounded-2xl px-8 py-10"
          style={{
            boxShadow: '0px 12px 30px rgba(0, 0, 0, 0.08)',
            marginTop: '-40px'
          }}
        >
          {/* Logo */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 bg-[#1E5EFF] rounded-2xl flex items-center justify-center">
              <svg
                viewBox="0 0 40 40"
                className="w-10 h-10 text-white"
                fill="currentColor"
              >
                <path d="M20 4C11.2 4 4 11.2 4 20s7.2 16 16 16c3.6 0 6.9-1.2 9.6-3.2l-2.4-3.2c-2 1.4-4.4 2.4-7.2 2.4-6.6 0-12-5.4-12-12S13.4 8 20 8c4.4 0 8.2 2.4 10.4 6H24v4h12V6h-4v5.2C29.2 7.2 24.8 4 20 4z" />
              </svg>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-center text-2xl font-semibold text-[#1A1A1A] mb-1">
            CDE Fácil
          </h1>

          {/* Subtitle */}
          <p className="text-center text-sm text-[#8A8A8A] mb-8">
            Login cadastro ERP
          </p>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email Input */}
            <div className="relative">
              <User
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B0B0B0]"
                size={20}
              />
              <input
                type="email"
                placeholder="E-mail corporativo"
                className="w-full h-12 pl-12 pr-4 bg-white border border-[#E5E7EB] rounded-lg text-[#1A1A1A] placeholder-[#B0B0B0] focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF] transition-colors"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Password Input */}
            <div className="relative">
              <Lock
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B0B0B0]"
                size={20}
              />
              <input
                type="password"
                placeholder="Senha"
                className="w-full h-12 pl-12 pr-4 bg-white border border-[#E5E7EB] rounded-lg text-[#1A1A1A] placeholder-[#B0B0B0] focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF] transition-colors"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm text-center">
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 bg-[#1E5EFF] hover:bg-[#1a52e0] active:bg-[#1648c7] text-white font-semibold rounded-lg transition-colors flex items-center justify-center disabled:opacity-70"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                'Login'
              )}
            </button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-[#B0B0B0] mt-6">
            Retorne ao site: <a href="#" className="hover:text-[#1E5EFF] transition-colors">cdefacil.com.br</a>
          </p>
        </div>
      </div>
    </div>
  )
}
