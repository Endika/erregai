import { vi } from 'vitest'
import { ensureNotifyPermission, notify } from '../src/adapters/notifications'

const shown = vi.fn()

function installNotification(permission: string, requested = 'granted') {
  const requestPermission = vi.fn(async () => requested)
  class FakeNotification {
    static permission = permission
    static requestPermission = requestPermission
    constructor(title: string, options: object) {
      shown(title, options)
    }
  }
  vi.stubGlobal('window', { Notification: FakeNotification })
  vi.stubGlobal('Notification', FakeNotification)
  return requestPermission
}

beforeEach(() => {
  shown.mockClear()
  vi.stubGlobal('window', {})
})
afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ensureNotifyPermission', () => {
  it('is false where notifications do not exist', async () => {
    expect(await ensureNotifyPermission()).toBe(false)
  })
  it('is true without asking when already granted', async () => {
    const request = installNotification('granted')
    expect(await ensureNotifyPermission()).toBe(true)
    expect(request).not.toHaveBeenCalled()
  })
  it('is false without asking when denied', async () => {
    const request = installNotification('denied', 'granted')
    expect(await ensureNotifyPermission()).toBe(false)
    expect(request).not.toHaveBeenCalled()
  })
  it.each([
    ['granted', true],
    ['denied', false],
    ['default', false],
  ])('asks once when undecided and answers %s', async (answer, expected) => {
    const request = installNotification('default', answer)
    expect(await ensureNotifyPermission()).toBe(expected)
    expect(request).toHaveBeenCalledTimes(1)
  })
})

describe('notify', () => {
  it('shows the title and body once permission is granted', () => {
    installNotification('granted')
    notify('Radar', '300 m')
    expect(shown).toHaveBeenCalledExactlyOnceWith('Radar', { body: '300 m' })
  })
  it.each(['default', 'denied'])('stays silent when permission is %s', (permission) => {
    installNotification(permission)
    notify('Radar', '300 m')
    expect(shown).not.toHaveBeenCalled()
  })
  it('stays silent where notifications do not exist', () => {
    expect(() => notify('Radar', '300 m')).not.toThrow()
  })
})
