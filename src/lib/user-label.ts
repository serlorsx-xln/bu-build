/** Plain-text label matching {@link UserDisplayName} (name + @username). */
export function formatUserLabel(name: string, username: string): string {
  return `${name} (@${username})`;
}
