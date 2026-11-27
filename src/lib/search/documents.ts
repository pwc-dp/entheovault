import { substanceGuides } from '../../data/substances'

export const searchIndexName = 'psychedelics_db'

export interface SearchDocument {
  objectID: string
  title: string
  slug: string
  type?: string
  category?: string
  metaDescription?: string
  keywords?: string[]
}

export const guideDocuments: SearchDocument[] = [
  {
    objectID: 'learn',
    type: 'guide',
    slug: '',
    title: '知識指南 · Psychedelic Compass',
    metaDescription: '以研究文獻為基礎，認識啟靈物質、理解研究發現與使用風險。',
  },
  ...substanceGuides.map((guide) => ({
    objectID: `learn/${guide.slug}`,
    type: 'guide',
    slug: guide.slug,
    title: `${guide.name} ${guide.chineseName}`,
    keywords: [guide.fullName, guide.category, '知識指南'],
    metaDescription: guide.description,
  })),
]

export function searchPath(hit: SearchDocument): string {
  if (hit.category) return `/database/${hit.category}/${hit.slug}`
  if (hit.type === 'guide') return hit.slug ? `/learn/${hit.slug}` : '/learn'
  return `/research/${hit.slug}`
}

export function matchDocuments(documents: SearchDocument[], query: string) {
  const words = query.toLowerCase().trim().split(/\s+/)
  if (!words[0]) return []
  return documents
    .map((doc) => {
      const title = doc.title.toLowerCase()
      const text = [
        title,
        doc.slug,
        doc.metaDescription,
        ...(doc.keywords || []),
      ]
        .join(' ')
        .toLowerCase()
      const score = words.every((word) => text.includes(word))
        ? 1 + words.filter((word) => title.includes(word)).length
        : 0
      return { doc, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ doc }) => doc)
}
