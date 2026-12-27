describe('ranking', () => {
  test('starts empty', async (server) => {
    server.connect({ account: 'a' });
    const b = await server.board();
    expect(b.me).toBe(null);
  });
  test('keeps the best climb of each player and ranks by height, then points', async (server) => {
    server.connect({ account: 'a' }); await server.climb(15, 9000, 1);
    server.connect({ account: 'b' }); await server.climb(15, 9500, 2);
    server.connect({ account: 'c' }); await server.climb(20, 100, 3);
    server.connect({ account: 'a' });
    const b = await server.climb(12, 9999, 1);
    expect(b.me.rank).toBe(3);
    expect(b.me.layers).toBe(15);
    expect(b.top[0].name).toBe(3);
  });
});
