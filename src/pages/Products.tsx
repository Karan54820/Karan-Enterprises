import { useEffect, useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';
import { toast } from 'sonner';
import type { Product, Brand, ProductCategory } from '@/lib/supabase-types';
import { Search, Plus, Minus, ShoppingCart, Loader2, Package } from 'lucide-react';

const categoryLabels: Record<ProductCategory, string> = {
  chargers: 'Chargers & Adapters',
  cables: 'Cables',
  earphones: 'Earphones & Audio',
  power_banks: 'Power Banks',
};

export default function Products() {
  const { isVerified } = useAuth();
  const { addItem, items, updateQuantity } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedBrand, setSelectedBrand] = useState<string>('all');

  useEffect(() => {
    fetchProducts();
    fetchBrands();
  }, []);

  const fetchProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products')
        .select(`
          *,
          brand:brands(*)
        `)
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setProducts((data as unknown as Product[]) || []);
    } catch (error) {
      console.error('Error fetching products:', error);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  const fetchBrands = async () => {
    try {
      const { data, error } = await supabase
        .from('brands')
        .select('*')
        .order('name');

      if (error) throw error;
      setBrands((data as Brand[]) || []);
    } catch (error) {
      console.error('Error fetching brands:', error);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
    const matchesBrand = selectedBrand === 'all' || product.brand_id === selectedBrand;
    return matchesSearch && matchesCategory && matchesBrand;
  });

  const getCartQuantity = (productId: string) => {
    const cartItem = items.find((item) => item.product.id === productId);
    return cartItem?.quantity || 0;
  };

  const handleAddToCart = (product: Product) => {
    if (!isVerified) {
      toast.error('Your account must be verified to add items to cart');
      return;
    }
    addItem(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  const handleUpdateQuantity = (product: Product, change: number) => {
    const currentQty = getCartQuantity(product.id);
    const newQty = currentQty + change;
    
    if (newQty <= 0) {
      updateQuantity(product.id, 0);
      toast.info(`${product.name} removed from cart`);
    } else {
      if (currentQty === 0) {
        addItem(product, 1);
      } else {
        updateQuantity(product.id, newQty);
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Products</h1>
          <p className="text-muted-foreground">Browse our wholesale catalog of mobile accessories</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search products or brands..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedBrand} onValueChange={setSelectedBrand}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="All Brands" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Brands</SelectItem>
              {brands.map((brand) => (
                <SelectItem key={brand.id} value={brand.id}>{brand.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <Package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold text-foreground mb-2">No products found</h3>
            <p className="text-muted-foreground">Try adjusting your search or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProducts.map((product) => {
              const cartQty = getCartQuantity(product.id);
              
              return (
                <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                  <div className="aspect-square bg-secondary/30 flex items-center justify-center">
                    {product.image_url ? (
                      <img 
                        src={product.image_url} 
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Package className="h-16 w-16 text-muted-foreground/50" />
                    )}
                  </div>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge variant="secondary" className="text-xs">
                        {categoryLabels[product.category]}
                      </Badge>
                      {product.stock > 0 ? (
                        <Badge className="bg-success/10 text-success text-xs">In Stock</Badge>
                      ) : (
                        <Badge variant="destructive" className="text-xs">Out of Stock</Badge>
                      )}
                    </div>
                    <h3 className="font-semibold text-foreground line-clamp-2 mb-1">{product.name}</h3>
                    {product.brand && (
                      <p className="text-sm text-muted-foreground mb-2">{product.brand.name}</p>
                    )}
                    <p className="text-lg font-bold text-primary">₹{Number(product.price).toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">Wholesale price per unit</p>
                  </CardContent>
                  <CardFooter className="p-4 pt-0">
                    {cartQty === 0 ? (
                      <Button 
                        className="w-full" 
                        onClick={() => handleAddToCart(product)}
                        disabled={!isVerified || product.stock === 0}
                      >
                        <ShoppingCart className="h-4 w-4 mr-2" />
                        Add to Order
                      </Button>
                    ) : (
                      <div className="flex items-center justify-between w-full">
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleUpdateQuantity(product, -1)}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="font-semibold text-lg">{cartQty}</span>
                        <Button 
                          variant="outline" 
                          size="icon"
                          onClick={() => handleUpdateQuantity(product, 1)}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
