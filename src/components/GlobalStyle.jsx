export default function GlobalStyle() {
  return (
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700;9..144,900&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

      .crm-root, .crm-root * { box-sizing: border-box; }
      .crm-root {
        font-family: 'Inter', system-ui, sans-serif;
        color: #1B2A41;
        background: #F0EFE6;
        background-image:
          linear-gradient(#E4E1D2 1px, transparent 1px);
        background-size: 100% 32px;
        min-height: 100vh;
      }
      .crm-display { font-family: 'Fraunces', serif; }
      .crm-mono { font-family: 'IBM Plex Mono', monospace; }

      .stamp {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 3px 11px;
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 0.05em;
        text-transform: uppercase;
        border-width: 1.5px;
        border-style: solid;
        border-radius: 255px 15px 225px 15px / 15px 225px 15px 255px;
        transform: rotate(-1.2deg);
        white-space: nowrap;
      }

      .card-raised {
        background: #FDFCF7;
        border: 1px solid #DDD9C8;
        box-shadow: 0 1px 2px rgba(27,42,65,0.04);
      }

      .btn-primary {
        background: #1B2A41;
        color: #F6F4EA;
        font-weight: 600;
        transition: background 0.15s ease;
      }
      .btn-primary:hover { background: #0F1A2B; }

      .btn-stamp {
        background: #A63A2E;
        color: #FBEFEC;
        font-weight: 600;
        transition: background 0.15s ease;
      }
      .btn-stamp:hover { background: #8A2F25; }

      .nav-item {
        transition: background 0.12s ease, color 0.12s ease;
      }
      .nav-item.active {
        background: #1B2A41;
        color: #F6F4EA;
      }
      .nav-item:not(.active):hover {
        background: #E4E1D2;
      }

      input, select, textarea {
        font-family: inherit;
        background: #FDFCF7;
        border: 1.5px solid #DDD9C8;
        border-radius: 8px;
        padding: 8px 11px;
        font-size: 14px;
        color: #1B2A41;
        outline: none;
      }
      input:focus, select:focus, textarea:focus {
        border-color: #1B2A41;
      }
      ::placeholder { color: #9A9584; }

      .scrollbar-thin::-webkit-scrollbar { width: 6px; height: 6px; }
      .scrollbar-thin::-webkit-scrollbar-thumb { background: #D8D5C9; border-radius: 4px; }

      .spin { animation: crm-spin 0.9s linear infinite; }
      @keyframes crm-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

      .urgent-card {
        border-color: #A63A2E !important;
        background: #FBEFEC !important;
      }

      @media print {
        .no-print { display: none !important; }
        .crm-root { background: white; background-image: none; }
        #quote-print-area {
          display: block !important;
          position: absolute; top: 0; left: 0; width: 100%;
        }
      }
      #quote-print-area { display: none; }
    `}</style>
  );
}
