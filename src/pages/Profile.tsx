import { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
    User,
    Store,
    Mail,
    Phone,
    Shield,
    CheckCircle2,
    Clock,
    XCircle,
    Loader2,
    Save
} from 'lucide-react';

export default function Profile() {
    const { user, profile, isVerified, refreshProfile } = useAuth();
    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: profile?.name || '',
        shop_name: profile?.shop_name || '',
        phone: profile?.phone || '',
    });

    const getVerificationBadge = () => {
        const status = profile?.verification_status;
        switch (status) {
            case 'verified':
                return (
                    <Badge className="bg-green-500/10 text-green-500 border-green-500/20">
                        <CheckCircle2 className="h-3 w-3 mr-1" />
                        Verified
                    </Badge>
                );
            case 'unverified':
                return (
                    <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">
                        <Clock className="h-3 w-3 mr-1" />
                        Pending Verification
                    </Badge>
                );
            case 'spam':
                return (
                    <Badge variant="destructive" className="bg-red-500/10 text-red-500 border-red-500/20">
                        <XCircle className="h-3 w-3 mr-1" />
                        Blocked
                    </Badge>
                );
            default:
                return null;
        }
    };

    const handleSave = async () => {
        if (!user) return;

        setLoading(true);
        try {
            const { error } = await supabase
                .from('profiles')
                .update({
                    name: formData.name,
                    shop_name: formData.shop_name,
                    phone: formData.phone || null,
                })
                .eq('user_id', user.id);

            if (error) throw error;

            toast.success('Profile updated successfully!');
            setEditing(false);
            refreshProfile?.();
        } catch (error) {
            console.error('Error updating profile:', error);
            toast.error('Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            name: profile?.name || '',
            shop_name: profile?.shop_name || '',
            phone: profile?.phone || '',
        });
        setEditing(false);
    };

    if (!profile) {
        return (
            <div className="min-h-screen flex flex-col bg-background">
                <Header />
                <main className="flex-1 container mx-auto px-4 py-8 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <Header />
            <main className="flex-1 container mx-auto px-4 py-8">
                <div className="max-w-2xl mx-auto">
                    <div className="mb-8">
                        <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">My Profile</h1>
                        <p className="text-muted-foreground">Manage your account information</p>
                    </div>

                    <div className="space-y-6">
                        {/* Account Status Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-lg">Account Status</CardTitle>
                                        <CardDescription>Your verification and account details</CardDescription>
                                    </div>
                                    {getVerificationBadge()}
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="flex items-center gap-4">
                                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                                        <User className="h-8 w-8 text-primary" />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-foreground">{profile.name}</p>
                                        <p className="text-sm text-muted-foreground">{profile.shop_name}</p>
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Member since {new Date(profile.created_at).toLocaleDateString('en-IN', {
                                                year: 'numeric',
                                                month: 'long',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </div>
                                </div>

                                {!isVerified && (
                                    <div className="mt-4 p-3 bg-warning/10 border border-warning/20 rounded-lg">
                                        <p className="text-sm text-muted-foreground">
                                            <Shield className="h-4 w-4 inline mr-2 text-warning" />
                                            Your account is pending verification. You'll be able to place orders once verified.
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Profile Information Card */}
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <CardTitle className="text-lg">Profile Information</CardTitle>
                                        <CardDescription>Your personal and business details</CardDescription>
                                    </div>
                                    {!editing && (
                                        <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                                            Edit
                                        </Button>
                                    )}
                                </div>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {editing ? (
                                    <>
                                        <div className="space-y-2">
                                            <Label htmlFor="name">Full Name</Label>
                                            <div className="relative">
                                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    id="name"
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    className="pl-10"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="shop_name">Shop Name</Label>
                                            <div className="relative">
                                                <Store className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    id="shop_name"
                                                    value={formData.shop_name}
                                                    onChange={(e) => setFormData({ ...formData, shop_name: e.target.value })}
                                                    className="pl-10"
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-2">
                                            <Label htmlFor="phone">Phone Number</Label>
                                            <div className="relative">
                                                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                                <Input
                                                    id="phone"
                                                    type="tel"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    className="pl-10"
                                                    placeholder="Your phone number"
                                                />
                                            </div>
                                        </div>

                                        <Separator />

                                        <div className="flex gap-2">
                                            <Button onClick={handleSave} disabled={loading}>
                                                {loading ? (
                                                    <>
                                                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                                        Saving...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Save className="h-4 w-4 mr-2" />
                                                        Save Changes
                                                    </>
                                                )}
                                            </Button>
                                            <Button variant="outline" onClick={handleCancel} disabled={loading}>
                                                Cancel
                                            </Button>
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                                            <User className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Full Name</p>
                                                <p className="font-medium">{profile.name}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                                            <Store className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Shop Name</p>
                                                <p className="font-medium">{profile.shop_name}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                                            <Mail className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Email</p>
                                                <p className="font-medium">{user?.email || profile.email || 'Not set'}</p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                                            <Phone className="h-5 w-5 text-muted-foreground" />
                                            <div>
                                                <p className="text-xs text-muted-foreground">Phone</p>
                                                <p className="font-medium">{profile.phone || 'Not set'}</p>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}
