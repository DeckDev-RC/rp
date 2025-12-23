'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Plus, Trash2, ShoppingCart } from 'lucide-react'
import Link from 'next/link'
import { Tables } from '@/types/database.types'

type Product = Tables<'products'>
type Customer = Tables<'customers'>
interface CartItem { product: Product; quantity: number }

export default function NewOrderPage() {
    const router = useRouter()
    const supabase = createClient()
    const [products, setProducts] = useState<Product[]>([])
    const [customers, setCustomers] = useState<Customer[]>([])
    const [cart, setCart] = useState<CartItem[]>([])
    const [selectedCustomer, setSelectedCustomer] = useState('')
    const [customerName, setCustomerName] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => { fetchData() }, [])

    async function fetchData() {
        const [p, c] = await Promise.all([
            supabase.from('products').select('*').order('name'),
            supabase.from('customers').select('*').order('name')
        ])
        if (p.data) setProducts(p.data)
        if (c.data) setCustomers(c.data)
    }

    function addToCart(product: Product) {
        const existing = cart.find(i => i.product.id === product.id)
        if (existing) setCart(cart.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i))
        else setCart([...cart, { product, quantity: 1 }])
    }

    function removeFromCart(id: string) { setCart(cart.filter(i => i.product.id !== id)) }
    function updateQty(id: string, qty: number) { qty <= 0 ? removeFromCart(id) : setCart(cart.map(i => i.product.id === id ? { ...i, quantity: qty } : i)) }
    function getTotal() { return cart.reduce((s, i) => s + (i.product.price * i.quantity), 0) }

    async function handleSubmit() {
        if (cart.length === 0) return alert('Adicione produtos.')
        const name = selectedCustomer ? customers.find(c => c.id === selectedCustomer)?.name || customerName : customerName
        if (!name) return alert('Informe o cliente.')

        setLoading(true)
        const { data: order, error } = await supabase.from('orders').insert({ customer_name: name, customer_id: selectedCustomer || null, total_amount: getTotal(), status: 'DRAFT' }).select().single()
        if (error || !order) { alert('Erro: ' + error?.message); setLoading(false); return }

        await supabase.from('order_items').insert(cart.map(i => ({ order_id: order.id, product_id: i.product.id, quantity: i.quantity, price_at_time: i.product.price })))
        router.push('/dashboard/orders')
        setLoading(false)
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-4">
                <Link href="/dashboard/orders" className="p-2 hover:bg-gray-100 rounded-full"><ArrowLeft size={20} className="text-gray-500" /></Link>
                <h1 className="text-2xl font-bold text-gray-900">Novo Pedido</h1>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <h2 className="font-semibold text-[#0B2C5F] mb-4">Produtos</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                        {products.map(p => (
                            <div key={p.id} className="flex items-center justify-between p-3 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors">
                                <div>
                                    <p className="font-medium text-gray-900">{p.name}</p>
                                    <p className="text-sm text-gray-500">R$ {p.price.toFixed(2)} • Est: {p.stock_quantity ?? 0}</p>
                                </div>
                                <button onClick={() => addToCart(p)} className="p-2 bg-[#1E5EFF] text-white rounded-lg hover:bg-[#1a52e0] transition-colors"><Plus size={16} /></button>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                    <div className="flex items-center gap-2 mb-4 text-[#0B2C5F]"><ShoppingCart size={20} /><h2 className="font-semibold">Carrinho</h2></div>
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">Cliente</label>
                        <select className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl mb-2 focus:outline-none focus:border-[#1E5EFF]" value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)}>
                            <option value="">-- Selecione --</option>
                            {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                        {!selectedCustomer && <input className="w-full h-11 px-4 bg-gray-50/50 border border-gray-100 rounded-xl focus:outline-none focus:border-[#1E5EFF]" placeholder="Nome do cliente" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />}
                    </div>

                    <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                        {cart.length === 0 ? <p className="text-sm text-gray-500 text-center py-4">Vazio</p> : cart.map(i => (
                            <div key={i.product.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{i.product.name}</p>
                                    <p className="text-xs text-gray-500">R$ {i.product.price.toFixed(2)} x {i.quantity}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <input type="number" min="1" className="w-16 h-8 px-2 text-center text-sm border border-gray-200 rounded-lg" value={i.quantity} onChange={(e) => updateQty(i.product.id, parseInt(e.target.value) || 0)} />
                                    <button onClick={() => removeFromCart(i.product.id)} className="p-1 text-red-500 hover:bg-red-50 rounded"><Trash2 size={14} /></button>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-gray-100 pt-4 mb-4">
                        <div className="flex justify-between items-center">
                            <span className="font-medium text-gray-700">Total:</span>
                            <span className="text-xl font-bold text-[#1E5EFF]">R$ {getTotal().toFixed(2)}</span>
                        </div>
                    </div>

                    <button onClick={handleSubmit} disabled={loading || cart.length === 0} className="w-full py-3 bg-[#1E5EFF] hover:bg-[#1a52e0] text-white font-medium rounded-xl disabled:opacity-50 transition-colors">
                        {loading ? 'Salvando...' : 'Criar Pedido'}
                    </button>
                </div>
            </div>
        </div>
    )
}
