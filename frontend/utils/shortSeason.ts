// "November to February - cooler, drier weather..." -> "Nov – Feb (Cool & dry)"
export function shortSeason(text: string): string {
  const months = text.match(/\b(January|February|March|April|May|June|July|August|September|October|November|December)\b/g);
  if (!months || months.length < 2) return text.split(' - ')[0] ?? text;
  const tags = [/cool/i.test(text) && 'cool', /\bdry|drier/i.test(text) && 'dry', /green|lush|rain(y)? season/i.test(text) && 'green'].filter(Boolean);
  const note = tags.join(' & ');
  const range = `${months[0]!.slice(0, 3)} – ${months[1]!.slice(0, 3)}`;
  return note ? `${range} (${note[0]!.toUpperCase()}${note.slice(1)})` : range;
}