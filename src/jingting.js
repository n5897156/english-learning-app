// 精听素材推送：从站点同源 public/jingting/ 拉取，无需任何后端/跨域
const BASE = import.meta.env.BASE_URL || '/'

export async function checkJingting() {
  const res = await fetch(`${BASE}jingting/index.json?t=${Date.now()}`)
  if (!res.ok) throw new Error('无法获取精听素材清单')
  const index = await res.json()
  const existing = JSON.parse(localStorage.getItem('materials') || '[]')
  const titles = new Set(existing.map(m => m.title))
  const all = index.items || []
  return { total: all.length, updates: all.filter(it => !titles.has(it.title)) }
}

export async function pullJingting() {
  const { updates } = await checkJingting()
  if (updates.length === 0) return { added: 0 }
  const existing = JSON.parse(localStorage.getItem('materials') || '[]')
  let added = 0
  for (const it of updates) {
    try {
      const res = await fetch(`${BASE}jingting/${it.file}?t=${Date.now()}`)
      if (!res.ok) continue
      const mat = await res.json()
      existing.push({
        id: Date.now() + Math.random() * 1000,
        title: mat.title,
        content: mat.content,
        category: mat.category || '精听',
        audioUrl: mat.audioUrl || '',
        createdAt: mat.createdAt || new Date().toISOString()
      })
      added++
    } catch { /* 单条失败不阻塞其余 */ }
  }
  localStorage.setItem('materials', JSON.stringify(existing))
  return { added }
}
