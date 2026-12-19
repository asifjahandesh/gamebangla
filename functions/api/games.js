function json(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'public, max-age=60' }
  });
}

export async function onRequestGet(context) {
  try {
    const { results } = await context.env.DB.prepare(
      'SELECT slug, title, category, description, controls, color, model FROM games ORDER BY sort_order ASC, title ASC'
    ).all();
    return json({ games: results });
  } catch (err) {
    return json({ error: 'Could not load games' }, 500);
  }
}
