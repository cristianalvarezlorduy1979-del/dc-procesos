import React, { useState } from 'react';
import { AlertTriangle, Bell, ExternalLink, MessageCircle, X, ShieldAlert, CreditCard } from 'lucide-react';
import { 
  MONTHLY_FEE_FORMATTED, 
  CORPORATE_PORTAL_URL, 
  buildWhatsAppPaymentReportUrl, 
  formatContractDate 
} from '../utils/contractUtils';

export default function ContractBillingBanner({ statusInfo, company }) {
  const [isDismissed, setIsDismissed] = useState(false);

  if (!statusInfo || !statusInfo.isWarning || statusInfo.isBlocked || isDismissed) {
    return null;
  }

  const isGrace = statusInfo.isGracePeriod;
  const cutoffDateStr = formatContractDate(company?.contractEndDate);
  const whatsappUrl = buildWhatsAppPaymentReportUrl(company);

  return (
    <div className={`relative z-30 border-b px-3 sm:px-6 py-2.5 shadow-sm transition-all ${
      isGrace 
        ? 'bg-gradient-to-r from-orange-50 via-red-50 to-orange-50 border-orange-300 text-orange-950' 
        : 'bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 border-amber-300 text-amber-950'
    }`}>
      <div className="max-w-[1920px] mx-auto flex flex-col md:flex-row items-center justify-between gap-2.5">
        
        {/* Lado Izquierdo: Icono y Mensaje */}
        <div className="flex items-center gap-2.5 text-xs sm:text-sm">
          <div className={`p-1.5 rounded-lg shrink-0 ${
            isGrace ? 'bg-orange-500 text-white animate-pulse' : 'bg-amber-500 text-white'
          }`}>
            {isGrace ? <ShieldAlert className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`px-2 py-0.2 rounded-full font-black text-[10px] uppercase tracking-wide border ${
                isGrace ? 'bg-orange-100 border-orange-300 text-orange-900' : 'bg-amber-100 border-amber-300 text-amber-900'
              }`}>
                {isGrace ? '⚠️ Período de Gracia' : '🔔 Recordatorio de Pago'}
              </span>
              <span className="font-bold text-slate-800">
                {company?.name ? `${company.name} · ` : ''}Mensualidad: <strong className="text-emerald-800">{MONTHLY_FEE_FORMATTED}</strong>
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-700 mt-0.5">
              {statusInfo.warningMessage}
            </p>
          </div>
        </div>

        {/* Lado Derecho: Botones de Acción */}
        <div className="flex items-center gap-2 shrink-0">
          
          {/* Botón 1: Pagar en Portal Corporativo */}
          <a
            href={CORPORATE_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs shadow-xs transition"
            title="Ir al Portal Corporativo de DC Asesorías para pagar online (Wompi, PSE, Nequi, Tarjetas)"
          >
            <CreditCard className="w-3.5 h-3.5" />
            <span>Pagar en Portal Corporativo</span>
            <ExternalLink className="w-3 h-3 opacity-80" />
          </a>

          {/* Botón 2: Reportar por WhatsApp */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-xs shadow-2xs transition"
            title="Reportar comprobante o consultar a Soporte DC Asesorías por WhatsApp"
          >
            <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Reportar Pago</span>
          </a>

          {/* Botón Cerrar Alerta */}
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/50 transition"
            title="Ocultar aviso por ahora"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

      </div>
    </div>
  );
}
