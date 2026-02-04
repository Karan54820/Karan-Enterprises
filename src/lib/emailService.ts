// Email notification service for order alerts
// Uses Resend API to send emails to admin

const RESEND_API_KEY = import.meta.env.VITE_RESEND_API_KEY;
const ADMIN_EMAIL = import.meta.env.VITE_ADMIN_EMAIL || 'admin@karanenterprises.com';
const FROM_EMAIL = import.meta.env.VITE_FROM_EMAIL || 'orders@resend.dev';

interface OrderItem {
    name: string;
    quantity: number;
    price: number;
}

interface OrderEmailData {
    orderId: string;
    shopName: string;
    customerName: string;
    customerPhone: string | null;
    customerEmail: string | null;
    items: OrderItem[];
    total: number;
    notes: string | null;
    orderDate: string;
}

export async function sendOrderNotificationEmail(data: OrderEmailData): Promise<boolean> {
    if (!RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not configured - skipping email notification');
        return false;
    }

    const itemsList = data.items
        .map(item => `• ${item.name} x${item.quantity} - ₹${(item.price * item.quantity).toFixed(2)}`)
        .join('\n');

    const htmlContent = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #8b5cf6, #6366f1); color: white; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { background: #f8f9fa; padding: 20px; border-radius: 0 0 8px 8px; }
    .order-info { background: white; padding: 15px; border-radius: 8px; margin: 15px 0; }
    .total { font-size: 24px; font-weight: bold; color: #8b5cf6; }
    .item { padding: 8px 0; border-bottom: 1px solid #eee; }
    .item:last-child { border-bottom: none; }
    .footer { text-align: center; color: #666; font-size: 12px; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin:0">🛒 New Order Received!</h1>
      <p style="margin:5px 0 0">Order #${data.orderId.slice(0, 8).toUpperCase()}</p>
    </div>
    <div class="content">
      <div class="order-info">
        <h3 style="margin-top:0">Customer Details</h3>
        <p><strong>Shop:</strong> ${data.shopName}</p>
        <p><strong>Name:</strong> ${data.customerName}</p>
        ${data.customerPhone ? `<p><strong>Phone:</strong> ${data.customerPhone}</p>` : ''}
        ${data.customerEmail ? `<p><strong>Email:</strong> ${data.customerEmail}</p>` : ''}
      </div>
      
      <div class="order-info">
        <h3 style="margin-top:0">Order Items</h3>
        ${data.items.map(item => `
          <div class="item">
            <strong>${item.name}</strong><br>
            <span style="color:#666">Qty: ${item.quantity} × ₹${item.price.toFixed(2)} = ₹${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        `).join('')}
      </div>
      
      ${data.notes ? `
      <div class="order-info">
        <h3 style="margin-top:0">Order Notes</h3>
        <p style="color:#666">${data.notes}</p>
      </div>
      ` : ''}
      
      <div class="order-info" style="text-align:center">
        <p style="margin:0">Order Total</p>
        <p class="total" style="margin:5px 0">₹${data.total.toFixed(2)}</p>
      </div>
      
      <p style="text-align:center">
        <a href="${window.location.origin}/admin/orders" style="display:inline-block;background:#8b5cf6;color:white;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:bold">
          View in Dashboard →
        </a>
      </p>
    </div>
    <div class="footer">
      <p>This is an automated notification from Karan Enterprises</p>
      <p>${data.orderDate}</p>
    </div>
  </div>
</body>
</html>
  `;

    try {
        const response = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${RESEND_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from: `Karan Enterprises <${FROM_EMAIL}>`,
                to: [ADMIN_EMAIL],
                subject: `🛒 New Order from ${data.shopName} - ₹${data.total.toFixed(2)}`,
                html: htmlContent,
                text: `
New Order Received!

Order ID: ${data.orderId}
Shop: ${data.shopName}
Customer: ${data.customerName}
${data.customerPhone ? `Phone: ${data.customerPhone}` : ''}

Items:
${itemsList}

Total: ₹${data.total.toFixed(2)}

${data.notes ? `Notes: ${data.notes}` : ''}

View order in dashboard: ${window.location.origin}/admin/orders
        `.trim(),
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            console.error('Resend API error:', error);
            return false;
        }

        console.log('Order notification email sent successfully');
        return true;
    } catch (error) {
        console.error('Failed to send order notification email:', error);
        return false;
    }
}
