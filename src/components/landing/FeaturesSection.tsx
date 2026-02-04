import { Shield, BadgeCheck, Headphones, TrendingUp, Truck, Clock } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Genuine Products',
    description: 'All products are sourced directly from authorized channels with warranty support.',
  },
  {
    icon: BadgeCheck,
    title: 'Wholesale Pricing',
    description: 'Best-in-market wholesale prices designed for retailers and shop owners.',
  },
  {
    icon: Headphones,
    title: 'Wide Selection',
    description: 'Chargers, cables, earphones, power banks - everything your customers need.',
  },
  {
    icon: TrendingUp,
    title: 'Grow Your Business',
    description: 'Partner with us to expand your product range and increase your profits.',
  },
  {
    icon: Truck,
    title: 'Reliable Supply',
    description: 'Consistent stock availability with quick order processing and delivery.',
  },
  {
    icon: Clock,
    title: 'Easy Ordering',
    description: 'Simple online ordering system - browse, add to cart, and place orders 24/7.',
  },
];

export function FeaturesSection() {
  return (
    <section className="py-16 bg-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Why Choose Karan Enterprises?
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            We're committed to helping your retail business succeed with quality products and reliable service.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div 
              key={index}
              className="p-6 bg-card rounded-xl border border-border hover:border-primary/30 hover:shadow-lg transition-all"
            >
              <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-lg mb-4">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
