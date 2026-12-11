import { describe, expect, it } from 'vitest'
import { DEFAULT_MCP_PORT } from '../../src/shared/constants'
import { PLAYGROUND_MCP_PORT, resolvePlaygroundMcpPort } from './mcp-port'

describe('resolvePlaygroundMcpPort', () => {
  it('defaults to a port that differs from the real host port', () => {
    expect(resolvePlaygroundMcpPort({})).toBe(PLAYGROUND_MCP_PORT)
    expect(PLAYGROUND_MCP_PORT).toBe(47822)
    expect(PLAYGROUND_MCP_PORT).not.toBe(DEFAULT_MCP_PORT)
  })

  it('uses PLAYGROUND_MCP_PORT when it is a valid port', () => {
    expect(resolvePlaygroundMcpPort({ PLAYGROUND_MCP_PORT: '50123' })).toBe(50123)
  })

  it('accepts the lowest and highest ports installBrowserPlugin allows', () => {
    expect(resolvePlaygroundMcpPort({ PLAYGROUND_MCP_PORT: '1024' })).toBe(1024)
    expect(resolvePlaygroundMcpPort({ PLAYGROUND_MCP_PORT: '65535' })).toBe(65535)
  })

  it.each(['', 'abc', '0', '80', '1023', '-1', '65536', '47822.5', '4782x'])(
    'falls back to the default for the invalid value %j',
    (value) => {
      expect(resolvePlaygroundMcpPort({ PLAYGROUND_MCP_PORT: value })).toBe(PLAYGROUND_MCP_PORT)
    }
  )
})
