// Verse8 edition only: joins the game to Verse8's game server for the ranking.
// Without a game id (a plain local build) nothing happens and the game keeps this device's own climbs.
import { GameServer } from '@agent8/gameserver/dist/src/server/GameServer.js';

if (import.meta.env.VITE_AGENT8_VERSE) {
  let server = null, joining = null;
  const join = async () => {
    server ??= new GameServer();
    if (server.connected) return server;
    joining ??= server.connect().finally(() => { joining = null; });
    if (!(await joining)) throw new Error('no connection');
    return server;
  };
  window.OneMoreLayerServer = { call: async (name, args) => (await join()).remoteFunction(name, args) };
  window.dispatchEvent(new Event('one-more-layer-server'));
}
