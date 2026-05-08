import axios from 'axios'
import iconv from 'iconv-lite'
import * as cheerio from 'cheerio'

export default async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')

  try {
    const response = await axios.get('http://www.38.co.kr/html/fund/index.htm?o=k', {
      responseType: 'arraybuffer',
      timeout: 8000,
      headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
    })

    const html = iconv.decode(Buffer.from(response.data), 'EUC-KR')
    const $ = cheerio.load(html)

    const items = []

    $('a[href*="html/fund/?o=v&no="]').each((_, link) => {
      const row = $(link).closest('tr')
      const cells = row.find('td')
      if (cells.length < 5) return

      const href = $(link).attr('href') || ''
      const no = href.match(/no=(\d+)/)?.[1]
      const name = cells.eq(0).text().trim()
      if (!name || !no) return

      const dateRange = cells.eq(1).text().trim()
      const confirmedPrice = cells.eq(2).text().trim()
      const priceRange = cells.eq(3).text().trim()
      const competition = cells.eq(4).text().trim()
      const brokersRaw = cells.eq(5).text().trim()

      items.push({
        no,
        name,
        dateRange,
        confirmedPrice: confirmedPrice && confirmedPrice !== '-' ? confirmedPrice : null,
        priceRange: priceRange || null,
        competition: competition || null,
        brokers: brokersRaw ? brokersRaw.split(',').map(b => b.trim()).filter(Boolean) : [],
      })
    })

    res.json({ items })
  } catch (e) {
    res.status(500).json({ error: e.message, stack: e.stack })
  }
}
