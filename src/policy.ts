// The model uses numeric snapshots. The browser passes equality of the complete record.
export function allowChange(merge: boolean, exists: boolean, same: boolean) {
  return same || (merge && !exists)
}
