export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export type Database = {
    public: {
        Tables: {
            categories: {
                Row: {
                    created_at: string
                    description: string | null
                    id: string
                    name: string
                }
                Insert: {
                    created_at?: string
                    description?: string | null
                    id?: string
                    name: string
                }
                Update: {
                    created_at?: string
                    description?: string | null
                    id?: string
                    name?: string
                }
            }
            customers: {
                Row: {
                    address: string | null
                    created_at: string
                    document: string | null
                    email: string | null
                    id: string
                    name: string
                    phone: string | null
                }
                Insert: {
                    address?: string | null
                    created_at?: string
                    document?: string | null
                    email?: string | null
                    id?: string
                    name: string
                    phone?: string | null
                }
                Update: {
                    address?: string | null
                    created_at?: string
                    document?: string | null
                    email?: string | null
                    id?: string
                    name?: string
                    phone?: string | null
                }
            }
            inventory_movements: {
                Row: {
                    created_at: string
                    created_by: string | null
                    id: string
                    product_id: string
                    quantity: number
                    reason: string | null
                    type: string
                }
                Insert: {
                    created_at?: string
                    created_by?: string | null
                    id?: string
                    product_id: string
                    quantity: number
                    reason?: string | null
                    type: string
                }
                Update: {
                    created_at?: string
                    created_by?: string | null
                    id?: string
                    product_id?: string
                    quantity?: number
                    reason?: string | null
                    type?: string
                }
            }
            order_items: {
                Row: {
                    id: string
                    order_id: string
                    price_at_time: number
                    product_id: string
                    quantity: number
                }
                Insert: {
                    id?: string
                    order_id: string
                    price_at_time: number
                    product_id: string
                    quantity: number
                }
                Update: {
                    id?: string
                    order_id?: string
                    price_at_time?: number
                    product_id?: string
                    quantity?: number
                }
            }
            orders: {
                Row: {
                    created_at: string
                    created_by: string | null
                    customer_id: string | null
                    customer_name: string
                    id: string
                    status: string
                    total_amount: number | null
                }
                Insert: {
                    created_at?: string
                    created_by?: string | null
                    customer_id?: string | null
                    customer_name: string
                    id?: string
                    status?: string
                    total_amount?: number | null
                }
                Update: {
                    created_at?: string
                    created_by?: string | null
                    customer_id?: string | null
                    customer_name?: string
                    id?: string
                    status?: string
                    total_amount?: number | null
                }
            }
            products: {
                Row: {
                    category: string | null
                    category_id: string | null
                    cost: number
                    created_at: string
                    id: string
                    image_url: string | null
                    min_stock_alert: number | null
                    name: string
                    price: number
                    sku: string
                    stock_quantity: number | null
                    supplier_id: string | null
                    unit: string
                }
                Insert: {
                    category?: string | null
                    category_id?: string | null
                    cost: number
                    created_at?: string
                    id?: string
                    image_url?: string | null
                    min_stock_alert?: number | null
                    name: string
                    price: number
                    sku: string
                    stock_quantity?: number | null
                    supplier_id?: string | null
                    unit?: string
                }
                Update: {
                    category?: string | null
                    category_id?: string | null
                    cost?: number
                    created_at?: string
                    id?: string
                    image_url?: string | null
                    min_stock_alert?: number | null
                    name?: string
                    price?: number
                    sku?: string
                    stock_quantity?: number | null
                    supplier_id?: string | null
                    unit?: string
                }
            }
            profiles: {
                Row: {
                    avatar_url: string | null
                    created_at: string
                    email: string | null
                    full_name: string | null
                    id: string
                    role: string
                    updated_at: string
                }
                Insert: {
                    avatar_url?: string | null
                    created_at?: string
                    email?: string | null
                    full_name?: string | null
                    id: string
                    role?: string
                    updated_at?: string
                }
                Update: {
                    avatar_url?: string | null
                    created_at?: string
                    email?: string | null
                    full_name?: string | null
                    id?: string
                    role?: string
                    updated_at?: string
                }
            }
            suppliers: {
                Row: {
                    address: string | null
                    contact_name: string | null
                    created_at: string
                    email: string | null
                    id: string
                    name: string
                    phone: string | null
                }
                Insert: {
                    address?: string | null
                    contact_name?: string | null
                    created_at?: string
                    email?: string | null
                    id?: string
                    name: string
                    phone?: string | null
                }
                Update: {
                    address?: string | null
                    contact_name?: string | null
                    created_at?: string
                    email?: string | null
                    id?: string
                    name?: string
                    phone?: string | null
                }
            }
        }
    }
}

// Helper types
export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type InsertTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type UpdateTables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']
