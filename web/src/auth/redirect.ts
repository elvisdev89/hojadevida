// ProtectedRoute saves the requested page in the navigation state as
// { from: '/courses/3/edit' }. History state can hold anything, so check it:
// only paths of this app are accepted ("//evil.com" would leave the site)
export function getRedirectPath(state: unknown): string {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'string' &&
    state.from.startsWith('/') &&
    !state.from.startsWith('//')
  ) {
    return state.from
  }

  return '/'
}
