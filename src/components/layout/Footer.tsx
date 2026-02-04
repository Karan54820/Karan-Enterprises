import { Phone, MapPin, MessageCircle } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground text-primary font-bold text-lg">
                KE
              </div>
              <span className="text-xl font-bold">Karan Enterprises</span>
            </div>
            <p className="text-primary-foreground/80 text-sm leading-relaxed">
              Authorized Distributor of Premium Mobile Accessories. 
              Serving retailers and shop owners with quality products at wholesale prices.
            </p>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Us</h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Phone className="h-4 w-4 text-primary-foreground/80" />
                <span className="text-sm text-primary-foreground/80">+91 98765 43210</span>
              </div>
              <div className="flex items-center gap-3">
                <MessageCircle className="h-4 w-4 text-primary-foreground/80" />
                <a 
                  href="https://wa.me/919876543210" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-sm text-primary-foreground/80 hover:text-primary-foreground transition-colors"
                >
                  WhatsApp: +91 98765 43210
                </a>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-primary-foreground/80 mt-0.5" />
                <span className="text-sm text-primary-foreground/80">
                  Shop No. 123, Mobile Market,<br />
                  Main Road, Your City - 110001
                </span>
              </div>
            </div>
          </div>

          {/* Business Info */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Business Details</h3>
            <div className="space-y-2 text-sm text-primary-foreground/80">
              <p><strong className="text-primary-foreground">GST:</strong> XXGSTNUMBERXX</p>
              <p><strong className="text-primary-foreground">PAN:</strong> XXPANNUMBERX</p>
              <p className="pt-2">
                <strong className="text-primary-foreground">Business Hours:</strong><br />
                Mon - Sat: 10:00 AM - 8:00 PM<br />
                Sunday: Closed
              </p>
            </div>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 mt-8 pt-6 text-center text-sm text-primary-foreground/60">
          <p>© {new Date().getFullYear()} Karan Enterprises. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
