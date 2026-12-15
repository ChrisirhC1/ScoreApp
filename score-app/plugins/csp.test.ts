import { describe, expect, it } from 'vitest'
import { addCsp } from './csp'

const page = (script: string) =>
  `<head>\n    <meta charset="UTF-8" />\n    <script>${script}</script>\n    <script type="module" src="/a.js"></script>\n</head>`

const policyOf = (html: string) => html.match(/Content-Security-Policy" content="([^"]*)"/)![1]!

describe('addCsp', () => {
  it('autorise le script intégré par son empreinte, sans « unsafe-inline »', async () => {
    const policy = policyOf(await addCsp(page('alert(1)')))

    // SHA-256 de « alert(1) », valeur de référence.
    expect(policy).toContain(
      "script-src 'self' 'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI=';",
    )
    expect(policy).not.toContain('unsafe')
    expect(policy).toContain("default-src 'self'")
  })

  it('donne la même empreinte quelles que soient les fins de ligne', async () => {
    expect(policyOf(await addCsp(page('a()\r\nb()')))).toBe(
      policyOf(await addCsp(page('a()\nb()'))),
    )
  })

  it('place la politique avant tout script', async () => {
    const html = await addCsp(page('x()'))

    expect(html.indexOf('Content-Security-Policy')).toBeLessThan(html.indexOf('<script'))
  })

  it('arrête le build si elle ne sait pas où se placer', async () => {
    await expect(addCsp('<head></head>')).rejects.toThrow('charset')
  })
})
