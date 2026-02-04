import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useAuth } from '@/hooks/useAuth';
import { Package, ShoppingCart, ClipboardList, AlertCircle } from 'lucide-react';

export default function Dashboard() {
  const { profile, isVerified, verificationStatus } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground">
              Welcome, {profile?.name || 'User'}!
            </h1>
            {verificationStatus === 'verified' && (
              <Badge className="bg-success text-success-foreground">Verified</Badge>
            )}
            {verificationStatus === 'unverified' && (
              <Badge className="bg-warning text-warning-foreground">Unverified</Badge>
            )}
          </div>
          <p className="text-muted-foreground">{profile?.shop_name}</p>
        </div>

        {/* Unverified Warning */}
        {!isVerified && (
          <div className="mb-8 p-4 bg-warning/10 border border-warning/20 rounded-lg flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-warning shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-foreground mb-1">Account Under Verification</h3>
              <p className="text-sm text-muted-foreground">
                Your account is currently being verified by our team. 
                Once verified, you'll be able to place orders. 
                This usually takes 24-48 hours. For urgent queries, please contact us via WhatsApp.
              </p>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-2">
                <Package className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Browse Products</CardTitle>
              <CardDescription>
                Explore our wide range of mobile accessories from top brands.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full">
                <Link to="/products">View Products</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-2">
                <ShoppingCart className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">Place Order</CardTitle>
              <CardDescription>
                {isVerified 
                  ? 'Add products to cart and place your wholesale order.'
                  : 'Available after account verification.'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild className="w-full" disabled={!isVerified}>
                <Link to="/cart">Go to Cart</Link>
              </Button>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-2">
                <ClipboardList className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-lg">My Orders</CardTitle>
              <CardDescription>
                Track your orders and view order history.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" className="w-full">
                <Link to="/orders">View Orders</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}
