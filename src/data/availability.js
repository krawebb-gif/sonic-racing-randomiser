// Set unlocked: true on individual entries after unlocking them.
// DLC entries are additionally controlled by the user-facing Include DLC toggle.
export function isAvailable(item, includeDlc = false) {
  return item.unlocked && (includeDlc || !item.dlc) && !item.placeholder;
}
