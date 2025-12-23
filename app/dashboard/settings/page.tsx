'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Save, User, Loader2 } from 'lucide-react'
import { Tables } from '@/types/database.types'

type Profile = Tables<'profiles'>

export default function SettingsPage() {
    const [profile, setProfile] = useState<Profile | null>(null)
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [formData, setFormData] = useState({ full_name: '', email: '' })
    const supabase = createClient()

    useEffect(() => { fetchProfile() }, [])

    async function fetchProfile() {
        setLoading(true)
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
            if (data) {
                setProfile(data)
                setFormData({ full_name: data.full_name || '', email: data.email || user.email || '' })
            }
        }
        setLoading(false)
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault()
        if (!profile) return
        setSaving(true)
        const { error } = await supabase.from('profiles').update({ full_name: formData.full_name, email: formData.email, updated_at: new Date().toISOString() }).eq('id', profile.id)
        if (error) alert('Erro: ' + error.message)
        else alert('Salvo!')
        setSaving(false)
    }

    const roleBadge = (r: string) => {
        if (r === 'admin') return <span className="px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Administrador</span>
        if (r === 'master') return <span className="px-3 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700">Master</span>
        return <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">Usuário</span>
    }

    if (loading) return <div className="text-center py-12 text-gray-500">Carregando...</div>

    return (
        <div className="space-y-6 max-w-2xl">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                <p className="text-gray-500">Gerencie seu perfil</p>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center shadow-lg shadow-blue-200">
                        <User className="text-white" size={32} />
                    </div>
                    <div>
                        <h2 className="font-semibold text-lg text-[#0B2C5F]">{profile?.full_name || 'Usuário'}</h2>
                        <div className="mt-1">{roleBadge(profile?.role || 'user')}</div>
                    </div>
                </div>

                <form onSubmit={handleSave} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome Completo</label>
                        <input className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                        <input type="email" className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                    </div>
                    <div className="pt-4 border-t border-gray-100">
                        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl disabled:opacity-70 transition-colors shadow-sm">
                            {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Save size={18} />Salvar</>}
                        </button>
                    </div>
                </form>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-semibold text-[#0B2C5F] mb-4">Informações do Sistema</h3>
                <div className="space-y-3 text-sm">
                    <div className="flex justify-between"><span className="text-gray-500">ID:</span><span className="font-mono text-xs">{profile?.id}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Criado em:</span><span>{profile?.created_at ? new Date(profile.created_at).toLocaleDateString('pt-BR') : '-'}</span></div>
                    <div className="flex justify-between"><span className="text-gray-500">Atualizado:</span><span>{profile?.updated_at ? new Date(profile.updated_at).toLocaleDateString('pt-BR') : '-'}</span></div>
                </div>
            </div>
        </div>
    )
}
