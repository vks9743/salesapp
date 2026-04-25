import { jsPDF } from "jspdf";

export const buildWaybillPdf = (order) => {
  const document = new jsPDF();

  document.setFontSize(18);
  document.text("Waybill", 14, 20);
  document.setFontSize(11);
  document.text(`Order ID: ${order._id}`, 14, 35);
  document.text(`Customer: ${order.customer_name}`, 14, 45);
  document.text(`Phone: ${order.phone}`, 14, 55);
  document.text(`Address: ${order.address}`, 14, 65, { maxWidth: 180 });
  document.text(`Status: ${order.status}`, 14, 85);
  document.text(`Payment: ${order.payment_type}`, 14, 95);
  document.text(`Total: LKR ${Number(order.total_price).toFixed(2)}`, 14, 105);

  document.text("Items:", 14, 120);
  let startY = 130;
  order.items.forEach((item, index) => {
    document.text(
      `${index + 1}. ${item.name} x${item.quantity} - LKR ${Number(item.unit_price).toFixed(2)}`,
      18,
      startY
    );
    startY += 10;
  });

  document.text("Receiver Signature: ____________________", 14, 200);
  return document.output("arraybuffer");
};
