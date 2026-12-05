import type { Article } from '../types/news'
import type { readHistory } from '../utils/readHistory'
import { getRecommendations } from '../utils/recommendations'

export async function fetchRecommendations(
    history: readHistory[],
    articles: Article[],
): Promise<Article[]> {
    await new Promise((resolve) => setTimeout(resolve, 350))
    return getRecommendations(history, articles)
}
