'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, Eye, Trash2, CheckCircle, XCircle } from 'lucide-react'
import { Tables } from '@/types/database.types'
import Link from 'next/link'

type Order = Tables<'orders'>

export default function OrdersPage() {
    const [orders, setOrders] = useState<Order[]>([])
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => { fetchOrders() }, [])

    async function fetchOrders() {
        setLoading(true)
        const { data } = await supabase.from('orders').select('*').order('created_at', { ascending: false })
        if (data) setOrders(data)
        setLoading(false)
    }

    async function updateStatus(id: string, status: string) {
        await supabase.from('orders').update({ status }).eq('id', id)
        fetchOrders()
    }

    async function handleDelete(id: string) {
        if (confirm('Excluir pedido?')) {
            await supabase.from('orders').delete().eq('id', id)
            fetchOrders()
        }
    }

    const formatDate = (d: string) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })

    const statusBadge = (s: string) => {
        if (s === 'CONFIRMED') return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">Confirmado</span>
        if (s === 'CANCELLED') return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">Cancelado</span>
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700">Rascunho</span>
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Pedidos</h1>
                    <p className="text-gray-500">Gerencie suas vendas</p>
                </div>
                <Link href="/dashboard/orders/new" className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl">
                    <Plus size={20} />
                    Novo Pedido
                </Link>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50/50 text-gray-500 font-medium border-b border-gray-100">
                            <tr>
                                <th className="px-6 py-4">Pedido</th>
                                <th className="px-6 py-4">Cliente</th>
                                <th className="px-6 py-4">Data</th>
                                <th className="px-6 py-4">Total</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">Carregando...</td></tr>
                            ) : orders.length === 0 ? (
                                <tr><td colSpan={6} className="px-6 py-12 text-center text-gray-500">Nenhum pedido.</td></tr>
                            ) : (
                                orders.map((o) => (
                                    <tr key={o.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 font-medium text-gray-900">#{o.id.slice(0, 8)}</td>
                                        <td className="px-6 py-4">{o.customer_name}</td>
                                        <td className="px-6 py-4 text-gray-500">{formatDate(o.created_at)}</td>
                                        <td className="px-6 py-4 font-medium">R$ {(o.total_amount ?? 0).toFixed(2)}</td>
                                        <td className="px-6 py-4">{statusBadge(o.status)}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-1">
                                                {o.status === 'DRAFT' && (
                                                    <>
                                                        <button onClick={() => updateStatus(o.id, 'CONFIRMED')} className="p-2 hover:bg-green-50 rounded-lg text-green-600" title="Confirmar"><CheckCircle size={16} /></button>
                                                        <button onClick={() => updateStatus(o.id, 'CANCELLED')} className="p-2 hover:bg-red-50 rounded-lg text-red-600" title="Cancelar"><XCircle size={16} /></button>
                                                    </>
                                                )}
                                                <button onClick={() => handleDelete(o.id)} className="p-2 hover:bg-gray-100 rounded-lg text-red-600"><Trash2 size={16} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
