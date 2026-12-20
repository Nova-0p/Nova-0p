// Counts commits per day in the repositories named in content.mjs and saves them
// to scripts/activity.json, which the activity strip is drawn from.
// Uses GitHub's public API, so it needs no token for public repositories.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { activityRepos } from './content.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const headers = { 'User-Agent': 'profile-readme-build', Accept: 'application/vnd.github+json' }
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`

const repos = {}
for (const { repo } of activityRepos) {
  const days = {}
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/repos/${repo}/commits?per_page=100&page=${page}`, { headers })
    if (!res.ok) throw new Error(`${repo}: ${res.status} ${res.statusText}`)
    const commits = await res.json()
    for (const c of commits) {
      const day = c.commit.author.date.slice(0, 10)
      days[day] = (days[day] || 0) + 1
    }
    if (commits.length < 100) break
  }
  repos[repo] = Object.fromEntries(Object.entries(days).sort())
}

const all = Object.values(repos).flatMap((d) => Object.keys(d)).sort()
const data = { from: all[0], to: new Date().toISOString().slice(0, 10), repos }
fs.writeFileSync(path.join(here, 'activity.json'), JSON.stringify(data, null, 2) + '\n')
console.log(`activity.json: ${data.from} to ${data.to}`, Object.entries(repos).map(([k, v]) => `${k} ${Object.values(v).reduce((a, b) => a + b, 0)}`).join(', '))
