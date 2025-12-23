'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Save, Loader2 } from 'lucide-react'
import Link from 'next/link'

export default function NewProductPage() {
    const router = useRouter()
    const supabase = createClient()
    const [loading, setLoading] = useState(false)

    const [formData, setFormData] = useState({
        name: '',
        sku: '',
        category: '',
        price: '',
        cost: '',
        unit: 'un',
        min_stock_alert: '5',
        stock_quantity: '0'
    })

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)

        const { error } = await supabase.from('products').insert({
            name: formData.name,
            sku: formData.sku,
            category: formData.category,
            price: parseFloat(formData.price),
            cost: parseFloat(formData.cost),
            unit: formData.unit,
            stock_quantity: parseInt(formData.stock_quantity),
            min_stock_alert: parseInt(formData.min_stock_alert)
        })

        if (error) {
            alert('Erro ao salvar: ' + error.message)
        } else {
            router.push('/dashboard/products')
        }
        setLoading(false)
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link href="/dashboard/products" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                    <ArrowLeft size={20} className="text-gray-500" />
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">Novo Produto</h1>
            </div>

            {/* Form Card */}
            <div className="bg-white rounded-xl border border-gray-200 p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Name */}
                        <div className="col-span-2">
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome do Produto</label>
                            <input
                                required
                                name="name"
                                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF]"
                                placeholder="Ex: Cadeira de Escritório"
                                value={formData.name}
                                onChange={handleChange}
                            />
                        </div>

                        {/* SKU */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">SKU (Código)</label>
                            <input
                                required
                                name="sku"
                                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF]"
                                placeholder="Ex: CAD-001"
                                value={formData.sku}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Category */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Categoria</label>
                            <input
                                name="category"
                                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF]"
                                placeholder="Ex: Móveis"
                                value={formData.category}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Price */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Preço de Venda (R$)</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                name="price"
                                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF]"
                                placeholder="0.00"
                                value={formData.price}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Cost */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Custo (R$)</label>
                            <input
                                required
                                type="number"
                                step="0.01"
                                name="cost"
                                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF]"
                                placeholder="0.00"
                                value={formData.cost}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Stock */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Estoque Inicial</label>
                            <input
                                type="number"
                                name="stock_quantity"
                                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF]"
                                value={formData.stock_quantity}
                                onChange={handleChange}
                            />
                        </div>

                        {/* Unit */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1.5">Unidade</label>
                            <select
                                name="unit"
                                className="w-full h-11 px-4 bg-white border border-gray-200 rounded-lg text-gray-900 focus:outline-none focus:border-[#1E5EFF] focus:ring-1 focus:ring-[#1E5EFF]"
                                value={formData.unit}
                                onChange={handleChange}
                            >
                                <option value="un">Unidade (un)</option>
                                <option value="kg">Quilos (kg)</option>
                                <option value="cx">Caixa (cx)</option>
                                <option value="l">Litros (l)</option>
                            </select>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="pt-6 border-t border-gray-200 flex justify-end gap-3">
                        <Link
                            href="/dashboard/products"
                            className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-lg transition-colors"
                        >
                            Cancelar
                        </Link>
                        <button
                            type="submit"
                            disabled={loading}
                            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-lg transition-colors disabled:opacity-70"
                        >
                            {loading ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <>
                                    <Save size={18} />
                                    Salvar Produto
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}
