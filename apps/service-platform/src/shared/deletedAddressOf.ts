/**
 * The address that stands for the one of a deleted user wherever a row
 * stays: it names the user by its id and is never delivered to.
 */
export function deletedAddressOf(userId: string): string {
  return `${userId}@deleted.invalid`;
}
