import { useEffect, useState } from 'react';
import { AdminLayout } from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { Order, OrderItem, Profile, OrderStatus } from '@/lib/supabase-types';
import { format } from 'date-fns';
import { Eye, MessageCircle, CheckCircle, XCircle, Loader2, ShoppingCart } from 'lucide-react';

type OrderWithDetails = Order & {
  profile: Profile;
  order_items: (OrderItem & { product: { name: string; brand: { name: string } | null } })[];
};

const statusColors: Record<OrderStatus, string> = {
  pending: 'bg-warning text-warning-foreground',
  approved: 'bg-success text-success-foreground',
  rejected: 'bg-destructive text-destructive-foreground',
};

export default function AdminOrders() {
  const [orders, setOrders] = useState<OrderWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [updating, setUpdating] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      // First fetch orders with order items
      const { data: ordersData, error: ordersError } = await supabase
        .from('orders')
        .select(`
          *,
          order_items (
            *,
            product:products (
              name,
              brand:brands (name)
            )
          )
        `)
        .order('created_at', { ascending: false });

      if (ordersError) throw ordersError;

      // Then fetch profiles for each order
      const ordersWithProfiles = await Promise.all(
        (ordersData || []).map(async (order) => {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('user_id', order.user_id)
            .single();

          return {
            ...order,
            profile: profileData || {
              shop_name: 'Unknown Shop',
              name: 'Unknown',
              phone: 'N/A',
              verification_status: 'unverified'
            },
          };
        })
      );

      setOrders(ordersWithProfiles as unknown as OrderWithDetails[]);
    } catch (error) {
      console.error('Error fetching orders:', error);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setUpdating(orderId);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status })
        .eq('id', orderId);

      if (error) throw error;

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status } : order
        )
      );

      toast.success(`Order marked as ${status}`);
    } catch (error) {
      console.error('Error updating order:', error);
      toast.error('Failed to update order status');
    } finally {
      setUpdating(null);
    }
  };

  const getOrderTotal = (order: OrderWithDetails) => {
    return order.order_items.reduce(
      (total, item) => total + Number(item.unit_price) * item.quantity,
      0
    );
  };

  const generateWhatsAppMessage = (order: OrderWithDetails) => {
    const items = order.order_items
      .map((item) => `- ${item.product.name} x${item.quantity}`)
      .join('\n');

    return encodeURIComponent(
      `*New Order from Karan Enterprises Website*\n\n` +
      `*Shop:* ${order.profile.shop_name}\n` +
      `*Phone:* ${order.profile.phone}\n` +
      `*Order ID:* #${order.id.slice(0, 8).toUpperCase()}\n\n` +
      `*Items:*\n${items}\n\n` +
      `*Total:* ₹${getOrderTotal(order).toFixed(2)}\n\n` +
      (order.notes ? `*Notes:* ${order.notes}` : '')
    );
  };

  const openWhatsApp = (order: OrderWithDetails) => {
    const message = generateWhatsAppMessage(order);
    window.open(`https://wa.me/919876543210?text=${message}`, '_blank');
  };

  const filteredOrders = orders.filter((order) => {
    if (filter === 'all') return true;
    return order.status === filter;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">
              Order Management
            </h1>
            <p className="text-muted-foreground">
              View and manage customer orders
            </p>
          </div>
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Orders</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Orders ({filteredOrders.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                No orders found
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order ID</TableHead>
                      <TableHead>Shop</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>User Status</TableHead>
                      <TableHead>Order Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((order) => (
                      <TableRow key={order.id}>
                        <TableCell className="font-mono text-sm">
                          #{order.id.slice(0, 8).toUpperCase()}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{order.profile.shop_name}</p>
                            <p className="text-sm text-muted-foreground">{order.profile.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell>{order.order_items.length} items</TableCell>
                        <TableCell className="font-medium">
                          ₹{getOrderTotal(order).toFixed(2)}
                        </TableCell>
                        <TableCell>
                          {format(new Date(order.created_at), 'PP')}
                        </TableCell>
                        <TableCell>
                          <Badge
                            className={
                              order.profile.verification_status === 'verified'
                                ? 'bg-success/10 text-success'
                                : 'bg-warning/10 text-warning'
                            }
                          >
                            {order.profile.verification_status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={statusColors[order.status]}>
                            {order.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setSelectedOrder(order)}
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="max-w-2xl">
                                <DialogHeader>
                                  <DialogTitle>
                                    Order #{order.id.slice(0, 8).toUpperCase()}
                                  </DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <p className="text-sm text-muted-foreground">Shop</p>
                                      <p className="font-medium">{order.profile.shop_name}</p>
                                    </div>
                                    <div>
                                      <p className="text-sm text-muted-foreground">Phone</p>
                                      <p className="font-medium">{order.profile.phone}</p>
                                    </div>
                                  </div>

                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Product</TableHead>
                                        <TableHead className="text-center">Qty</TableHead>
                                        <TableHead className="text-right">Price</TableHead>
                                        <TableHead className="text-right">Total</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {order.order_items.map((item) => (
                                        <TableRow key={item.id}>
                                          <TableCell>
                                            <div>
                                              <p className="font-medium">{item.product.name}</p>
                                              {item.product.brand && (
                                                <p className="text-sm text-muted-foreground">
                                                  {item.product.brand.name}
                                                </p>
                                              )}
                                            </div>
                                          </TableCell>
                                          <TableCell className="text-center">{item.quantity}</TableCell>
                                          <TableCell className="text-right">
                                            ₹{Number(item.unit_price).toFixed(2)}
                                          </TableCell>
                                          <TableCell className="text-right font-medium">
                                            ₹{(Number(item.unit_price) * item.quantity).toFixed(2)}
                                          </TableCell>
                                        </TableRow>
                                      ))}
                                    </TableBody>
                                  </Table>

                                  <div className="flex justify-between text-lg font-bold border-t pt-4">
                                    <span>Total</span>
                                    <span>₹{getOrderTotal(order).toFixed(2)}</span>
                                  </div>

                                  {order.notes && (
                                    <div className="p-3 bg-secondary/50 rounded-lg">
                                      <p className="text-sm font-medium mb-1">Notes:</p>
                                      <p className="text-sm text-muted-foreground">{order.notes}</p>
                                    </div>
                                  )}
                                </div>
                              </DialogContent>
                            </Dialog>

                            {order.status === 'pending' && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-success border-success hover:bg-success hover:text-success-foreground"
                                  onClick={() => updateOrderStatus(order.id, 'approved')}
                                  disabled={updating === order.id}
                                >
                                  {updating === order.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <CheckCircle className="h-4 w-4" />
                                  )}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground"
                                  onClick={() => updateOrderStatus(order.id, 'rejected')}
                                  disabled={updating === order.id}
                                >
                                  {updating === order.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                  ) : (
                                    <XCircle className="h-4 w-4" />
                                  )}
                                </Button>
                              </>
                            )}

                            {order.status === 'approved' &&
                              order.profile.verification_status === 'verified' && (
                                <Button
                                  size="sm"
                                  className="bg-success hover:bg-success/90"
                                  onClick={() => openWhatsApp(order)}
                                >
                                  <MessageCircle className="h-4 w-4 mr-1" />
                                  WhatsApp
                                </Button>
                              )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
