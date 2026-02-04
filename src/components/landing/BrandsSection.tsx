const brands = [
  {
    name: 'ERD',
    logo: '/brands/erd.png',
    fallback: '🔌'
  },
  {
    name: 'Portronics',
    logo: '/brands/portronics.png',
    fallback: '🎵'
  },
  {
    name: 'TouchTek',
    logo: '/brands/touchtek.png',
    fallback: '📱'
  },
  {
    name: 'BDX',
    logo: '/brands/bdx.png',
    fallback: '⚡'
  },
];

export function BrandsSection() {
  return (
    <section className="py-16 bg-secondary/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
            Authorized Distributor of Top Brands
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            We partner with leading mobile accessory brands to bring you genuine products at wholesale prices.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-w-3xl mx-auto">
          {brands.map((brand) => (
            <div
              key={brand.name}
              className="flex flex-col items-center justify-center p-6 bg-card rounded-xl border border-border hover:shadow-lg hover:border-primary/30 transition-all duration-300"
            >
              <div className="h-16 w-16 flex items-center justify-center mb-3">
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="max-h-full max-w-full object-contain"
                  onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    target.nextElementSibling?.classList.remove('hidden');
                  }}
                />
                <span className="text-4xl hidden">{brand.fallback}</span>
              </div>
              <span className="text-sm font-semibold text-foreground">{brand.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
