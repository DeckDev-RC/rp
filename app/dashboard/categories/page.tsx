'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, Pencil, Trash2, FolderOpen, X } from 'lucide-react'
import { Tables } from '@/types/database.types'

type Category = Tables<'categories'>

export default function CategoriesPage() {
    const [categories, setCategories] = useState<Category[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingCategory, setEditingCategory] = useState<Category | null>(null)
    const [formData, setFormData] = useState({ name: '', description: '' })
    const supabase = createClient()

    useEffect(() => {
        fetchCategories()
    }, [])

    async function fetchCategories() {
        setLoading(true)
        const { data, error } = await supabase.from('categories').select('*').order('name')
        if (data) setCategories(data)
        if (error) console.error('Error:', error)
        setLoading(false)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (editingCategory) {
            await supabase.from('categories').update({ name: formData.name, description: formData.description }).eq('id', editingCategory.id)
        } else {
            await supabase.from('categories').insert({ name: formData.name, description: formData.description })
        }
        setShowModal(false)
        setFormData({ name: '', description: '' })
        setEditingCategory(null)
        fetchCategories()
    }

    async function handleDelete(id: string) {
        if (confirm('Tem certeza que deseja excluir esta categoria?')) {
            await supabase.from('categories').delete().eq('id', id)
            fetchCategories()
        }
    }

    function openEdit(category: Category) {
        setEditingCategory(category)
        setFormData({ name: category.name, description: category.description || '' })
        setShowModal(true)
    }

    function openNew() {
        setEditingCategory(null)
        setFormData({ name: '', description: '' })
        setShowModal(true)
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Categorias</h1>
                    <p className="text-gray-500">Organize seus produtos</p>
                </div>
                <button onClick={openNew} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl transition-colors">
                    <Plus size={20} />
                    Nova Categoria
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                    <p className="text-gray-500">Carregando...</p>
                ) : categories.length === 0 ? (
                    <p className="text-gray-500">Nenhuma categoria cadastrada.</p>
                ) : (
                    categories.map((cat) => (
                        <div key={cat.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
                            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                                <FolderOpen className="text-blue-600" size={24} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="font-semibold text-gray-900 truncate">{cat.name}</h3>
                                <p className="text-sm text-gray-500 truncate">{cat.description || 'Sem descrição'}</p>
                            </div>
                            <div className="flex gap-1 flex-shrink-0">
                                <button onClick={() => openEdit(cat)} className="p-2 hover:bg-gray-100 rounded-lg text-blue-600 transition-colors">
                                    <Pencil size={16} />
                                </button>
                                <button onClick={() => handleDelete(cat.id)} className="p-2 hover:bg-gray-100 rounded-lg text-red-600 transition-colors">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-[#0B2C5F]">
                                {editingCategory ? 'Editar Categoria' : 'Nova Categoria'}
                            </h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome</label>
                                <input
                                    required
                                    className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Descrição</label>
                                <input
                                    className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all"
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl transition-colors">
                                    Cancelar
                                </button>
                                <button type="submit" className="px-5 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl transition-colors">
                                    Salvar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
