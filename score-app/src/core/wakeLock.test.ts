import { describe, expect, it } from 'vitest'
import { keepScreenAwake, type WakeLockEnv } from './wakeLock'

const tick = () => new Promise((resolve) => setTimeout(resolve))

/** Imite le navigateur : masquer la page reprend le verrou. */
function fakeBrowser(refuse = false) {
  const locks: { released: boolean; release: () => Promise<void> }[] = []
  let listener: (() => void) | null = null
  let visibility = 'visible'

  const env: WakeLockEnv = {
    wakeLock: {
      async request() {
        if (refuse) throw new Error('NotAllowedError')
        let onRelease = () => {}
        const lock = {
          released: false,
          async release() {
            if (lock.released) return
            lock.released = true
            onRelease()
          },
          addEventListener: (_type: 'release', fn: () => void) => void (onRelease = fn),
        }
        locks.push(lock)
        return lock
      },
    },
    document: {
      get visibilityState() {
        return visibility
      },
      addEventListener: (_type, fn) => void (listener = fn),
      removeEventListener: () => void (listener = null),
    },
  }

  return {
    env,
    locks,
    listening: () => listener !== null,
    async show(visible: boolean) {
      visibility = visible ? 'visible' : 'hidden'
      if (!visible) await locks.at(-1)?.release()
      listener?.()
      await tick()
    },
  }
}

describe('keepScreenAwake', () => {
  it('reprend le verrou au retour sur la page, puis le rend à l’arrêt', async () => {
    const browser = fakeBrowser()
    const states: boolean[] = []
    const stop = keepScreenAwake(browser.env, (active) => states.push(active))
    await tick()

    await browser.show(false)
    await browser.show(true)
    expect(browser.locks).toHaveLength(2)

    stop()
    expect(browser.locks.every((lock) => lock.released)).toBe(true)
    expect(browser.listening()).toBe(false)
    expect(states).toEqual([true, false, true, false])
  })

  it('ne garde pas un verrou obtenu après l’arrêt', async () => {
    const browser = fakeBrowser()
    keepScreenAwake(browser.env)()
    await tick()

    expect(browser.locks.every((lock) => lock.released)).toBe(true)
  })

  it('ne plante pas quand le navigateur refuse ou ne sait pas faire', async () => {
    const refused = fakeBrowser(true)
    keepScreenAwake(refused.env)
    await tick()
    expect(refused.locks).toHaveLength(0)

    expect(() => keepScreenAwake({ document: refused.env.document })()).not.toThrow()
  })
})
