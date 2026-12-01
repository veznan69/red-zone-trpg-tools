import { TOOLS } from '../data/defaultTools'

export function suggestTools(text: string): string[] {
  const lower = text.toLowerCase()
  const hits = TOOLS.filter((tool) => tool.keywords.some((keyword) => lower.includes(keyword.toLowerCase())))
  return hits.map((tool) => tool.id)
}
