export function matchesSearchText(value, query) {
  const text = String(value || '').toLowerCase()
  const terms = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean)
  return terms.every((term) => text.includes(term) || (term.endsWith('s') && text.includes(term.slice(0, -1))))
}
