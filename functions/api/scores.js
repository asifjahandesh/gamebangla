function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }
  });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const game = url.searchParams.get('game');
  let limit = parseInt(url.searchParams.get('limit') || '20', 10);
  if (!Number.isFinite(limit) || limit < 1) limit = 20;
  if (limit > 100) limit = 100;
  try {
    let query =
      'SELECT s.player_name AS player, s.game_slug AS game, g.title AS gameTitle, ' +
      's.score AS score, s.created_at AS createdAt ' +
      'FROM scores s JOIN games g ON g.slug = s.game_slug ';
    const binds = [];
    if (game) {
      query += 'WHERE s.game_slug = ? ';
      binds.push(game);
    }
    query += 'ORDER BY s.score DESC, s.created_at ASC LIMIT ?';
    binds.push(limit);
    const { results } = await context.env.DB.prepare(query).bind(...binds).all();
    const countRow = await context.env.DB.prepare('SELECT COUNT(*) AS total FROM scores').first();
    return json({ scores: results, total: countRow ? countRow.total : 0 });
  } catch (err) {
    return json({ error: 'Could not load scores' }, 500);
  }
}

export async function onRequestPost(context) {
  let body;
  try {
    body = await context.request.json();
  } catch (err) {
    return json({ error: 'Invalid request body' }, 400);
  }
  const player = typeof body.player === 'string' ? body.player.trim() : '';
  const game = typeof body.game === 'string' ? body.game.trim() : '';
  const score = body.score;

  if (player.length < 2 || player.length > 20) {
    return json({ error: 'Player name must be 2 to 20 characters' }, 400);
  }
  if (/[<>&"'`\\]/.test(player)) {
    return json({ error: 'Player name has characters that are not allowed' }, 400);
  }
  if (!game || game.length > 50) {
    return json({ error: 'Game is required' }, 400);
  }
  if (!Number.isInteger(score) || score < 1 || score > 100000) {
    return json({ error: 'Score must be a whole number between 1 and 100000' }, 400);
  }
  try {
    const found = await context.env.DB.prepare('SELECT slug FROM games WHERE slug = ?')
      .bind(game).first();
    if (!found) return json({ error: 'Unknown game' }, 400);
    const result = await context.env.DB.prepare(
      'INSERT INTO scores (player_name, game_slug, score) VALUES (?, ?, ?)'
    ).bind(player, game, score).run();
    return json({ ok: true, id: result.meta ? result.meta.last_row_id : null }, 201);
  } catch (err) {
    return json({ error: 'Could not save score' }, 500);
  }
}
