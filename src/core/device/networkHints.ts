export type NetworkHints = { saveData?: boolean; effectiveType?: string } | undefined;

/** Treat explicit Data Saver and 2G connections as constrained for automatic graphics quality. */
export function isDataConstrainedNetwork(connection: NetworkHints): boolean {
  if (!connection) return false;
  return connection.saveData === true || connection.effectiveType === 'slow-2g' || connection.effectiveType === '2g';
}
