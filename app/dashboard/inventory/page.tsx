'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, ArrowUpRight, ArrowDownRight, RefreshCw, X } from 'lucide-react'
import { Tables } from '@/types/database.types'

type Product = Tables<'products'>
type Movement = Tables<'inventory_movements'> & { products?: { name: string } }

export default function InventoryPage() {
    const [products, setProducts] = useState<Product[]>([])
    const [movements, setMovements] = useState<Movement[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [formData, setFormData] = useState({ product_id: '', type: 'IN' as 'IN' | 'OUT' | 'ADJUSTMENT', quantity: '', reason: '' })
    const supabase = createClient()

    useEffect(() => { fetchData() }, [])

    async function fetchData() {
        setLoading(true)
        const [p, m] = await Promise.all([
            supabase.from('products').select('*').order('name'),
            supabase.from('inventory_movements').select('*, products(name)').order('created_at', { ascending: false }).limit(20)
        ])
        if (p.data) setProducts(p.data)
        if (m.data) setMovements(m.data as Movement[])
        setLoading(false)
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const qty = parseInt(formData.quantity)
        if (!formData.product_id || !qty) return alert('Preencha todos os campos.')

        await supabase.from('inventory_movements').insert({ product_id: formData.product_id, type: formData.type, quantity: qty, reason: formData.reason || null })

        const product = products.find(p => p.id === formData.product_id)
        if (product) {
            let newStock = product.stock_quantity ?? 0
            if (formData.type === 'IN') newStock += qty
            else if (formData.type === 'OUT') newStock -= qty
            else newStock = qty
            await supabase.from('products').update({ stock_quantity: newStock }).eq('id', formData.product_id)
        }

        setShowModal(false)
        setFormData({ product_id: '', type: 'IN', quantity: '', reason: '' })
        fetchData()
    }

    const formatDate = (d: string) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

    const typeStyles = { IN: { label: 'Entrada', color: 'text-green-600', bg: 'bg-green-100' }, OUT: { label: 'Saída', color: 'text-red-600', bg: 'bg-red-100' }, ADJUSTMENT: { label: 'Ajuste', color: 'text-gray-600', bg: 'bg-gray-100' } }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Movimentação de Estoque</h1>
                    <p className="text-gray-500">Entradas, saídas e ajustes</p>
                </div>
                <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl">
                    <Plus size={20} />
                    Nova Movimentação
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Tipo</th>
                                <th className="px-6 py-4">Produto</th>
                                <th className="px-6 py-4">Quantidade</th>
                                <th className="px-6 py-4">Motivo</th>
                                <th className="px-6 py-4">Data</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">Carregando...</td></tr>
                            ) : movements.length === 0 ? (
                                <tr><td colSpan={5} className="px-6 py-12 text-center text-gray-500">Nenhuma movimentação.</td></tr>
                            ) : (
                                movements.map((m) => {
                                    const t = typeStyles[m.type as keyof typeof typeStyles] || typeStyles.ADJUSTMENT
                                    return (
                                        <tr key={m.id} className="hover:bg-gray-50">
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${t.bg} ${t.color}`}>
                                                    {m.type === 'IN' ? <ArrowUpRight size={12} /> : m.type === 'OUT' ? <ArrowDownRight size={12} /> : <RefreshCw size={12} />}
                                                    {t.label}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-gray-900">{m.products?.name || '-'}</td>
                                            <td className="px-6 py-4">{m.quantity}</td>
                                            <td className="px-6 py-4 text-gray-500">{m.reason || '-'}</td>
                                            <td className="px-6 py-4 text-gray-500">{formatDate(m.created_at)}</td>
                                        </tr>
                                    )
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-xl">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-[#0B2C5F]">Nova Movimentação</h2>
                            <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X size={20} /></button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Tipo</label>
                                <select className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value as 'IN' | 'OUT' | 'ADJUSTMENT' })}>
                                    <option value="IN">Entrada</option>
                                    <option value="OUT">Saída</option>
                                    <option value="ADJUSTMENT">Ajuste</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Produto</label>
                                <select required className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.product_id} onChange={(e) => setFormData({ ...formData, product_id: e.target.value })}>
                                    <option value="">Selecione...</option>
                                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (Est: {p.stock_quantity ?? 0})</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Quantidade</label>
                                <input required type="number" min="1" className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" value={formData.quantity} onChange={(e) => setFormData({ ...formData, quantity: e.target.value })} />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Motivo (opcional)</label>
                                <input className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF] focus:bg-white transition-all" placeholder="Ex: Compra" value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} />
                            </div>
                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setShowModal(false)} className="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium rounded-xl">Cancelar</button>
                                <button type="submit" className="px-5 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl">Registrar</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}
