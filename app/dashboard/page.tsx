'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Package, ShoppingCart, TrendingUp, AlertTriangle } from 'lucide-react'

interface Stats {
    totalProducts: number
    lowStockProducts: number
    totalOrders: number
    totalRevenue: number
}

export default function DashboardPage() {
    const [stats, setStats] = useState<Stats>({
        totalProducts: 0,
        lowStockProducts: 0,
        totalOrders: 0,
        totalRevenue: 0
    })
    const [loading, setLoading] = useState(true)
    const supabase = createClient()

    useEffect(() => {
        fetchStats()
    }, [])

    async function fetchStats() {
        const [productsRes, ordersRes] = await Promise.all([
            supabase.from('products').select('*'),
            supabase.from('orders').select('*').eq('status', 'CONFIRMED')
        ])

        const products = productsRes.data || []
        const orders = ordersRes.data || []

        setStats({
            totalProducts: products.length,
            lowStockProducts: products.filter(p => (p.stock_quantity ?? 0) <= (p.min_stock_alert ?? 5)).length,
            totalOrders: orders.length,
            totalRevenue: orders.reduce((sum, o) => sum + (o.total_amount || 0), 0)
        })
        setLoading(false)
    }

    const cards = [
        {
            title: 'Total de Produtos',
            value: stats.totalProducts,
            icon: Package,
            color: 'bg-blue-500',
            bgLight: 'bg-blue-50'
        },
        {
            title: 'Estoque Baixo',
            value: stats.lowStockProducts,
            icon: AlertTriangle,
            color: 'bg-yellow-500',
            bgLight: 'bg-yellow-50',
            textColor: 'text-yellow-600'
        },
        {
            title: 'Pedidos Confirmados',
            value: stats.totalOrders,
            icon: ShoppingCart,
            color: 'bg-purple-500',
            bgLight: 'bg-purple-50'
        },
        {
            title: 'Receita Total',
            value: `R$ ${stats.totalRevenue.toFixed(2)}`,
            icon: TrendingUp,
            color: 'bg-green-500',
            bgLight: 'bg-green-50',
            textColor: 'text-green-600'
        }
    ]

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">Visão Geral</h1>
                <p className="text-gray-500">Bem-vindo ao seu painel de controle</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card, index) => {
                    const Icon = card.icon
                    return (
                        <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="flex flex-col gap-4">
                                <div className="flex items-center justify-between">
                                    <div className="p-2 bg-blue-50/50 rounded-lg">
                                        <Icon className="text-[#1E5EFF]" size={24} />
                                    </div>
                                    {/* Optional: Add percentage or trend here if available */}
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{card.title}</p>
                                    <p className={`text-3xl font-bold mt-1 ${card.textColor || 'text-[#0B2C5F]'}`}>
                                        {loading ? '--' : card.value}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="font-semibold text-[#0B2C5F] mb-4 text-lg">Ações Rápidas</h3>
                    <div className="space-y-2">
                        <a href="/dashboard/products/new" className="block p-3 rounded-xl bg-blue-50/50 hover:bg-blue-50 text-[#1E5EFF] font-medium transition-colors">
                            + Cadastrar novo produto
                        </a>
                        <a href="/dashboard/orders/new" className="block p-3 rounded-xl bg-blue-50/50 hover:bg-blue-50 text-[#1E5EFF] font-medium transition-colors">
                            + Criar novo pedido
                        </a>
                        <a href="/dashboard/inventory" className="block p-3 rounded-xl bg-blue-50/50 hover:bg-blue-50 text-[#1E5EFF] font-medium transition-colors">
                            + Registrar movimentação de estoque
                        </a>
                    </div>
                </div>

                <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
                    <h3 className="font-semibold text-[#0B2C5F] mb-4 text-lg">Sistema</h3>
                    <div className="space-y-4 text-sm">
                        <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50/50">
                            <span className="text-gray-500">Versão</span>
                            <span className="font-medium text-gray-900">1.0.0</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50/50">
                            <span className="text-gray-500">Database</span>
                            <span className="font-medium text-green-600 bg-green-50 px-2 py-1 rounded-lg">Conectado</span>
                        </div>
                        <div className="flex justify-between items-center p-3 rounded-xl bg-gray-50/50">
                            <span className="text-gray-500">Última atualização</span>
                            <span className="font-medium text-gray-900">{new Date().toLocaleDateString('pt-BR')}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
