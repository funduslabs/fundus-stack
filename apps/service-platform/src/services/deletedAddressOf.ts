/**
 * The address that stands for the one of a deleted user wherever a row
 * stays: it names the user by its id and is never delivered to.
 *
 * @param userId - The id of the deleted user.
 * @returns The address `<userId>@deleted.invalid`.
 */
export function deletedAddressOf(userId: string): string {
  return `${userId}@deleted.invalid`;
}
