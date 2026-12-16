import { useEffect, useState } from 'react'
import { fetchArticleBody } from '../service/articleService.ts'
import type { ArticleBlock } from '../service/articleService.ts'

export type ArticleBodyStatus = 'idle' | 'loading' | 'done' | 'error'
type Result = {
    key: string
    blocks: ArticleBlock[]
    error: string
}

export function useArticleBody(sourceUrl?: string) {
    const [result, setResult] = useState<Result | null>(null)
    const [tries, setTries] = useState(0)
    const key = sourceUrl ? `${sourceUrl}#${tries}` : ''

    useEffect(() => {
        if (!sourceUrl) return
        const controller = new AbortController()
        fetchArticleBody(sourceUrl, controller.signal)
            .then((blocks) => setResult({ key, blocks, error: '' }))
            .catch((err) => {
                if (controller.signal.aborted) return
                const message = err instanceof Error ? err.message : 'Không tải được nội dung bài viết'
                setResult({ key, blocks: [], error: message })
            })
        return () => controller.abort()
    }, [sourceUrl, key])

    let status: ArticleBodyStatus = 'idle'
    if (sourceUrl) {
        status = result?.key === key
            ? (result.error ? 'error' : 'done')
            : 'loading'
    }

    const retry = () => setTries((n) => n + 1)

    return {
        status,
        blocks: status === 'done' && result ? result.blocks : [],
        error: status === 'error' && result ? result.error : '',
        retry,
    }
}