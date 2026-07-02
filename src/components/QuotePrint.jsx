import { useRef, useState } from "react";
import { Printer, X, Download, Loader2 } from "lucide-react";
import QuotePaper from "./QuotePaper";

export default function QuotePrint({ quote, customer, onClose }) {
  const total = quote.items.reduce((s, i) => s + (Number(i.qty) || 0) * (Number(i.price) || 0), 0);
  const paperRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  const downloadPdf = async () => {
    if (!paperRef.current || downloading) return;
    setDownloading(true);
    try {
      const html2pdf = (await import("html2pdf.js")).default;
      const safeName = (customer?.name || "khach-hang").normalize("NFC").replace(/[\\/:*?"<>|]/g, "").trim();
      await html2pdf()
        .set({
          margin: 0,
          filename: `bao-gia-${safeName}-${quote.date}.pdf`,
          html2canvas: { scale: 2 },
          jsPDF: { unit: "pt", format: "a4", orientation: "portrait" },
        })
        .from(paperRef.current)
        .save();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
      <div className="no-print" style={{ position: "fixed", inset: 0, background: "rgba(27,42,65,0.35)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
        <div className="card-raised scrollbar-thin" style={{ width: "100%", maxWidth: 560, maxHeight: "88vh", overflowY: "auto", borderRadius: 14, padding: 0 }} onClick={(e) => e.stopPropagation()}>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, padding: "14px 20px 0" }}>
            <button onClick={downloadPdf} disabled={downloading} className="card-raised" style={{ border: "1.5px solid #DDD9C8", borderRadius: 8, padding: "7px 14px", cursor: downloading ? "default" : "pointer", fontSize: 13, display: "flex", gap: 6, alignItems: "center" }}>
              {downloading ? <Loader2 size={14} className="spin" /> : <Download size={14} />} {downloading ? "Đang tạo PDF..." : "Tải PDF"}
            </button>
            <button onClick={() => window.print()} className="btn-stamp" style={{ border: "none", borderRadius: 8, padding: "7px 14px", cursor: "pointer", fontSize: 13, display: "flex", gap: 6, alignItems: "center" }}>
              <Printer size={14} /> In báo giá
            </button>
            <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "#435066" }}><X size={20} /></button>
          </div>
          <div ref={paperRef}>
            <QuotePaper quote={quote} customer={customer} total={total} />
          </div>
        </div>
      </div>
      <div id="quote-print-area">
        <QuotePaper quote={quote} customer={customer} total={total} print />
      </div>
    </>
  );
}
