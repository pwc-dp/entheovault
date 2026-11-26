/* eslint-disable import/named */
'use client'

import { Highlight, useHits, useInstantSearch } from 'react-instantsearch'
import Link from 'next/link'

import {
  ArticleIcon,
  BookOpenIcon,
  ChevronRightUpIcon,
  DocumentIcon,
  FacebookIcon,
  InstagramIcon,
  PodcastIcon,
  ThesisIcon,
  TwitterIcon,
  VideoIcon,
  WebsiteIcon,
  YoutubeIcon,
} from '../Icons'
import NoResultsFallback from './NoResultsFallback'

import type { TYPE_OPTIONS } from '@/config/options'
import {
  guideDocuments,
  matchDocuments,
  type SearchDocument,
  searchPath,
} from '@/lib/search/documents'
import { capitalizeFirstLetter } from '@/lib/utils'

type SearchResultType = (typeof TYPE_OPTIONS)[number] | 'guide' | 'research'

const searchTypeLabels: Record<SearchResultType, string> = {
  video: '影片',
  'youtube-channel': 'YouTube',
  instagram: 'Instagram',
  twitter: 'Twitter',
  facebook: 'Facebook',
  podcast: 'Podcast',
  article: '文章',
  website: '網站',
  thesis: '學位論文',
  pdf: 'PDF',
  book: '書籍',
  guide: '知識指南',
  research: '研究論文',
}

function getSearchTypeLabel(type: string): string {
  return Object.hasOwn(searchTypeLabels, type)
    ? searchTypeLabels[type as SearchResultType]
    : capitalizeFirstLetter(type)
}

type IndexedDocument = SearchDocument & Record<string, unknown>
type SearchHit =
  | SearchDocument
  | ReturnType<typeof useHits<IndexedDocument>>['hits'][number]
type HitProps = { onHitClick: () => void }

const HitItem = ({
  hits,
  onHitClick,
}: HitProps & { hits: SearchHit[] }): JSX.Element => {
  const iconMap = {
    video: <VideoIcon />,
    'youtube-channel': <YoutubeIcon />,
    instagram: <InstagramIcon />,
    twitter: <TwitterIcon />,
    facebook: <FacebookIcon />,
    podcast: <PodcastIcon />,
    article: <ArticleIcon />,
    website: <WebsiteIcon />,
    thesis: <ThesisIcon />,
    pdf: <DocumentIcon />,
    book: <BookOpenIcon />,
    guide: <BookOpenIcon />,
    research: <ThesisIcon />,
  }

  console.log(hits)

  return (
    <>
      {hits.map((hit) => {
        const icon = iconMap[hit.type ?? 'research']

        return (
          <div key={hit.objectID} onClick={onHitClick}>
            <Link
              className='group my-1.5 flex items-center rounded-sm bg-muted-foreground/5 px-2 py-3 transition-colors hover:bg-muted-foreground/30 sm:my-3 sm:px-3'
              href={searchPath(hit)}
              prefetch={false}
            >
              <div className='ml-1 mr-2 flex items-center justify-center p-1 text-primary/60 sm:mr-2.5'>
                {icon}
              </div>
              <div className='flex flex-[1_1_0] flex-col gap-0.5'>
                {'__position' in hit && hit._highlightResult?.title ? (
                  <Highlight
                    hit={hit}
                    attribute='title'
                    className='Hit-label block'
                    classNames={{
                      highlighted: 'bg-transparent text-primary font-semibold',
                      nonHighlighted: 'text-foreground/80',
                      root: 'text-sm',
                    }}
                  />
                ) : (
                  <span className='text-sm text-foreground/80'>
                    {hit.title}
                  </span>
                )}
                <span className='line-clamp-2 pl-[1px] text-xs text-muted-foreground/80'>
                  {hit?.metaDescription}
                </span>
              </div>
              <ChevronRightUpIcon className='flex-shrink-0 opacity-0 transition-opacity group-hover:opacity-100' />
            </Link>
          </div>
        )
      })}
    </>
  )
}

const CustomHits = ({ onHitClick }: HitProps): JSX.Element => {
  const { hits } = useHits<IndexedDocument>()
  const { indexUiState, results, status } = useInstantSearch({
    catchError: true,
  })
  const query = indexUiState.query || ''
  const guides = matchDocuments(guideDocuments, query)
  const localIds = new Set(guides.map(({ objectID }) => objectID))
  const groups = new Map<string, SearchHit[]>()
  const remoteHits =
    query && results.query === query && status !== 'error' ? hits : []
  for (const hit of [
    ...guides,
    ...remoteHits.filter((hit) => !localIds.has(hit.objectID)),
  ]) {
    const group = hit.type ?? 'research'
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group).push(hit)
  }
  const failed = query && status === 'error'
  if (!groups.size && !failed) return <NoResultsFallback />

  return (
    <div className='flex-1 basis-60 overflow-auto px-4 py-4 md:px-6'>
      {Array.from(groups, ([type, items]) => (
        <section key={type}>
          <div className='mb-3 pt-4 font-semibold'>
            {getSearchTypeLabel(type)}
          </div>
          <HitItem hits={items} onHitClick={onHitClick} />
        </section>
      ))}
      {failed && (
        <p role='status' className='text-sm text-muted-foreground'>
          暫時無法搜尋資料庫與研究論文，請稍後再試。
        </p>
      )}
    </div>
  )
}

export default CustomHits
