import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { formatDate } from '../utils/format';
import { getExtensionHours, HOURS_PER_BENEFIT, POINTS_PER_BENEFIT } from '../utils/gamification';

const esc = (t) =>
  String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// RF19: builds the extension-hours PDF report and opens the share sheet.
export async function generateExtensionReport({ profile, disposals }) {
  const totalKg = disposals.reduce((s, d) => s + (Number(d.quantityKg) || 0), 0);
  const hours = getExtensionHours(profile.points);
  const rows = disposals
    .map(
      (d) => `<tr><td>${formatDate(d.date)}</td><td>${esc(d.ecopointName)}</td>
        <td>${esc(d.material)}</td><td>${Number(d.quantityKg).toFixed(1)}</td><td>${d.xp}</td></tr>`
    )
    .join('');

  const html = `<html><head><meta charset="utf-8"/>
  <style>
    body{font-family:Helvetica,Arial,sans-serif;padding:24px;color:#0f172a}
    h1{color:#064e3b;margin-bottom:0} h2{margin-top:24px;color:#064e3b}
    table{width:100%;border-collapse:collapse;font-size:12px}
    th,td{border:1px solid #cbd5e1;padding:6px;text-align:left} th{background:#ecfdf5}
    .box{background:#ecfdf5;border:1px solid #a7f3d0;padding:12px;border-radius:6px}
  </style></head><body>
  <h1>EcoScore</h1><p>Relatório de horas de extensão universitária</p>
  <h2>Participante</h2>
  <p><b>Nome:</b> ${esc(profile.name)}<br/><b>E-mail:</b> ${esc(profile.email)}<br/>
  <b>Perfil:</b> ${esc(profile.profile)} &nbsp; <b>Bairro:</b> ${esc(profile.neighborhood)}</p>
  <div class="box"><b>Pontos validados:</b> ${profile.points}<br/>
  <b>Resíduos descartados:</b> ${totalKg.toFixed(1)} kg<br/>
  <b>Horas de extensão:</b> ${hours} h (${HOURS_PER_BENEFIT} h a cada ${POINTS_PER_BENEFIT} pontos)</div>
  <h2>Descartes validados</h2>
  <table><tr><th>Data</th><th>Ecoponto</th><th>Material</th><th>Kg</th><th>XP</th></tr>${rows}</table>
  <p style="margin-top:24px;font-size:11px;color:#64748b">Gerado em ${formatDate(new Date().toISOString())} pelo aplicativo EcoScore.</p>
  </body></html>`;

  const { uri } = await Print.printToFileAsync({ html });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Relatório de extensão', UTI: 'com.adobe.pdf' });
  }
  return uri;
}
