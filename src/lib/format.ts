export function formatPKR(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

export const FREE_DELIVERY_THRESHOLD = 5000;
export const WHATSAPP_NUMBER = "923001234567";
export const WHATSAPP_DISPLAY = "+92 300 1234567";

export function buildWhatsAppLink(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
