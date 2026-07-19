/**
 * OSINT AI Analyst Chat Module
 * Uses OpenAI API if configured, otherwise falls back to a rule-based engine.
 */

let openai = null;
try {
  if (process.env.OPENAI_API_KEY) {
    const OpenAI = require('openai');
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
} catch (_) { /* openai not installed or not configured */ }

/* ══════════════════════════════════════════════
   MAIN RESPOND FUNCTION
══════════════════════════════════════════════ */
async function respond(message, context) {
  if (openai) {
    return await respondWithOpenAI(message, context);
  }
  return respondRuleBased(message, context);
}

/* ══════════════════════════════════════════════
   OPENAI RESPONSE
══════════════════════════════════════════════ */
async function respondWithOpenAI(message, context) {
  const systemPrompt = `Eres un experto analista OSINT (Open Source Intelligence). 
Tienes acceso al siguiente contexto de investigación sobre el sujeto:

${context || 'Sin datos de investigación previos.'}

Responde en español, de forma clara, estructurada y profesional. 
Basa tus respuestas en los datos proporcionados y en conocimiento general de OSINT.
Cuando menciones datos específicos, señala la fuente de donde provienen.
Si no tienes información sobre algo, dilo claramente.
Usa formato markdown cuando sea útil (negrita para resaltar, listas para enumerar).`;

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: message }
    ],
    max_tokens: 800,
    temperature: 0.4
  });

  return completion.choices[0]?.message?.content || 'No se pudo generar una respuesta.';
}

/* ══════════════════════════════════════════════
   RULE-BASED FALLBACK ENGINE
   (works without any API key)
══════════════════════════════════════════════ */
function respondRuleBased(message, context) {
  let data = {};
  try { data = context ? JSON.parse(context) : {}; } catch (_) {}

  const msg = message.toLowerCase();
  const info = data.identityInfo || {};
  const profiles = data.socialProfiles || [];
  const locs = data.locations || [];
  const breaches = data.breaches || [];
  const docs = data.documents || [];
  const assocs = data.associations || [];
  const risk = data.riskIndicators || {};

  // ── Resumen general ──
  if (msg.includes('resumen') || msg.includes('resume') || msg.includes('toda la información') || msg.includes('informe')) {
    return buildSummary(data, info, profiles, locs, breaches, docs, assocs);
  }

  // ── Dirección / Ubicación ──
  if (msg.includes('direcc') || msg.includes('ubic') || msg.includes('vive') || msg.includes('ciudad') || msg.includes('lugar')) {
    if (!locs.length) return '📍 No se han detectado ubicaciones específicas para este sujeto con las fuentes consultadas.';
    return `📍 **Ubicaciones detectadas para ${info.fullName || 'el sujeto'}:**\n\n` +
      locs.map(l => `- **${l.name}** — Confianza: ${l.confidence}% (Fuente: ${l.source})`).join('\n') +
      `\n\nLa ubicación más probable es **${locs[0]?.name}** con un ${locs[0]?.confidence}% de confianza.`;
  }

  // ── Redes sociales ──
  if (msg.includes('redes') || msg.includes('social') || msg.includes('perfil') || msg.includes('cuenta') || msg.includes('twitter') || msg.includes('instagram')) {
    if (!profiles.length) return '🔍 No se encontraron perfiles de redes sociales verificados con los datos proporcionados. Prueba añadiendo usernames conocidos en el panel de entrada.';
    return `📱 **Perfiles de redes sociales encontrados (${profiles.length}):**\n\n` +
      profiles.map(p => `- **${p.platform.toUpperCase()}** — ${p.username || ''}${p.url ? ` — [Ver perfil](${p.url})` : ''}${p.followers != null ? ` — ${p.followers.toLocaleString()} seguidores` : ''}`).join('\n');
  }

  // ── Filtraciones / Brechas ──
  if (msg.includes('filtrac') || msg.includes('brecha') || msg.includes('breach') || msg.includes('pwned') || msg.includes('datos expuest') || msg.includes('hack')) {
    if (!breaches.length) return '🛡️ No se encontraron filtraciones de datos públicas para este sujeto. Esto puede indicar que sus datos no han sido expuestos, o que las filtraciones no están en las bases de datos consultadas.';
    return `⚠️ **Filtraciones encontradas (${breaches.length}):**\n\n` +
      breaches.map(b => `- **${b.name}** (${b.date || 'sin fecha'}): ${b.description?.slice(0, 150) || ''}${b.dataTypes?.length ? `\n  Datos expuestos: ${b.dataTypes.join(', ')}` : ''}`).join('\n\n');
  }

  // ── Relaciones / Contactos ──
  if (msg.includes('relacion') || msg.includes('contacto') || msg.includes('conoce') || msg.includes('asocia') || msg.includes('trabaja con')) {
    if (!assocs.length) return '👥 No se encontraron relaciones o contactos con los datos disponibles.';
    return `👥 **Relaciones y asociaciones encontradas:**\n\n` +
      assocs.map(a => `- **${a.name}** — ${a.role || 'Rol desconocido'} · Confianza: ${a.confidence}%${a.source ? ` (Fuente: ${a.source})` : ''}`).join('\n');
  }

  // ── Artículos / Documentos ──
  if (msg.includes('artículo') || msg.includes('noticia') || msg.includes('document') || msg.includes('publicac') || msg.includes('menciona') || msg.includes('aparece')) {
    if (!docs.length) return '📰 No se encontraron artículos ni documentos públicos que mencionen a este sujeto en las búsquedas realizadas.';
    return `📰 **Documentos y artículos encontrados (${docs.length}):**\n\n` +
      docs.slice(0, 8).map(d => `- **${d.title}**\n  Fuente: ${d.source}${d.date ? ' · ' + d.date : ''}${d.url ? `\n  [Ver →](${d.url})` : ''}`).join('\n\n');
  }

  // ── Correo / Email ──
  if (msg.includes('email') || msg.includes('correo') || msg.includes('mail')) {
    const emails = info.emails || [];
    if (!emails.length) return '📧 No se encontraron direcciones de email para este sujeto. Para mejores resultados, proporciona el dominio de su empresa en el campo "Empresa".';
    return `📧 **Emails encontrados:**\n\n${emails.map(e => `- ${e}`).join('\n')}`;
  }

  // ── Riesgo ──
  if (msg.includes('riesgo') || msg.includes('peligro') || msg.includes('exposici') || msg.includes('vulnerab')) {
    const riskEntries = Object.entries(risk);
    if (!riskEntries.length) return '🛡️ No hay datos de riesgo disponibles. Realiza una investigación primero.';
    const high = riskEntries.filter(([,v]) => v.level === 'red');
    const med  = riskEntries.filter(([,v]) => v.level === 'orange');
    return `🚨 **Informe de Riesgo para ${info.fullName || 'el sujeto'}:**\n\n` +
      `**Nivel alto:** ${high.length ? high.map(([k]) => k).join(', ') : 'Ninguno'}\n` +
      `**Nivel medio:** ${med.length ? med.map(([k]) => k).join(', ') : 'Ninguno'}\n\n` +
      riskEntries.map(([k,v]) => `- ${k}: **${v.label}**`).join('\n');
  }

  // ── Trabajo / Empresa ──
  if (msg.includes('trabaj') || msg.includes('empresa') || msg.includes('cargo') || msg.includes('puesto') || msg.includes('profesion')) {
    return `💼 **Información profesional:**\n\n` +
      `- **Nombre:** ${info.fullName || '—'}\n` +
      `- **Cargo:** ${info.jobTitle || '—'}\n` +
      `- **Empresa:** ${info.company || '—'}\n` +
      (info.wikiSummary ? `\n📖 **Wikipedia:** ${info.wikiSummary.slice(0, 300)}...` : '');
  }

  // ── Default ──
  return `🔍 He analizado tu pregunta sobre **"${message}"**.\n\n` +
    `Basándome en los datos recopilados para **${info.fullName || 'el sujeto'}**:\n\n` +
    (info.fullName ? `- Nombre: **${info.fullName}**\n` : '') +
    (locs[0] ? `- Ubicación más probable: **${locs[0].name}**\n` : '') +
    (profiles.length ? `- Perfiles encontrados: **${profiles.length}**\n` : '') +
    (breaches.length ? `- ⚠️ Filtraciones de datos: **${breaches.length}**\n` : '') +
    `\nPuedes preguntarme sobre: ubicaciones, redes sociales, filtraciones, relaciones, artículos, emails, riesgo, o pedir un resumen completo.`;
}

function buildSummary(data, info, profiles, locs, breaches, docs, assocs) {
  const lines = [];
  lines.push(`# Resumen OSINT — ${info.fullName || 'Sujeto desconocido'}`);
  lines.push(`**Confianza general:** ${info.confidenceScore || 0}%\n`);

  lines.push(`## Identidad`);
  if (info.fullName)  lines.push(`- **Nombre:** ${info.fullName}`);
  if (info.jobTitle && info.jobTitle !== '—') lines.push(`- **Cargo:** ${info.jobTitle}`);
  if (info.company && info.company !== '—')   lines.push(`- **Empresa:** ${info.company}`);
  if (info.location && info.location !== '—') lines.push(`- **Ubicación:** ${info.location}`);
  if (info.ageRange && info.ageRange !== '—') lines.push(`- **Edad estimada:** ${info.ageRange}`);
  if (info.emails?.length) lines.push(`- **Emails:** ${info.emails.join(', ')}`);

  if (profiles.length) {
    lines.push(`\n## Redes Sociales (${profiles.length} encontradas)`);
    profiles.forEach(p => lines.push(`- **${p.platform}:** ${p.username || ''}${p.url ? ` — ${p.url}` : ''}`));
  }

  if (locs.length) {
    lines.push(`\n## Ubicaciones`);
    locs.forEach(l => lines.push(`- ${l.name} (${l.confidence}%)`));
  }

  if (breaches.length) {
    lines.push(`\n## ⚠️ Filtraciones de Datos (${breaches.length})`);
    breaches.forEach(b => lines.push(`- **${b.name}** (${b.date || 'sin fecha'})`));
  }

  if (assocs.length) {
    lines.push(`\n## Relaciones Encontradas`);
    assocs.slice(0, 5).forEach(a => lines.push(`- ${a.name} — ${a.role || 'Contacto'}`));
  }

  if (docs.length) {
    lines.push(`\n## Fuentes Consultadas (${docs.length} resultados)`);
    docs.slice(0, 5).forEach(d => lines.push(`- ${d.title} (${d.source})`));
  }

  if (info.wikiSummary) {
    lines.push(`\n## Wikipedia`);
    lines.push(info.wikiSummary.slice(0, 400) + '...');
  }

  lines.push(`\n---\n*Puedes generar un PDF con toda esta información usando el botón "Generar PDF" o haciendo clic en el botón de abajo.*`);
  return lines.join('\n');
}

module.exports = { respond };
