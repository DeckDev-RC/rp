'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Package, ShoppingCart, TrendingUp, AlertTriangle, ArrowUpRight, ArrowDownRight, RefreshCw } from 'lucide-react'

interface Stats {
    totalProducts: number
    lowStockProducts: number
    totalOrders: number
    confirmedOrders: number
    totalRevenue: number
    recentMovements: { id: string; type: string; quantity: number; product_name: string; created_at: string }[]
}

export default function ReportsPage() {
    const [stats, setStats] = useState<Stats>({ totalProducts: 0, lowStockProducts: 0, totalOrders: 0, confirmedOrders: 0, totalRevenue: 0, recentMovements: [] })
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => { fetchStats() }, [])

    async function fetchStats() {
        setLoading(true)
        const [p, o, m] = await Promise.all([
            supabase.from('products').select('*'),
            supabase.from('orders').select('*'),
            supabase.from('inventory_movements').select('*, products(name)').order('created_at', { ascending: false }).limit(10)
        ])
        const products = p.data || []
        const orders = o.data || []
        setStats({
            totalProducts: products.length,
            lowStockProducts: products.filter(x => (x.stock_quantity ?? 0) <= (x.min_stock_alert ?? 5)).length,
            totalOrders: orders.length,
            confirmedOrders: orders.filter(x => x.status === 'CONFIRMED').length,
            totalRevenue: orders.filter(x => x.status === 'CONFIRMED').reduce((s, x) => s + (x.total_amount || 0), 0),
            recentMovements: (m.data || []).map(x => ({ id: x.id, type: x.type, quantity: x.quantity, product_name: (x.products as any)?.name || '-', created_at: x.created_at }))
        })
        setLoading(false)
    }

    const formatDate = (d: string) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

    if (loading) return <div className="text-center py-12 text-gray-500">Carregando...</div>

    const cards = [
        { title: 'Total de Produtos', value: stats.totalProducts, icon: Package, bg: 'bg-blue-50', color: 'text-blue-600' },
        { title: 'Estoque Baixo', value: stats.lowStockProducts, icon: AlertTriangle, bg: 'bg-yellow-50', color: 'text-yellow-600' },
        { title: 'Pedidos Confirmados', value: `${stats.confirmedOrders}/${stats.totalOrders}`, icon: ShoppingCart, bg: 'bg-purple-50', color: 'text-purple-600' },
        { title: 'Receita Total', value: `R$ ${stats.totalRevenue.toFixed(2)}`, icon: TrendingUp, bg: 'bg-green-50', color: 'text-green-600' }
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
                <p className="text-gray-500">Visão geral do seu negócio</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((c, i) => {
                    const Icon = c.icon
                    return (
                        <div key={i} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 hover:shadow-md transition-shadow">
                            <div className="flex items-center gap-4">
                                <div className={`w-12 h-12 ${c.bg} rounded-xl flex items-center justify-center`}>
                                    <Icon className={c.color} size={24} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{c.title}</p>
                                    <p className={`text-3xl font-bold mt-1 ${c.color}`}>{c.value}</p>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h2 className="font-semibold text-[#0B2C5F] mb-4 text-lg">Movimentações Recentes</h2>
                {stats.recentMovements.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Nenhuma movimentação.</p>
                ) : (
                    <div className="space-y-2">
                        {stats.recentMovements.map(m => (
                            <div key={m.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${m.type === 'IN' ? 'bg-green-100' : m.type === 'OUT' ? 'bg-red-100' : 'bg-gray-100'}`}>
                                        {m.type === 'IN' ? <ArrowUpRight className="text-green-600" size={16} /> : m.type === 'OUT' ? <ArrowDownRight className="text-red-600" size={16} /> : <RefreshCw className="text-gray-600" size={16} />}
                                    </div>
                                    <div>
                                        <p className="font-medium text-sm">{m.product_name}</p>
                                        <p className="text-xs text-gray-500">{formatDate(m.created_at)}</p>
                                    </div>
                                </div>
                                <span className={`font-semibold ${m.type === 'IN' ? 'text-green-600' : m.type === 'OUT' ? 'text-red-600' : 'text-gray-600'}`}>
                                    {m.type === 'IN' ? '+' : m.type === 'OUT' ? '-' : ''}{m.quantity}
                                </span>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
