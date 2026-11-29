import React, { useState } from 'react';
import { 
  ShieldAlert, 
  CreditCard, 
  ExternalLink, 
  MessageCircle, 
  LogOut, 
  RotateCcw, 
  Building2, 
  Calendar, 
  Clock, 
  AlertOctagon,
  ArrowRight
} from 'lucide-react';
import DCLogo from './DCLogo';
import { 
  MONTHLY_FEE_FORMATTED, 
  CORPORATE_PORTAL_URL, 
  buildWhatsAppPaymentReportUrl, 
  formatContractDate 
} from '../utils/contractUtils';

export default function ContractBlockedModal({ 
  company, 
  statusInfo, 
  currentUser, 
  onLogout,
  onSuperMasterRenew,
  onGoToCompanies
}) {
  const [renewing, setRenewing] = useState(false);
  const isSuper = Boolean(currentUser?.isSuperMaster);
  const whatsappUrl = buildWhatsAppPaymentReportUrl(company);
  const cutoffFormatted = formatContractDate(company?.contractEndDate);

  const handleRenewClick = async () => {
    if (!onSuperMasterRenew) return;
    try {
      setRenewing(true);
      await onSuperMasterRenew(company);
    } catch (e) {
      alert('Error renovando el contrato: ' + (e.message || e));
    } finally {
      setRenewing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/90 backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 animate-fadeIn">
      
      {/* Fondo con viñeta y resplandor suave */}
      <div className="absolute inset-0 bg-radial from-slate-900/60 via-slate-950/90 to-black pointer-events-none" />

      <div className="relative w-full max-w-2xl bg-white text-slate-900 rounded-3xl shadow-2xl border border-red-200 overflow-hidden z-10">
        
        {/* Franja Superior de Estado de Suspensión */}
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-700 px-6 py-4 text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-white/20 rounded-xl">
              <AlertOctagon className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <span className="text-[10px] uppercase tracking-widest font-black text-red-100 block">
                Estado de Facturación · DC Procesos
              </span>
              <h2 className="text-base sm:text-lg font-black tracking-tight">
                Plataforma Suspendida por Pago Pendiente
              </h2>
            </div>
          </div>
          <span className="text-xs font-mono font-bold bg-white/20 px-3 py-1 rounded-full border border-white/30">
            +5 Días Corte
          </span>
        </div>

        {/* Contenido Principal del Bloqueo */}
        <div className="p-6 sm:p-8 space-y-6">
          
          {/* Logo y Encabezado de la Empresa */}
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left pb-5 border-b border-slate-200">
            <div className="shrink-0">
              <DCLogo className="w-20 h-20 drop-shadow-md" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 border border-red-200 text-red-700 text-[10px] font-bold uppercase tracking-wider mb-1">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                Acceso Bloqueado Temporalmente
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 truncate">
                {company?.name || 'Empresa Registrada'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                NIT: <strong className="text-slate-700">{company?.nit || 'N/D'}</strong> · Tel: {company?.phone || 'N/D'}
              </p>
            </div>
          </div>

          {/* Mensaje Explicativo */}
          <div className="bg-slate-50 rounded-2xl p-4 sm:p-5 border border-slate-200 space-y-3">
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Estimado cliente, tu plataforma ha sido <strong>suspendida temporalmente</strong> debido a que han transcurrido más de <strong>5 días posteriores a tu fecha de corte mensual</strong> ({cutoffFormatted}) sin registrarse la renovación.
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Para reactivar inmediatamente el acceso a las órdenes de producción, rendimientos, bajas, inventarios físicos y operarios de planta, te invitamos a realizar el pago de tu mensualidad en nuestro <strong>Portal Central Corporativo</strong>.
            </p>
          </div>

          {/* Tarjeta de Liquidación de la Mensualidad */}
          <div className="bg-gradient-to-br from-emerald-50 via-teal-50 to-emerald-50/50 p-4 sm:p-5 rounded-2xl border border-emerald-300 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">
                  Concepto de Facturación
                </span>
                <span className="text-sm sm:text-base font-black text-slate-900 block">
                  Mensualidad Oficial DC Procesos
                </span>
                <span className="text-xs text-slate-600">
                  Corte: <strong className="text-slate-800">{cutoffFormatted}</strong> ({statusInfo?.daysOverdue || 6} días de mora)
                </span>
              </div>
              <div className="text-left sm:text-right bg-white px-4 py-2 rounded-xl border border-emerald-300 shadow-xs">
                <span className="text-[10px] uppercase font-bold text-slate-400 block">
                  Valor a Pagar
                </span>
                <span className="text-2xl font-black text-emerald-700 tracking-tight">
                  {MONTHLY_FEE_FORMATTED}
                </span>
              </div>
            </div>
          </div>

          {/* Botones de Acción (Pagar en Portal vs WhatsApp) */}
          <div className="space-y-3 pt-2">
            
            {/* BOTÓN PRINCIPAL: IR A PAGAR EN PORTAL CORPORATIVO */}
            <a
              href={CORPORATE_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 active:scale-[0.99] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-lg shadow-emerald-700/25 transition cursor-pointer"
            >
              <CreditCard className="w-5 h-5" />
              <span>Pagar en Portal Corporativo (Wompi · PSE · Nequi · Tarjetas)</span>
              <ExternalLink className="w-4 h-4 opacity-80" />
            </a>

            {/* BOTÓN SECUNDARIO: REPORTAR PAGO POR WHATSAPP */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="py-2.5 px-4 rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 text-emerald-800 font-bold text-xs flex items-center justify-center gap-2 shadow-2xs transition"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Reportar Pago por WhatsApp</span>
              </a>

              {/* Botón Salir / Logout */}
              <button
                type="button"
                onClick={onLogout}
                className="py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center gap-2 shadow-2xs transition"
              >
                <LogOut className="w-4 h-4 text-slate-500" />
                <span>Cerrar Sesión</span>
              </button>
            </div>

          </div>

          {/* Panel Especial de Administración para el Super Master */}
          {isSuper && (
            <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl text-xs space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-blue-900 flex items-center gap-1.5">
                  👑 Panel de Administrador Master (Super Master)
                </span>
                <span className="text-[10px] text-blue-700 font-mono">Modo de Control</span>
              </div>
              <p className="text-blue-800 text-[11px]">
                Como administrador master tienes la facultad de renovar el contrato manualmente por 1 mes adicional o volver a la lista general de empresas.
              </p>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={renewing}
                  onClick={handleRenewClick}
                  className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs transition disabled:opacity-50"
                >
                  <RotateCcw className={`w-3.5 h-3.5 ${renewing ? 'animate-spin' : ''}`} />
                  <span>{renewing ? 'Renovando...' : 'Reactivar Empresa (+1 Mes)'}</span>
                </button>
                {onGoToCompanies && (
                  <button
                    type="button"
                    onClick={onGoToCompanies}
                    className="px-3 py-1.5 bg-white border border-blue-300 hover:bg-blue-100 text-blue-800 rounded-xl font-bold transition"
                  >
                    Volver a Empresas
                  </button>
                )}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
