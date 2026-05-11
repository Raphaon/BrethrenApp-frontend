export type ProductType = 'BOOK' | 'HYMNAL' | 'AUDIO' | 'RESOURCE';
export type ProductStatus = 'AVAILABLE' | 'OUT_OF_STOCK' | 'DISCONTINUED';
export type ShopOrderStatus = 'PENDING' | 'CONFIRMED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';
export type DeliveryMethod = 'PICKUP' | 'DELIVERY';

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  BOOK: 'Livre',
  HYMNAL: 'Cantique',
  AUDIO: 'Audio',
  RESOURCE: 'Ressource',
};

export const PRODUCT_STATUS_LABELS: Record<ProductStatus, string> = {
  AVAILABLE: 'Disponible',
  OUT_OF_STOCK: 'Rupture de stock',
  DISCONTINUED: 'Discontinué',
};

export const ORDER_STATUS_LABELS: Record<ShopOrderStatus, string> = {
  PENDING: 'En attente',
  CONFIRMED: 'Confirmée',
  SHIPPED: 'Expédiée',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
};

export const ORDER_STATUS_COLORS: Record<ShopOrderStatus, 'default' | 'warning' | 'info' | 'success' | 'error'> = {
  PENDING: 'warning',
  CONFIRMED: 'info',
  SHIPPED: 'info',
  DELIVERED: 'success',
  CANCELLED: 'error',
};

export interface Product {
  id: string;
  title: string;
  author?: string | null;
  publisher?: string | null;
  type: ProductType;
  price: string;
  currency: string;
  description?: string | null;
  coverUrl?: string | null;
  stock: number;
  status: ProductStatus;
  assemblyId?: string | null;
  assembly?: { id: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  unitPrice: string;
  product: Pick<Product, 'id' | 'title' | 'type' | 'author'>;
}

export interface ShopOrder {
  id: string;
  reference: string;
  userId: string;
  total: string;
  currency: string;
  status: ShopOrderStatus;
  deliveryMethod: DeliveryMethod;
  deliveryAddress?: string | null;
  notes?: string | null;
  assemblyId?: string | null;
  assembly?: { id: string; name: string } | null;
  user: { id: string; firstName: string; lastName: string; email: string };
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ShopStats {
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
}

export interface ProductsFilter {
  search?: string;
  type?: ProductType;
  status?: ProductStatus;
  assemblyId?: string;
  page?: number;
  limit?: number;
}

export interface OrdersFilter {
  status?: ShopOrderStatus;
  assemblyId?: string;
  page?: number;
  limit?: number;
}

export interface CreateProductDto {
  title: string;
  author?: string;
  publisher?: string;
  type: ProductType;
  price: number;
  currency?: string;
  description?: string;
  coverUrl?: string;
  stock?: number;
  status?: ProductStatus;
  assemblyId?: string;
}

export type UpdateProductDto = Partial<CreateProductDto>;
