import axios from 'axios'
import iconv from 'iconv-lite'
import * as cheerio from 'cheerio'

export default async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*')

  const { no } = req.query
  if (!no) return res.status(400).json({ error: 'no is required' })

  try {
    const response = await axios.get(
      `http://www.38.co.kr/html/fund/?o=v&no=${no}&l=&page=1`,
      {
        responseType: 'arraybuffer',
        timeout: 8000,
        headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' },
      }
    )

    const html = iconv.decode(Buffer.from(response.data), 'EUC-KR')
    const $ = cheerio.load(html)

    const schedule = {}
    $('table').each((_, table) => {
      const text = $(table).text()
      if (!text.includes('수요예측일') || !text.includes('환불일')) return

      $(table).find('tr').each((_, row) => {
        const cells = $(row).find('td')
        const label = cells.eq(0).text().trim()
        const value = cells.eq(1).text().trim()
        if (label.includes('수요예측일')) schedule.demandForecast = value
        else if (label.includes('공모청약일')) schedule.subscriptionDate = value
        else if (label.includes('배정공고일')) schedule.announcementDate = value
        else if (label.includes('납입일')) schedule.paymentDate = value
        else if (label.includes('환불일')) schedule.refundDate = value
        else if (label.includes('상장일') && !label.includes('수요')) schedule.listingDate = value
      })
    })

    const underwriters = []
    $('table').each((_, table) => {
      const text = $(table).text()
      if (!text.includes('인수회사') || !text.includes('청약한도')) return

      $(table).find('tr').slice(1).each((_, row) => {
        const cells = $(row).find('td')
        if (cells.length < 3) return
        const name = cells.eq(0).text().trim()
        const shares = cells.eq(1).text().trim()
        const limit = cells.eq(2).text().trim()
        const role = cells.length >= 4 ? cells.eq(3).text().trim() : ''
        if (name) underwriters.push({ name, shares, limit, role })
      })
    })

    res.json({ schedule, underwriters })
  } catch (e) {
    res.status(500).json({ error: e.message, stack: e.stack })
  }
}
