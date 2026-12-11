// The real host binds DEFAULT_MCP_PORT (47821). The playground takes the next port so both can run side by side.
export const PLAYGROUND_MCP_PORT = 47822

export function resolvePlaygroundMcpPort(env: Record<string, string | undefined>): number {
  const raw = env['PLAYGROUND_MCP_PORT']
  if (raw === undefined || !/^\d+$/.test(raw)) {
    return PLAYGROUND_MCP_PORT
  }
  const port = Number(raw)
  return port >= 1 && port <= 65535 ? port : PLAYGROUND_MCP_PORT
}
