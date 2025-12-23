'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, Trash2, User, Shield, ShieldAlert, X } from 'lucide-react'
import { Tables } from '@/types/database.types'

type Profile = Tables<'profiles'>

export default function UsersPage() {
    const [users, setUsers] = useState<Profile[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [creating, setCreating] = useState(false)
    const [currentUserRole, setCurrentUserRole] = useState('')

    const [formData, setFormData] = useState({
        full_name: '',
        email: '',
        password: '',
        role: 'user'
    })

    const supabase = createClient()

    useEffect(() => {
        fetchUsers()
        checkCurrentUser()
    }, [])

    async function checkCurrentUser() {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
            const { data } = await supabase.from('profiles').select('role').eq('id', user.id).single()
            if (data) setCurrentUserRole(data.role || 'user')
        }
    }

    async function fetchUsers() {
        setLoading(true)
        const { data } = await supabase.from('profiles').select('*').order('full_name')
        if (data) setUsers(data)
        setLoading(false)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setCreating(true)

        try {
            // Call the RPC function we created
            const { data, error } = await supabase.rpc('create_user_by_admin', {
                email: formData.email,
                password: formData.password,
                full_name: formData.full_name,
                user_role: formData.role
            })

            if (error) {
                throw error
            }

            alert('Usuário criado com sucesso!')
            setShowModal(false)
            setFormData({ full_name: '', email: '', password: '', role: 'user' })
            fetchUsers()

        } catch (err: any) {
            alert('Erro ao criar usuário: ' + err.message)
        } finally {
            setCreating(false)
        }
    }

    async function handleDelete(id: string) {
        if (confirm('Tem certeza que deseja excluir este usuário? Esta ação não pode ser desfeita.')) {
            // For safety, we should probably have an RPC for delete too, but let's try direct delete first
            // Assuming RLS allows admin/master to delete profiles. 
            // Deleting from auth.users via client is usually not allowed.
            // We might need another RPC for deletion.
            alert('Funcionalidade de exclusão requer RPC específico (por segurança). Peça ao administrador.')
        }
    }

    const roleConfig = {
        'master': { bg: 'bg-purple-100', text: 'text-purple-700', label: 'Master', icon: ShieldAlert },
        'admin': { bg: 'bg-red-100', text: 'text-red-700', label: 'Admin', icon: Shield },
        'user': { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Usuário', icon: User }
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Gerenciamento de Usuários</h1>
                    <p className="text-gray-500">Administre o acesso ao sistema</p>
                </div>
                <button
                    onClick={() => setShowModal(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl transition-colors shadow-sm"
                >
                    <Plus size={20} />
                    Novo Usuário
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Nome</th>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4">Função</th>
                                <th className="px-6 py-4">Criado em</th>
                                <th className="px-6 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        Carregando usuários...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        Nenhum usuário encontrado.
                                    </td>
                                </tr>
                            ) : (
                                users.map((user) => {
                                    const role = roleConfig[user.role as keyof typeof roleConfig] || roleConfig['user']
                                    const RoleIcon = role.icon

                                    return (
                                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 font-medium text-gray-900">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-xs">
                                                        {user.full_name?.charAt(0).toUpperCase() || 'U'}
                                                    </div>
                                                    {user.full_name}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500">{user.email}</td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${role.bg} ${role.text}`}>
                                                    <RoleIcon size={12} />
                                                    {role.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-gray-500">
                                                {new Date(user.created_at || '').toLocaleDateString('pt-BR')}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                {(currentUserRole === 'master' || (currentUserRole === 'admin' && user.role === 'user')) && (
                                                    <button
                                                        onClick={() => handleDelete(user.id)}
                                                        className="p-2 hover:bg-gray-100 rounded-lg text-red-600 transition-colors"
                                                        title="Excluir"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-[#0B2C5F]">Novo Usuário</h2>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome Completo</label>
                                <input
                                    required
                                    className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all"
                                    placeholder="Ex: João da Silva"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                                <input
                                    required
                                    type="email"
                                    className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all"
                                    placeholder="email@exemplo.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Senha</label>
                                <input
                                    required
                                    type="password"
                                    minLength={6}
                                    className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all"
                                    placeholder="Mínimo 6 caracteres"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Função</label>
                                <select
                                    className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all"
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                >
                                    <option value="user">Usuário Comum</option>
                                    <option value="admin">Administrador</option>
                                    {currentUserRole === 'master' && <option value="master">Master</option>}
                                </select>
                            </div>

                            <div className="pt-4 flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    disabled={creating}
                                    className="px-5 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl transition-colors disabled:opacity-70"
                                >
                                    {creating ? 'Criando...' : 'Criar Usuário'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
