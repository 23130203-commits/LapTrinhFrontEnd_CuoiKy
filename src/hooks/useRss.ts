import { useEffect, useState } from 'react'
import type { Article } from '../types/news'
import { fetchAllRss } from '../service/rssServices.ts'
import type { RssFeed } from '../service/rssServices.ts'

export function useRss(feeds: RssFeed[]) {
    const [data, setData] = useState<Article[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [tries, setTries] = useState(0)
    const key = JSON.stringify(feeds)

    useEffect(() => {
        const controller = new AbortController()
        fetchAllRss(JSON.parse(key), controller.signal)
            .then((list) => {
                setData(list)
                setLoading(false)
            })
            .catch((err) => {
                if (controller.signal.aborted) {
                    return
                }
                setError(err instanceof Error ? err.message : 'Không tải được RSS')
                setLoading(false)
            })
        return () => controller.abort()
    }, [key, tries])

    const retry = () => {
        setLoading(true)
        setError('')
        setTries((n) => n + 1)
    }

    return { data, loading, error, retry }
}