export async function onRequestGet({ request }) {
    const incoming = new URL(request.url)
    const source = new URL('https://vietnamnet.vn')
    source.pathname = incoming.pathname.slice('/vnn'.length)
    source.search = incoming.search

    try {
        const response = await fetch(source)
        return new Response(response.body, {
            status: response.status,
            headers: {
                'Content-Type': 'text/plain; charset=utf-8',
                'X-Content-Type-Options': 'nosniff',
            },
        })
    } catch {
        return new Response('Không kết nối được tới nguồn báo', { status: 502 })
    }
}
