import { spawnSync } from 'node:child_process'
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const API = process.env.NUXT_PUBLIC_API_BASE || 'https://admin.sweet-elahe.ir'
const OUT = '.output/public'
const UA = 'Mozilla/5.0 (compatible; SweetElaheBuild/1.0)'

// 1) build static pages (data is read from the API on Cloudflare)
const build = spawnSync('npx', ['nuxt', 'generate'], {
    stdio: 'inherit',
    shell: true,
    env: {
        ...process.env,
        STATIC_BUILD: '1',
        NUXT_PUBLIC_API_BASE: API,
        NUXT_APP_SECRET: process.env.NUXT_APP_SECRET || 'static-build-secret-only-for-generate-0000'
    }
})
if (build.status !== 0) process.exit(build.status ?? 1)

// 2) find every image id used in the generated pages
async function* files(dir) {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
        const path = join(dir, entry.name)
        if (entry.isDirectory()) yield* files(path)
        else yield path
    }
}

const ids = new Set()
for await (const file of files(OUT)) {
    if (!/\.(html|json|m?js|css)$/.test(file)) continue
    const text = await readFile(file, 'utf8')
    if (/AdminVazir|\.admin-root|\/api\/admin\/|admin-theme|\/admin\/(?:login|products|settings|categories|faqs|images)|پنل مدیریت/.test(text)) {
        throw new Error(`Admin assets found in public build: ${file}`)
    }
    if (!/\.(html|json)$/.test(file)) continue
    for (const match of text.matchAll(/\/img\/(\d+)-(?:440|850)\.webp/g)) ids.add(match[1])
}

// 3) download both sizes of each image next to the pages
async function download(url, target, attempts = 3) {
    for (let i = 1; i <= attempts; i++) {
        try {
            const res = await fetch(url, { headers: { 'user-agent': UA } })
            if (!res.ok) throw new Error(`HTTP ${res.status}`)
            await writeFile(target, Buffer.from(await res.arrayBuffer()))
            return
        } catch (error) {
            if (i === attempts) throw new Error(`${url}: ${error.message}`)
            await new Promise((resolve) => setTimeout(resolve, 1000 * i))
        }
    }
}

await mkdir(join(OUT, 'img'), { recursive: true })
const jobs = [...ids].flatMap((id) =>
    [440, 850].map((size) => [`${API}/img/${id}-${size}.webp`, join(OUT, 'img', `${id}-${size}.webp`)])
)
for (let i = 0; i < jobs.length; i += 4) {
    await Promise.all(jobs.slice(i, i + 4).map(([url, target]) => download(url, target)))
}

// 4) sitemap from the API, and a marker so GitHub does not run Jekyll
await download(`${API}/sitemap.xml`, join(OUT, 'sitemap.xml'))
await writeFile(join(OUT, '.nojekyll'), '')

console.log(`Static build complete: ${ids.size} images, output in ${OUT}`)