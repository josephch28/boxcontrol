import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import type { Carnet, PagosResponse } from '@/api/types';
import { formatCurrency, formatLongDate, paymentMethodLabel, sedeLabel } from '@/utils/format';

const escapeHtml = (value: string): string =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const localDate = (iso: string) => {
  const d = new Date(iso);
  return formatLongDate(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`);
};

const buildHtml = (socio: Carnet['socio'], pagos: PagosResponse): string => {
  const rows = pagos.data
    .map(
      (pago) => `<tr>
        <td>${localDate(pago.fechaPago)}</td>
        <td>${escapeHtml(pago.plan)}</td>
        <td>${paymentMethodLabel(pago.metodoPago)}</td>
        <td>${escapeHtml(sedeLabel(pago.sucursal))}</td>
        <td class="r">${formatCurrency(pago.monto)}</td>
      </tr>`,
    )
    .join('');

  return `<html><head><meta charset="utf-8" /><style>
    body { font-family: Helvetica, Arial, sans-serif; color: #1A1206; padding: 32px; }
    h1 { margin: 0; letter-spacing: 2px; } h1 span { color: #A6822D; }
    .muted { color: #666; font-size: 12px; margin: 4px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; font-size: 13px; }
    th { text-align: left; border-bottom: 2px solid #A6822D; padding: 8px 4px; font-size: 11px; letter-spacing: 1px; }
    td { border-bottom: 1px solid #ddd; padding: 8px 4px; } .r { text-align: right; }
    .total { margin-top: 20px; text-align: right; font-size: 16px; font-weight: bold; }
  </style></head><body>
    <h1>GUANTE <span>DORADO</span></h1>
    <p class="muted">ESTADO DE CUENTA ${pagos.resumen.anio}</p>
    <p class="muted">${escapeHtml(`${socio.nombre} ${socio.apellido}`)} · ${escapeHtml(socio.numeroSocio)} · C.I. ${escapeHtml(socio.cedula)}</p>
    <table>
      <thead><tr><th>FECHA</th><th>CONCEPTO</th><th>MÉTODO</th><th>SEDE</th><th class="r">MONTO</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <p class="total">TOTAL ${pagos.resumen.anio}: ${formatCurrency(pagos.resumen.totalInvertido)}</p>
  </body></html>`;
};

// Genera el estado de cuenta en PDF y abre el menú nativo para guardarlo o compartirlo.
export async function shareAccountStatement(socio: Carnet['socio'], pagos: PagosResponse): Promise<void> {
  const { uri } = await Print.printToFileAsync({ html: buildHtml(socio, pagos) });

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Tu dispositivo no permite compartir archivos.');
  }
  await Sharing.shareAsync(uri, {
    mimeType: 'application/pdf',
    dialogTitle: `Estado de cuenta ${pagos.resumen.anio}`,
    UTI: 'com.adobe.pdf',
  });
}
