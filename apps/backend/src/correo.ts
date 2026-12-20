import { Injectable, Logger, type OnModuleInit, ServiceUnavailableException } from '@nestjs/common';
import { createTransport } from 'nodemailer';

const APP_URL = process.env.APP_URL ?? 'http://localhost:5173';

/**
 * Envío de correo por SMTP, configurable con variables de entorno (ver .env.example):
 * SMTP_HOST, SMTP_PORT, SMTP_SECURE, SMTP_USER, SMTP_PASS y SMTP_FROM.
 * Sin configurar, apunta a Mailpit (localhost:1025), el servidor de prueba del desarrollo,
 * para que ningún correo salga a Internet mientras se programa.
 */
/** Servidores de prueba del desarrollo (Mailpit): el correo no sale a Internet, se ve en http://localhost:8025. */
const SERVIDORES_PRUEBA = ['localhost', '127.0.0.1', 'nexo-mail', 'mailpit'];

/** Traduce el código de error de nodemailer a la causa probable y qué revisar en el .env. */
export function motivoFalloCorreo(e: { code?: string; responseCode?: number; message?: string }, servidor: string): string {
  const codigo = e.code ?? '';
  if (codigo === 'EAUTH' || e.responseCode === 535)
    return 'el servidor de correo rechazó el usuario o la contraseña. Revisa SMTP_USER y SMTP_PASS (en Gmail, usa una contraseña de aplicación, no la de tu cuenta).';
  if (['ECONNECTION', 'ETIMEDOUT', 'ESOCKET', 'EDNS', 'ECONNREFUSED', 'ENOTFOUND'].includes(codigo))
    return `no se pudo conectar con ${servidor}. Revisa SMTP_HOST, SMTP_PORT y SMTP_SECURE (587 con SMTP_SECURE=false, 465 con SMTP_SECURE=true).`;
  if (codigo === 'EENVELOPE' || (e.responseCode ?? 0) >= 550)
    return 'el servidor rechazó el remitente o el destinatario. Revisa SMTP_FROM: debe ser una dirección que tu proveedor permita (normalmente la misma de SMTP_USER).';
  return `error del servidor de correo (${e.message ?? 'sin detalle'}).`;
}

const escapar = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Versión HTML del mismo texto: párrafos, enlaces que se pueden tocar y la clave temporal resaltada.
 * Se envía junto con el texto plano (multipart/alternative): cualquier cliente de correo, de cualquier dominio, lo muestra.
 */
export function htmlDeTexto(texto: string): string {
  const parrafos = escapar(texto)
    .split(/\n{2,}/)
    .map((p) =>
      p
        .replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" style="color:#1d5c3f;font-weight:bold">$1</a>')
        .replace(/^(Contraseña temporal: )(\S+)$/m, '$1<strong style="font-family:monospace;font-size:18px">$2</strong>')
        .replace(/\n/g, '<br>'),
    )
    .map((p) => `<p style="margin:0 0 16px">${p}</p>`)
    .join('');
  return `<!doctype html><html lang="es"><body style="margin:0;background:#f6f1e7;padding:24px;font-family:Arial,Helvetica,sans-serif;color:#2b2b2b;font-size:16px;line-height:1.5"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:16px;padding:24px"><p style="margin:0 0 16px;font-size:20px;font-weight:bold;color:#1d5c3f">Hampi Yura</p>${parrafos}</div></body></html>`;
}

@Injectable()
export class CorreoService implements OnModuleInit {
  private readonly log = new Logger('Correo');
  private readonly host = process.env.SMTP_HOST?.trim() || 'localhost';
  private readonly port = Number(process.env.SMTP_PORT?.trim() || 1025);
  private readonly user = process.env.SMTP_USER?.trim();
  /** SMTP_PASS; también se acepta SMTP_PASSWORD, un nombre que se escribe a menudo por error. */
  private readonly pass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD || '';
  /** Remitente: SMTP_FROM; si falta y hay usuario, el mismo usuario (muchos proveedores solo permiten ese). */
  private readonly from =
    process.env.SMTP_FROM?.trim() ||
    (this.user?.includes('@') ? `Hampi Yura MSP <${this.user}>` : 'Hampi Yura MSP <no-responder@nexo.test>');
  private readonly smtp = createTransport({
    host: this.host,
    port: this.port,
    // TLS directo en el puerto 465; en 587 nodemailer pasa a TLS con STARTTLS si el servidor lo ofrece.
    secure: process.env.SMTP_SECURE?.trim() ? process.env.SMTP_SECURE.trim() === 'true' : this.port === 465,
    auth: this.user ? { user: this.user, pass: this.pass } : undefined,
    connectionTimeout: 10_000,
  });

  get servidor() {
    return `${this.host}:${this.port}`;
  }
  /** true si el correo va a Mailpit (desarrollo): no llega a ninguna bandeja real. */
  get esPrueba() {
    return SERVIDORES_PRUEBA.includes(this.host.toLowerCase());
  }

  onModuleInit() {
    if (!process.env.SMTP_PASS && process.env.SMTP_PASSWORD)
      this.log.warn('Correo: se usa SMTP_PASSWORD como contraseña. El nombre correcto en el .env es SMTP_PASS.');
    if (this.user && !this.pass) this.log.warn('Correo: hay SMTP_USER pero falta SMTP_PASS; el servidor rechazará el envío.');
    if (this.esPrueba)
      this.log.warn(
        `Correo: servidor de prueba ${this.servidor} (Mailpit). Los correos NO salen a Internet; se ven en http://localhost:8025. Para enviarlos de verdad define SMTP_HOST, SMTP_PORT, SMTP_USER y SMTP_PASS en el .env.`,
      );
    else this.log.log(`Correo: ${this.servidor}, ${this.user ? `usuario ${this.user}` : 'sin usuario'}, remitente ${this.from}.`);
  }

  /** Envía y, si falla, devuelve la causa probable (sin datos secretos). */
  private async intentar(para: string, asunto: string, texto: string): Promise<string | null> {
    try {
      await this.smtp.sendMail({ from: this.from, to: para, subject: asunto, text: texto, html: htmlDeTexto(texto) });
      this.log.log(`Correo enviado a ${para} por ${this.servidor}${this.esPrueba ? ' (Mailpit, no sale a Internet)' : ''}.`);
      return null;
    } catch (e) {
      const motivo = motivoFalloCorreo(e as { code?: string }, this.servidor);
      this.log.error(`No se pudo enviar el correo a ${para}: ${motivo} Detalle: ${(e as Error).message}`);
      return motivo;
    }
  }

  async enviar(para: string, asunto: string, texto: string) {
    if (await this.intentar(para, asunto, texto))
      throw new ServiceUnavailableException(
        'No se pudo enviar el correo, así que no se guardó ningún cambio. Pide al administrador que revise el servidor de correo e inténtalo de nuevo.',
      );
  }

  /** Correo de prueba del administrador: dice a qué servidor fue o por qué falló. */
  async prueba(para: string) {
    const motivo = await this.intentar(
      para,
      'Hampi Yura: correo de prueba',
      `Este es un correo de prueba de Hampi Yura.\n\nSi lo recibiste, el servidor de correo está bien configurado y las contraseñas temporales llegarán a los responsables.\n\nMinisterio de Salud Pública · Hampi Yura, huertos medicinales comunitarios`,
    );
    if (motivo) throw new ServiceUnavailableException(`No se pudo enviar el correo de prueba: ${motivo}`);
    return {
      prueba: this.esPrueba,
      mensaje: this.esPrueba
        ? `El correo fue al servidor de prueba Mailpit (${this.servidor}), así que no llegará a ${para}: se ve en http://localhost:8025. Para enviar de verdad, configura SMTP_HOST, SMTP_PORT, SMTP_USER y SMTP_PASS en el .env y reinicia.`
        : `Correo de prueba enviado a ${para} por ${this.host}. Si no aparece en unos minutos, revisa la carpeta de spam.`,
    };
  }

  /**
   * Correo con el acceso a Hampi Yura. Con `clave` es una cuenta nueva o restablecida: lleva la clave
   * temporal, que se cambia en el primer ingreso junto con la aceptación de los términos (HU-057).
   */
  credenciales(
    para: string,
    nombre: string,
    clave: string | null,
    motivo: string,
    asunto = 'Hampi Yura: tu acceso como responsable de huerto',
  ) {
    const acceso = clave
      ? `Usuario: ${para}\nContraseña temporal: ${clave}\n\nAl ingresar por primera vez el sistema te pedirá cambiar la contraseña y aceptar los términos y condiciones.`
      : `Ingresa con tu cuenta de siempre (${para}).`;
    return this.enviar(
      para,
      asunto,
      `Hola, ${nombre}:\n\n${motivo}\n\n${acceso}\n\nIngresa en ${APP_URL}/login\n\nMinisterio de Salud Pública · Hampi Yura, huertos medicinales comunitarios`,
    );
  }
}
