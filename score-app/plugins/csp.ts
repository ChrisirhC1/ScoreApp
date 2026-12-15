import type { Plugin } from 'vite'

/**
 * Content Security Policy : la liste de ce que la page a le droit de charger.
 * Tout vient du site lui-même ; une ressource externe doit être ajoutée ici.
 * GitHub Pages ne permet pas les en-têtes HTTP, d'où la balise <meta>
 * (qui ne sait pas exprimer `frame-ancestors`).
 */
const directives = (scriptHashes: string[]) =>
  [
    "default-src 'self'",
    ["script-src 'self'", ...scriptHashes].join(' '),
    "style-src 'self'",
    "img-src 'self' data:",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')

async function hash(script: string): Promise<string> {
  // Le navigateur calcule l'empreinte après avoir normalisé les fins de ligne.
  const bytes = new TextEncoder().encode(script.replace(/\r\n?/g, '\n'))
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`
}

/** Ajoute la politique à la page, en autorisant ses seuls scripts intégrés. */
export async function addCsp(html: string): Promise<string> {
  const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((match) => match[1]!)
  const policy = directives(await Promise.all(inline.map(hash)))
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy}" />`

  const charset = /<meta charset="[^"]*"\s*\/?>/i
  if (!charset.test(html)) throw new Error('CSP : balise <meta charset> introuvable')
  return html.replace(charset, (tag) => `${tag}\n    ${meta}`)
}

/** Au build seulement : le serveur de développement injecte ses propres scripts. */
export function contentSecurityPolicy(): Plugin {
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: { order: 'post', handler: addCsp },
  }
}
