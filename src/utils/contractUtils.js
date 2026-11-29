// Utilidades oficiales para cálculo de fechas, contratos y estados de facturación de DC Procesos
// Tarifa oficial: $250.000 COP / mes | Modelo exclusivo: Cobro Mensual

export const MONTHLY_FEE = 250000;
export const MONTHLY_FEE_FORMATTED = '$250.000 COP';
export const CORPORATE_PORTAL_URL = 'https://dcasesoriaslatam.com';
export const CORPORATE_SUPPORT_PHONE = '573004610006';

/**
 * Calcula la fecha de corte (exactamente 1 mes calendario desde la fecha de inicio).
 * Los contratos en DC Procesos son exclusivamente para pagos mensuales.
 */
export const calculateContractEndDate = (startDateStr) => {
  if (!startDateStr) return '';
  const d = new Date(startDateStr + 'T00:00:00');
  if (isNaN(d.getTime())) return '';
  
  // Sumar exactamente 1 mes calendario (ciclo mensual)
  d.setMonth(d.getMonth() + 1);
  return d.toISOString().split('T')[0];
};

/**
 * Evalúa el estado del contrato y facturación de la empresa:
 * 1. Faltando 5 días para la fecha de corte (días 5 a 0): Aviso preventivo de cobro.
 * 2. Días 1 a 5 después de la fecha de corte: Período de gracia con aviso urgente.
 * 3. Más de 5 días después de la fecha de corte (día 6 en adelante): BLOQUEO TOTAL DE LA PLATAFORMA.
 */
export const getContractStatusInfo = (endDateStr) => {
  if (!endDateStr) {
    return {
      status: 'Indefinido',
      daysLeft: null,
      daysOverdue: 0,
      daysUntilBlock: 0,
      label: 'Sin fecha de corte',
      badgeColor: 'bg-slate-100 text-slate-600 border-slate-200',
      isExpired: false,
      isNearExpiring: false,
      isWarning: false,
      isGracePeriod: false,
      isBlocked: false,
      warningMessage: '',
      blockMessage: ''
    };
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = new Date(endDateStr + 'T00:00:00');
  
  if (isNaN(end.getTime())) {
    return {
      status: 'Indefinido',
      daysLeft: null,
      daysOverdue: 0,
      daysUntilBlock: 0,
      label: 'Fecha no válida',
      badgeColor: 'bg-slate-100 text-slate-600 border-slate-200',
      isExpired: false,
      isNearExpiring: false,
      isWarning: false,
      isGracePeriod: false,
      isBlocked: false,
      warningMessage: '',
      blockMessage: ''
    };
  }

  const diffTime = end.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  // CASO 1: Bloqueo de la plataforma (al pasar más de 5 días de la fecha de corte)
  if (diffDays < -5) {
    const daysOverdue = Math.abs(diffDays);
    return {
      status: 'Suspendido',
      daysLeft: diffDays,
      daysOverdue,
      daysUntilBlock: 0,
      label: `Suspendido (+${daysOverdue} d mora)`,
      badgeColor: 'bg-red-100 text-red-800 border-red-300 ring-1 ring-red-500/30',
      isExpired: true,
      isNearExpiring: false,
      isWarning: true,
      isGracePeriod: false,
      isBlocked: true, // ¡BLOQUEO INELUDIBLE!
      blockMessage: `El servicio se encuentra suspendido temporalmente por pago de mensualidad (${MONTHLY_FEE_FORMATTED}). Tu fecha de corte fue el ${formatContractDate(endDateStr)} (hace ${daysOverdue} días).`
    };
  }

  // CASO 2: Período de gracia (entre 1 y 5 días después de la fecha de corte)
  if (diffDays < 0 && diffDays >= -5) {
    const daysOverdue = Math.abs(diffDays);
    const daysUntilBlock = 5 - daysOverdue;
    return {
      status: 'Vencido en Gracia',
      daysLeft: diffDays,
      daysOverdue,
      daysUntilBlock,
      label: `En Gracia (${daysUntilBlock} d restantes)`,
      badgeColor: 'bg-orange-100 text-orange-900 border-orange-300 ring-1 ring-orange-500/25',
      isExpired: true,
      isNearExpiring: true,
      isWarning: true,
      isGracePeriod: true,
      isBlocked: false,
      warningMessage: daysUntilBlock === 0
        ? `¡Último día de gracia! Tu corte fue el ${formatContractDate(endDateStr)}. La plataforma se bloqueará a partir de mañana si no se registra el pago de tu mensualidad (${MONTHLY_FEE_FORMATTED}).`
        : `Mensualidad vencida hace ${daysOverdue} día${daysOverdue > 1 ? 's' : ''} (Corte: ${formatContractDate(endDateStr)}). Tienes ${daysUntilBlock} día${daysUntilBlock > 1 ? 's' : ''} de gracia antes del bloqueo total de la plataforma.`
    };
  }

  // CASO 3: Faltando 5 días para la fecha de corte (Aviso preventivo)
  if (diffDays >= 0 && diffDays <= 5) {
    return {
      status: 'Por Vencer',
      daysLeft: diffDays,
      daysOverdue: 0,
      daysUntilBlock: 5,
      label: diffDays === 0 ? 'Corte HOY' : `Corte en ${diffDays} d`,
      badgeColor: 'bg-amber-50 text-amber-900 border-amber-300 ring-1 ring-amber-500/25',
      isExpired: false,
      isNearExpiring: true,
      isWarning: true,
      isGracePeriod: false,
      isBlocked: false,
      warningMessage: diffDays === 0
        ? `¡Hoy es tu fecha de corte mensual (${formatContractDate(endDateStr)})! Recuerda realizar el pago de tu mensualidad de ${MONTHLY_FEE_FORMATTED} para evitar interrupciones en el servicio.`
        : `Faltan ${diffDays} día${diffDays > 1 ? 's' : ''} para tu fecha de corte mensual (${formatContractDate(endDateStr)}). Recuerda gestionar el pago de tu mensualidad de ${MONTHLY_FEE_FORMATTED}.`
    };
  }

  // CASO 4: Contrato Vigente (> 5 días antes de la fecha de corte)
  return {
    status: 'Vigente',
    daysLeft: diffDays,
    daysOverdue: 0,
    daysUntilBlock: 5,
    label: `Vigente (${diffDays} d)`,
    badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    isExpired: false,
    isNearExpiring: false,
    isWarning: false,
    isGracePeriod: false,
    isBlocked: false,
    warningMessage: ''
  };
};

/**
 * Formatea una fecha ISO a formato local legible DD/MM/AAAA
 */
export const formatContractDate = (dateStr) => {
  if (!dateStr) return 'N/D';
  try {
    const [year, month, day] = dateStr.split('T')[0].split('-');
    if (!year || !month || !day) return dateStr;
    return `${day}/${month}/${year}`;
  } catch (e) {
    return dateStr;
  }
};

/**
 * Genera el enlace de WhatsApp para reporte de pago de una empresa
 */
export const buildWhatsAppPaymentReportUrl = (company) => {
  const compName = company?.name || 'Cliente DC Procesos';
  const compNit = company?.nit || 'Sin NIT';
  const msg = `Hola DC Asesorías, deseo reportar el pago de la mensualidad (${MONTHLY_FEE_FORMATTED}) de la empresa *${compName}* (NIT: ${compNit}) para el servicio de DC Procesos. Adjunto el comprobante para su registro y actualización.`;
  return `https://wa.me/${CORPORATE_SUPPORT_PHONE}?text=${encodeURIComponent(msg)}`;
};
