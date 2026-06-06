exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: JSON.stringify({ error: 'Cuerpo inválido' }) };
  }

  const { nombre, empresa, email, telefono, servicio, mensaje } = body;

  if (!nombre || !empresa || !email) {
    return { statusCode: 400, body: JSON.stringify({ error: 'Faltan campos requeridos' }) };
  }

  const serviciosMap = {
    integral: 'Experiencia Integral End-to-End',
    eventos: 'Eventos Corporativos',
    btl: 'Marketing BTL / Activaciones',
    stands: 'Diseño y Producción de Stands',
  };

  const servicioLabel = serviciosMap[servicio] || servicio || 'No especificado';

  const html = `
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;color:#111">
      <div style="background:#ff6720;padding:24px 32px;border-radius:8px 8px 0 0">
        <h1 style="color:#fff;margin:0;font-size:22px">Nuevo mensaje de contacto</h1>
        <p style="color:rgba(255,255,255,.8);margin:4px 0 0">Ready Marketing — Sitio Web</p>
      </div>
      <div style="background:#f9f9f9;padding:32px;border-radius:0 0 8px 8px;border:1px solid #e5e5e5">
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:10px 0;border-bottom:1px solid #e5e5e5;width:140px;color:#666;font-size:14px">Nombre</td><td style="padding:10px 0;border-bottom:1px solid #e5e5e5;font-weight:600">${nombre}</td></tr>
          <tr><td style="padding:10px 0;border-bottom:1px solid #e5e5e5;color:#666;font-size:14px">Empresa</td><td style="padding:10px 0;border-bottom:1px solid #e5e5e5;font-weight:600">${empresa}</td></tr>
          <tr><td style="padding:10px 0;border-bottom:1px solid #e5e5e5;color:#666;font-size:14px">Correo</td><td style="padding:10px 0;border-bottom:1px solid #e5e5e5"><a href="mailto:${email}" style="color:#ff6720">${email}</a></td></tr>
          <tr><td style="padding:10px 0;border-bottom:1px solid #e5e5e5;color:#666;font-size:14px">Teléfono</td><td style="padding:10px 0;border-bottom:1px solid #e5e5e5">${telefono || '—'}</td></tr>
          <tr><td style="padding:10px 0;border-bottom:1px solid #e5e5e5;color:#666;font-size:14px">Servicio</td><td style="padding:10px 0;border-bottom:1px solid #e5e5e5">${servicioLabel}</td></tr>
          <tr><td style="padding:10px 0;color:#666;font-size:14px;vertical-align:top">Mensaje</td><td style="padding:10px 0;white-space:pre-wrap">${mensaje || '—'}</td></tr>
        </table>
      </div>
      <p style="color:#aaa;font-size:12px;text-align:center;margin-top:16px">Enviado desde readymkt.mx</p>
    </div>
  `;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Ready Marketing <noreply@web.readymkt.mx>',
        to: ['crivera@readymkt.mx'],
        reply_to: email,
        subject: `Nuevo contacto: ${nombre} — ${empresa}`,
        html,
      }),
    });

    if (!res.ok) {
      const err = await res.json();
      console.error('Resend error:', err);
      return { statusCode: 502, body: JSON.stringify({ error: 'Error al enviar el correo' }) };
    }

    return { statusCode: 200, body: JSON.stringify({ ok: true }) };
  } catch (err) {
    console.error('Error interno:', err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Error interno del servidor' }) };
  }
};
