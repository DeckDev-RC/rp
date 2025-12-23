'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, Pencil, Trash2, X } from 'lucide-react'
import { Tables } from '@/types/database.types'

type Supplier = Tables<'suppliers'>

export default function SuppliersPage() {
    const [suppliers, setSuppliers] = useState<Supplier[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null)
    const [formData, setFormData] = useState({ name: '', contact_name: '', phone: '', email: '', address: '' })
    const supabase = createClient()

    useEffect(() => { fetchSuppliers() }, [])

    async function fetchSuppliers() {
        setLoading(true)
        const { data } = await supabase.from('suppliers').select('*').order('name')
        if (data) setSuppliers(data)
        setLoading(false)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (editingSupplier) {
            await supabase.from('suppliers').update(formData).eq('id', editingSupplier.id)
        } else {
            await supabase.from('suppliers').insert(formData)
        }
        setShowModal(false)
        resetForm()
        fetchSuppliers()
    }

    function resetForm() {
        setFormData({ name: '', contact_name: '', phone: '', email: '', address: '' })
        setEditingSupplier(null)
    }

    async function handleDelete(id: string) {
        if (confirm('Excluir fornecedor?')) {
            await supabase.from('suppliers').delete().eq('id', id)
            fetchSuppliers()
        }
    }

    function openEdit(s: Supplier) {
        setEditingSupplier(s)
        setFormData({ name: s.name, contact_name: s.contact_name || '', phone: s.phone || '', email: s.email || '', address: s.address || '' })
        setShowModal(true)
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Fornecedores</h1>
                    <p className="text-gray-500">Gerencie seus parceiros</p>
                </div>
                <button onClick={() => { resetForm(); setShowModal(true) }} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl transition-colors">
                    <Plus size={20} />
                    Novo Fornecedor
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Nome</th>
                                <th className="px-6 py-4">Contato</th>
                                <th className="px-6 py-4">Telefone</th>
                                <th className="px-6 py-4">Email</th>
                                <th className="px-6 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">Carregando...</td></tr>
                            ) : suppliers.length === 0 ? (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">Nenhum fornecedor.</td></tr>
                            ) : (
                                suppliers.map((s) => (
                                    <tr key={s.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">{s.name}</td>
                                        <td className="px-6 py-4 text-gray-500">{s.contact_name || '-'}</td>
                                        <td className="px-6 py-4 text-gray-500">{s.phone || '-'}</td>
                                        <td className="px-6 py-4 text-gray-500">{s.email || '-'}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                <button onClick={() => openEdit(s)} className="p-2 hover:bg-gray-100 rounded-lg text-blue-600"><Pencil size={16} /></button>
                                                <button onClick={() => handleDelete(s.id)} className="p-2 hover:bg-gray-100 rounded-lg text-red-600"><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-[#0B2C5F]">{editingSupplier ? 'Editar' : 'Novo'} Fornecedor</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome</label>
                                    <input required className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Contato</label>
                                    <input className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.contact_name} onChange={(e) => setFormData({ ...formData, contact_name: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Telefone</label>
                                    <input className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                                    <input type="email" className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Endereço</label>
                                    <input className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl">Salvar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
