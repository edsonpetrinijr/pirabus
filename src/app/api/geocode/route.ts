export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  if (!q || q.length < 3) return Response.json(null);

  const query = `${q}, Piracicaba, SP`;
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=3&countrycodes=br`;

  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "PiraBus/1.0 (pirabus.app)" },
      next: { revalidate: 86400 },
    });
    const data = await res.json();
    if (!data?.length) return Response.json(null);

    // Return top result
    const top = data[0];
    return Response.json({
      lat: parseFloat(top.lat),
      lng: parseFloat(top.lon),
      label: top.display_name.split(",").slice(0, 3).join(",").trim(),
    });
  } catch {
    return Response.json(null, { status: 502 });
  }
}
