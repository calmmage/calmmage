import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

export interface BlogPost {
  slug: string
  title: string
  date: string
  tags: string[]
  published: boolean
  content: string
}

const postsDirectory = path.join(process.cwd(), 'app/blog/posts')

// YAML reads an unquoted `date: 2025-01-31` as a Date, which React cannot render
function dateText(value: unknown): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return value ? String(value) : ''
}

export function getBlogPosts(): BlogPost[] {
  if (!fs.existsSync(postsDirectory)) {
    return []
  }

  const fileNames = fs.readdirSync(postsDirectory)
  const allPosts = fileNames
    .filter(fileName => fileName.endsWith('.md'))
    .map(fileName => {
      const slug = fileName.replace(/\.md$/, '')
      const fullPath = path.join(postsDirectory, fileName)
      const fileContents = fs.readFileSync(fullPath, 'utf8')
      const { data, content } = matter(fileContents)

      return {
        slug,
        title: data.title || slug,
        date: dateText(data.date),
        tags: data.tags || [],
        published: data.published !== false,
        content,
      }
    })
    .filter(post => post.published)
    .sort((a, b) => (a.date > b.date ? -1 : 1))

  return allPosts
}

export function getBlogPost(slug: string): BlogPost | null {
  const fullPath = path.join(postsDirectory, `${slug}.md`)

  if (!fs.existsSync(fullPath)) {
    return null
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8')
  const { data, content } = matter(fileContents)

  return {
    slug,
    title: data.title || slug,
    date: dateText(data.date),
    tags: data.tags || [],
    published: data.published !== false,
    content,
  }
}
