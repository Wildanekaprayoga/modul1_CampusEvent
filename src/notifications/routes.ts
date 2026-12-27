// Hanya rute yang didukung; payload eksternal tidak boleh membuka URL sembarang.
export type NotificationDestination =
  | { pathname: '/' | '/my-events' | '/local' | '/push' | '/holidays' }
  | { pathname: '/event/[id]'; params: { id: string } };

export function routeToMissionScreen(data: Record<string, unknown>): NotificationDestination {
  switch (data.screen) {
    case '/my-events': return { pathname: '/my-events' };
    case '/local': return { pathname: '/local' };
    case '/push': return { pathname: '/push' };
    case '/holidays': return { pathname: '/holidays' };
    case '/event/[id]':
    case '/event': {
      const id = String(data.eventId ?? data.id ?? '');
      if (/^[1-9]\d*$/.test(id)) return { pathname: '/event/[id]', params: { id } };
      return { pathname: '/' };
    }
    default: {
      const match = typeof data.screen === 'string' && /^\/event\/([1-9]\d*)$/.exec(data.screen);
      return match ? { pathname: '/event/[id]', params: { id: match[1] } } : { pathname: '/' };
    }
  }
}
