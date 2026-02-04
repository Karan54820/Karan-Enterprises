// Additional type definitions for Supabase enums and tables

export type VerificationStatus = 'unverified' | 'verified' | 'spam';
export type OrderStatus = 'pending' | 'approved' | 'rejected';
export type ProductCategory = 'chargers' | 'cables' | 'earphones' | 'power_banks';
export type AppRole = 'admin';

export interface Profile {
  id: string;
  user_id: string;
  name: string;
  shop_name: string;
  phone: string | null;
  email: string | null;
  verification_status: VerificationStatus;
  created_at: string;
  updated_at: string;
}

export interface Brand {
  id: string;
  name: string;
  logo_url: string | null;
  created_at: string;
}

export interface Product {
  id: string;
  name: string;
  brand_id: string | null;
  category: ProductCategory;
  price: number;
  image_url: string | null;
  stock: number;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  brand?: Brand;
}

export interface Order {
  id: string;
  user_id: string;
  status: OrderStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  profile?: Profile;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  created_at: string;
  product?: Product;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
}

// Cart item for local state
export interface CartItem {
  product: Product;
  quantity: number;
}
