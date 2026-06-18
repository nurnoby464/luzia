import jsPDF from "jspdf";
import autoTable, { UserOptions } from "jspdf-autotable";
import { Purchase } from "@/lib/redux/types/purchase.type";

interface Company {
  company_name?: string;
  company_email?: string;
  phone?: string;
}

// extend jsPDF type to include lastAutoTable
interface jsPDFWithAutoTable extends jsPDF {
  lastAutoTable: { finalY: number };
}

export function generatePurchaseInvoicePDF(purchase: Purchase, company: Company | null) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" }) as jsPDFWithAutoTable;

  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const col2X = pageW - margin;

  const black: [number, number, number] = [15, 15, 15];
  const gray: [number, number, number] = [120, 120, 120];
  const lightGray: [number, number, number] = [245, 245, 245];
  const white: [number, number, number] = [255, 255, 255];

  const fmt = (val?: number) => (val ?? 0).toLocaleString();

  // ── Header bar ────────────────────────────────────────────────────
  doc.setFillColor(...black);
  doc.rect(0, 0, pageW, 18, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...white);
  doc.text("PURCHASE INVOICE", margin, 11.5);

  // ── Company name ──────────────────────────────────────────────────
  let y = 28;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(...black);
  doc.text((company?.company_name ?? "Your Store").toUpperCase(), margin, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  y += 5;
  if (company?.company_email) { doc.text(company.company_email, margin, y); y += 4; }
  if (company?.phone) { doc.text(company.phone, margin, y); }

  // ── Date block ────────────────────────────────────────────────────
  const date = new Date(purchase.purchase_date);
  const dateStr = date.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const timeStr = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  doc.text("DATE", col2X, 28, { align: "right" });
  doc.setFontSize(9);
  doc.setTextColor(...black);
  doc.text(dateStr, col2X, 33, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  doc.text(timeStr, col2X, 37, { align: "right" });

  // ── Divider ───────────────────────────────────────────────────────
  y = 48;
  doc.setDrawColor(220, 220, 220);
  doc.setLineDashPattern([2, 2], 0);
  doc.line(margin, y, pageW - margin, y);
  doc.setLineDashPattern([], 0);

  // ── Vendor + Status ───────────────────────────────────────────────
  y += 8;
  doc.setFillColor(...lightGray);
  doc.roundedRect(margin, y, pageW - margin * 2, 18, 2, 2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.text("VENDOR", margin + 4, y + 5);
  doc.setFontSize(9);
  doc.setTextColor(...black);
  doc.text(purchase?.vendor_id?.name ?? "—", margin + 4, y + 11);

  if (purchase?.vendor_id?.phone) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...gray);
    doc.text(purchase.vendor_id.phone, margin + 4, y + 15.5);
  }

  const badgeX = pageW - margin - 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...gray);
  doc.text("STATUS", badgeX, y + 5, { align: "right" });
  doc.setFontSize(9);
  doc.setTextColor(...black);
  doc.text((purchase.status ?? "unpaid").toUpperCase(), badgeX, y + 11, { align: "right" });

  // ── Items table ───────────────────────────────────────────────────
  y += 26;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...gray);
  doc.text("ITEMS", margin, y);
  y += 3;

  const rows = (purchase?.items ?? []).map((item) => [
    item.product_name +
      (item.color ? `\n${item.color}${item.size ? "  •  " + item.size : ""}` : item.size ? `\n${item.size}` : ""),
    String(item.quantity),
    fmt(item.unit_price),
    fmt(item.unit_price * item.quantity),
  ]);

  const tableOptions: UserOptions = {
    startY: y,
    head: [["Item", "Qty", "Unit Price", "Total"]],
    body: rows,
    margin: { left: margin, right: margin },
    styles: {
      font: "helvetica",
      fontSize: 8.5,
      textColor: black,
      cellPadding: { top: 3.5, bottom: 3.5, left: 4, right: 4 },
    },
    headStyles: {
      fillColor: black,
      textColor: white,
      fontStyle: "bold",
      fontSize: 7.5,
    },
    alternateRowStyles: { fillColor: lightGray },
    bodyStyles: { fillColor: white },
    columnStyles: {
      0: { cellWidth: "auto" },
      1: { halign: "center", cellWidth: 18 },
      2: { halign: "right", cellWidth: 30 },
      3: { halign: "right", cellWidth: 30, fontStyle: "bold" },
    },
    theme: "plain",
  };

  autoTable(doc, tableOptions);

  // ── Totals block ──────────────────────────────────────────────────
  const finalY = doc.lastAutoTable.finalY + 6; // ✅ no more `any`
  const blockW = 72;
  const blockX = pageW - margin - blockW;

  // Subtotal
  doc.setFillColor(...lightGray);
  doc.rect(blockX, finalY, blockW, 8, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  doc.text("SUBTOTAL", blockX + 4, finalY + 5.2);
  doc.setTextColor(...black);
  doc.text(fmt(purchase?.total_amount), blockX + blockW - 4, finalY + 5.2, { align: "right" });

  // Paid
  doc.setFillColor(...white);
  doc.rect(blockX, finalY + 8, blockW, 8, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...gray);
  doc.text("PAID", blockX + 4, finalY + 13.2);
  doc.setTextColor(...black);
  doc.text(fmt(purchase?.paid_amount), blockX + blockW - 4, finalY + 13.2, { align: "right" });

  // Due
  doc.setFillColor(...black);
  doc.rect(blockX, finalY + 16, blockW, 10, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(...white);
  doc.text("DUE", blockX + 4, finalY + 22.5);
  doc.text(fmt(purchase?.due_amount), blockX + blockW - 4, finalY + 22.5, { align: "right" });

  // ── Note ──────────────────────────────────────────────────────────
  if (purchase.note) {
    const noteY = finalY + 32;
    doc.setFillColor(...lightGray);
    doc.roundedRect(margin, noteY, pageW - margin * 2, 14, 2, 2, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...gray);
    doc.text("NOTE", margin + 4, noteY + 5);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...black);
    doc.text(purchase.note, margin + 4, noteY + 10);
  }

  // ── Save ──────────────────────────────────────────────────────────
  const fileName = `invoice-${purchase?.vendor_id?.name?.replace(/\s+/g, "-").toLowerCase()}-${Date.now()}.pdf`;
  doc.save(fileName);
}