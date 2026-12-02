import { OrderRecord } from '../types';

export const STUDIO_WHATSAPP_NUMBER = '919150108686';

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function generateOrderCode(): string {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `#RW-${randomDigits}`;
}

export function formatWhatsAppOrderMessage(order: OrderRecord): string {
  const lines: string[] = [
    `💐 *NEW ROSSIE WRAPS ORDER* 💐`,
    `*Order ID:* ${order.order_code}`,
    `─────────────────────────`,
    `👤 *Customer:* ${order.customer_name}`,
    `📞 *Phone:* ${order.customer_phone}`,
    `🎉 *Occasion:* ${order.occasion}`,
    `📅 *Delivery Date:* ${order.delivery_date}`,
    `🚚 *Method:* ${order.delivery_type} (${formatINR(order.delivery_fee)})`,
    `📍 *Address:* ${order.address}`,
    `─────────────────────────`,
    `🎁 *ORDER ITEMS:*`,
  ];

  order.items_json.forEach((item, index) => {
    const lineTotal = item.unitPrice * item.quantity;
    lines.push(`\n${index + 1}. *${item.title}* × ${item.quantity} — ${formatINR(lineTotal)}`);

    if (item.type === 'custom' && item.customDetails) {
      const details = item.customDetails;
      lines.push(`   • Base: ${details.baseName} (${formatINR(details.basePrice)})`);
      lines.push(`   • Wrap Style: ${details.wrapStyleName}`);
      if (details.addons.length > 0) {
        const addonSummary = details.addons
          .map((a) => `${a.name} ×${a.quantity}`)
          .join(', ');
        lines.push(`   • Goodies: ${addonSummary}`);
      }
      if (details.giftCardNote.trim()) {
        lines.push(`   • 💌 Gift Note: "${details.giftCardNote.trim()}"`);
      }
      if (details.specialWishes.trim()) {
        lines.push(`   • ✨ Special Wishes: "${details.specialWishes.trim()}"`);
      }
      if (details.referenceImageUrl) {
        lines.push(`   • 📸 Reference Photo Attached (see Studio Order Log)`);
      }
    }
  });

  const subtotal = order.total_amount - order.delivery_fee;
  lines.push(`\n─────────────────────────`);
  lines.push(`Subtotal: ${formatINR(subtotal)}`);
  lines.push(`Delivery (${order.delivery_type}): ${formatINR(order.delivery_fee)}`);
  lines.push(`💰 *TOTAL AMOUNT (PREPAID): ${formatINR(order.total_amount)}*`);
  lines.push(`\n_Policy acknowledged: Prepaid orders only · No cancellation · No refund._`);
  lines.push(`Please share UPI / payment details to confirm. Thank you! 💕`);

  return lines.join('\n');
}

export function buildStudioWhatsAppUrl(order: OrderRecord): string {
  const message = formatWhatsAppOrderMessage(order);
  return `https://wa.me/${STUDIO_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function buildCustomerReplyWhatsAppUrl(order: OrderRecord): string {
  const cleanedDigits = order.customer_phone.replace(/\D/g, '');
  const phoneWithCountry =
    cleanedDigits.length === 10 ? `91${cleanedDigits}` : cleanedDigits;

  const message = [
    `Hi ${order.customer_name}! 💐`,
    `Thank you for ordering with *Rossie Wraps Bouquet Studio* (Madurai).`,
    `Your order *${order.order_code}* (Total: ${formatINR(order.total_amount)}) is currently marked as *${order.status}*.`,
    `Delivery scheduled for ${order.delivery_date}. Let us know if you need any updates! 💕`,
  ].join('\n');

  return `https://wa.me/${phoneWithCountry}?text=${encodeURIComponent(message)}`;
}
