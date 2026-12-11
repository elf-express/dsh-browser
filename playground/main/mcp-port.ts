// The real host binds DEFAULT_MCP_PORT (47821). The playground takes the next port so both can run side by side.
export const PLAYGROUND_MCP_PORT = 47822

export function resolvePlaygroundMcpPort(env: Record<string, string | undefined>): number {
  const raw = env['PLAYGROUND_MCP_PORT']
  if (raw === undefined || !/^\d+$/.test(raw)) {
    return PLAYGROUND_MCP_PORT
  }
  const port = Number(raw)
  // installBrowserPlugin throws for ports outside 1024-65535, which would leave the playground without a window.
  return port >= 1024 && port <= 65535 ? port : PLAYGROUND_MCP_PORT
}
