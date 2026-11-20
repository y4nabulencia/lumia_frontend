import { jsPDF } from 'jspdf'
import type { Paper, ImradBlock } from './api'
import sourceSansRegularUrl from '../assets/fonts/SourceSans3-Regular.ttf?url'
import sourceSansBoldUrl from '../assets/fonts/SourceSans3-Bold.ttf?url'

// ── A4 Publication Journal Geometry (72 DPI points) ──────────────────────────
const A4_WIDTH = 595.28
const A4_HEIGHT = 841.89

const MARGIN_X = 56 // ~0.78" balanced journal margins
const MARGIN_TOP = 64
const MARGIN_BOTTOM = 60
const CONTENT_WIDTH = A4_WIDTH - MARGIN_X * 2
const COLUMN_GAP = 20
const COLUMN_WIDTH = (CONTENT_WIDTH - COLUMN_GAP) / 2

// ── Emerald & Editorial Ink Palette (DESIGN.md) ──────────────────────────────
const COLOR_INK: [number, number, number] = [16, 36, 30]        // #10241E deep ink
const COLOR_MUTED: [number, number, number] = [84, 108, 100]    // #546C64 secondary ink
const COLOR_EMERALD_DK: [number, number, number] = [6, 78, 59]  // #064E3B strong emerald
const COLOR_EMERALD: [number, number, number] = [16, 185, 129]  // #10B981 primary emerald
const COLOR_SOFT_BG: [number, number, number] = [242, 250, 246] // #F2FAF6 subtle abstract surface
const COLOR_RULE: [number, number, number] = [208, 224, 217]    // #D0E0D9 hairline rule

// ── Typography Constants ─────────────────────────────────────────────────────
const FONT_SERIF = 'times'
const FONT_UNICODE = 'SourceSans3'
const STYLE_NORMAL = 'normal'
const STYLE_BOLD = 'bold'
const STYLE_ITALIC = 'italic'

// ── Text & Block Helpers ─────────────────────────────────────────────────────

function sanitizeForPdf(text: string): string {
  if (!text) return ''
  return text
    .replace(/X̄|x̄|X\u0305|x\u0305/g, 'x-bar')
    .replace(/ȳ|Ȳ|Y\u0305|y\u0305/g, 'y-bar')
    .replace(/n̄|N̄|N\u0305|n\u0305/g, 'n-bar')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\u2013/g, '-')
    .replace(/\u2014/g, '--')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/\r\n/g, '\n')
}

function stripMarkers(text: string): string {
  if (!text) return ''
  const lines = text.split('\n')
  const cleaned: string[] = []
  for (const line of lines) {
    const lower = line.trim().toLowerCase()
    if (
      lower.startsWith('appendix') ||
      lower.startsWith('annex') ||
      lower.startsWith('curriculum vitae') ||
      lower.startsWith('about the author') ||
      lower.startsWith('biographical data')
    ) {
      break
    }
    cleaned.push(line)
  }
  return cleaned
    .join('\n')
    .replace(/\[{1,2}(?:TABLE|FIGURE)_IMAGE:.*?\]{1,2}/gi, '')
    .replace(/\[\[SUBHEADING:(.*?)\]\]/gi, '\n\n$1\n')
    .replace(/[^\S\n]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function normalizeBlocks(blocks: ImradBlock[]): ImradBlock[] {
  if (!blocks.length) return blocks
  const deduped: ImradBlock[] = blocks.filter((block, idx) => {
    if (idx === 0) return true
    const prev = blocks[idx - 1] as ImradBlock
    return !(prev.type === block.type && prev.text === block.text)
  })
  const result: ImradBlock[] = []
  let i = 0
  while (i < deduped.length) {
    const block = deduped[i] as ImradBlock
    if (block.type === 'table-label') {
      result.push(block)
      i++
      const pending: ImradBlock[] = []
      while (
        i < deduped.length &&
        (deduped[i] as ImradBlock).type !== 'table-image' &&
        (deduped[i] as ImradBlock).type !== 'table-label'
      ) {
        pending.push(deduped[i] as ImradBlock)
        i++
      }
      if (i < deduped.length && (deduped[i] as ImradBlock).type === 'table-image') {
        result.push(deduped[i] as ImradBlock)
        i++
        result.push(...pending)
      } else {
        result.push(...pending)
      }
    } else {
      result.push(block)
      i++
    }
  }
  return result
}

function getPyramidTitleLines(title: string): string[] {
  if (!title) return []
  const words = title.trim().split(/\s+/)
  const total = words.length
  if (total <= 4) return [words.join(' ')]

  const charLen = title.length
  const numLines = charLen <= 48 ? 2 : charLen <= 85 ? 3 : charLen <= 125 ? 4 : 5
  const weights: number[] = []
  for (let i = numLines; i >= 1; i--) weights.push(i)
  const sum = weights.reduce((a, b) => a + b, 0)
  const budgets = weights.map((w) => Math.floor((w / sum) * charLen))

  const lines: string[] = []
  let wi = 0
  for (let li = 0; li < numLines; li++) {
    if (wi >= total) break
    const remaining = numLines - li - 1
    const wordsLeft = total - wi
    if (li === numLines - 1 || wordsLeft <= remaining) {
      lines.push(words.slice(wi).join(' '))
      break
    }
    const budget = budgets[li] ?? charLen
    let count = 0
    let len = 0
    while (wi + count < total - remaining) {
      const word = words[wi + count]
      if (!word) break
      const wLen = word.length + (count > 0 ? 1 : 0)
      if (count > 0 && len + wLen > budget) break
      len += wLen
      count++
    }
    count = Math.max(1, count)
    lines.push(words.slice(wi, wi + count).join(' '))
    wi += count
  }
  return lines.filter(Boolean)
}

function detectImageFormat(dataUrl: string): 'JPEG' | 'PNG' {
  if (dataUrl.startsWith('data:image/png')) return 'PNG'
  return 'JPEG'
}

// ── Main Export Service ──────────────────────────────────────────────────────

export const pdfExportService = {
  async registerFonts(doc: jsPDF): Promise<boolean> {
    const fonts = [
      { url: sourceSansRegularUrl, file: 'SourceSans3-Regular.ttf', style: STYLE_NORMAL },
      { url: sourceSansBoldUrl, file: 'SourceSans3-Bold.ttf', style: STYLE_BOLD },
    ]
    let loaded = false
    for (const f of fonts) {
      try {
        const res = await fetch(f.url)
        if (!res.ok) continue
        const buffer = await res.arrayBuffer()
        const bytes = new Uint8Array(buffer)
        let binary = ''
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i] as number)
        }
        doc.addFileToVFS(f.file, window.btoa(binary))
        doc.addFont(f.file, FONT_UNICODE, f.style)
        loaded = true
      } catch {
        // Fallback safely to built-in Times serif
      }
    }
    return loaded
  },

  async downloadPaper(paper: Paper) {
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
    })

    const hasUnicodeFont = await this.registerFonts(doc)

    let y = MARGIN_TOP
    let currentColumn = 0 // 0 = left, 1 = right
    let columnTopY = MARGIN_TOP

    const colX = (col: number) => MARGIN_X + col * (COLUMN_WIDTH + COLUMN_GAP)

    const advanceColumnOrPage = (useColumns: boolean, neededHeight: number = 24) => {
      if (y + neededHeight <= A4_HEIGHT - MARGIN_BOTTOM) return
      if (useColumns && currentColumn === 0) {
        currentColumn = 1
        y = columnTopY
      } else {
        doc.addPage()
        y = MARGIN_TOP
        columnTopY = MARGIN_TOP
        currentColumn = 0
      }
    }

    const drawSegmentedLine = (
      txt: string,
      startX: number,
      baselineY: number,
      lineAlign: 'left' | 'center' | 'justify',
      lineWidth: number,
      fontStyle: string,
    ) => {
      const parts = hasUnicodeFont
        ? txt.split(/([\u0100-\uffff]+)/g).filter(Boolean)
        : [txt]

      const measurePart = (p: string): number => {
        const useUni = hasUnicodeFont && /[\u0100-\uffff]/.test(p)
        doc.setFont(useUni ? FONT_UNICODE : FONT_SERIF, fontStyle)
        return doc.getTextWidth(p)
      }

      if (lineAlign === 'center') {
        const totalW = parts.reduce((acc, p) => acc + measurePart(p), 0)
        let currX = startX + (lineWidth - totalW) / 2
        for (const p of parts) {
          const w = measurePart(p)
          doc.text(p, currX, baselineY)
          currX += w
        }
        return
      }

      if (lineAlign === 'justify' && txt.includes(' ')) {
        const words = txt.split(/\s+/).filter(Boolean)
        if (words.length > 1) {
          const wordsWidth = words.reduce((acc, w) => {
            const wp = hasUnicodeFont ? w.split(/([\u0100-\uffff]+)/g).filter(Boolean) : [w]
            return acc + wp.reduce((a, seg) => a + measurePart(seg), 0)
          }, 0)
          const extraSpace = lineWidth - wordsWidth
          // Avoid ugly stretched rivers if a line is too short (< 65% of column width)
          if (extraSpace > 0 && wordsWidth >= lineWidth * 0.65) {
            const spaceW = extraSpace / (words.length - 1)
            let currX = startX
            words.forEach((word, idx) => {
              const wp = hasUnicodeFont ? word.split(/([\u0100-\uffff]+)/g).filter(Boolean) : [word]
              for (const seg of wp) {
                const w = measurePart(seg)
                doc.text(seg, currX, baselineY)
                currX += w
              }
              if (idx < words.length - 1) currX += spaceW
            })
            return
          }
        }
      }

      // Default: crisp left alignment
      let currX = startX
      for (const p of parts) {
        const w = measurePart(p)
        doc.text(p, currX, baselineY)
        currX += w
      }
    }

    const addText = (
      text: string,
      fontSize: number,
      fontStyle: string = STYLE_NORMAL,
      align: 'left' | 'center' | 'justify' = 'left',
      marginTop: number = 0,
      marginBottom: number = 6,
      useColumns: boolean = true,
      color: [number, number, number] = COLOR_INK,
      firstLineIndent: number = 0,
    ) => {
      if (!text || !text.trim()) return

      const safeText = sanitizeForPdf(text.trim())
      const targetWidth = useColumns ? COLUMN_WIDTH : CONTENT_WIDTH
      const lineHeight = fontSize * 1.42

      doc.setFont(FONT_SERIF, fontStyle)
      doc.setFontSize(fontSize)

      // Split text respecting first-line indent when requested
      let lines: string[] = []
      if (firstLineIndent > 0) {
        const firstRes = doc.splitTextToSize(safeText, targetWidth - firstLineIndent)
        const firstArr = Array.isArray(firstRes) ? firstRes : [String(firstRes)]
        const firstLine = String(firstArr[0] ?? '')
        const restIdx = safeText.indexOf(firstLine) + firstLine.length
        const restStr = safeText.slice(restIdx).trimStart()
        const restRes = restStr ? doc.splitTextToSize(restStr, targetWidth) : []
        const restArr = Array.isArray(restRes) ? restRes : [String(restRes)]
        lines = [firstLine, ...restArr.map(String)]
      } else {
        const res = doc.splitTextToSize(safeText, targetWidth)
        lines = (Array.isArray(res) ? res : [String(res)]).map(String)
      }

      const isAtTop = y <= MARGIN_TOP + 1 || y <= columnTopY + 1
      if (!isAtTop) y += marginTop

      // Keep short headings together with at least 2 following lines
      if (fontStyle === STYLE_BOLD && lines.length <= 2) {
        advanceColumnOrPage(useColumns, lineHeight * (lines.length + 2))
      }

      for (let i = 0; i < lines.length; i++) {
        advanceColumnOrPage(useColumns, lineHeight)

        doc.setFont(FONT_SERIF, fontStyle)
        doc.setFontSize(fontSize)
        doc.setTextColor(...color)

        const baseX = useColumns ? colX(currentColumn) : MARGIN_X
        const lineIndent = i === 0 ? firstLineIndent : 0
        const x = baseX + lineIndent
        const w = targetWidth - lineIndent

        // Typographic rule: NEVER justify the final line of a paragraph
        const isLastLine = i === lines.length - 1
        const effectiveAlign = align === 'justify' && isLastLine ? 'left' : align

        drawSegmentedLine((lines[i] ?? '').trim(), x, y + fontSize, effectiveAlign, w, fontStyle)
        y += lineHeight
      }

      y += marginBottom
    }

    const addSectionHeading = (title: string) => {
      advanceColumnOrPage(true, 44)
      const isAtTop = y <= MARGIN_TOP + 1 || y <= columnTopY + 1
      if (!isAtTop) y += 10

      doc.setFont(FONT_SERIF, STYLE_BOLD)
      doc.setFontSize(11)
      doc.setTextColor(...COLOR_EMERALD_DK)

      const x = colX(currentColumn)
      doc.text(title, x, y + 11)
      y += 16

      doc.setDrawColor(...COLOR_EMERALD)
      doc.setLineWidth(1.0)
      doc.line(x, y, x + COLUMN_WIDTH, y)
      y += 10
    }

    const addSubheading = (title: string) => {
      advanceColumnOrPage(true, 34)
      addText(title, 10.5, STYLE_BOLD, 'left', 6, 4, true, COLOR_INK, 0)
    }

    // ══════════════════════════════════════════════════════════════════════════
    // PAGE 1 — ACADEMIC JOURNAL MASTHEAD, TITLE, AUTHORS & ABSTRACT
    // ══════════════════════════════════════════════════════════════════════════

    // Top Emerald Accent Bar
    doc.setFillColor(...COLOR_EMERALD_DK)
    doc.rect(0, 0, A4_WIDTH, 6, 'F')

    // Institutional Masthead
    doc.setFont(FONT_SERIF, STYLE_ITALIC)
    doc.setFontSize(8.5)
    doc.setTextColor(...COLOR_MUTED)
    doc.text(
      `LUMIA Academic Research Archive  |  ${paper.project_type || 'Research Manuscript'}`,
      MARGIN_X,
      36,
    )
    doc.text(`${paper.year || ''}`, A4_WIDTH - MARGIN_X, 36, { align: 'right' })

    doc.setDrawColor(...COLOR_RULE)
    doc.setLineWidth(0.6)
    doc.line(MARGIN_X, 42, A4_WIDTH - MARGIN_X, 42)

    y = 58

    // Inverted-Pyramid Title
    const titleSize = paper.title.length > 95 ? 14 : paper.title.length > 60 ? 15.5 : 17
    const pyramidLines = getPyramidTitleLines(paper.title)
    for (const line of pyramidLines) {
      addText(line, titleSize, STYLE_BOLD, 'center', 0, 2, false, COLOR_INK)
    }
    y += 6

    // Authors
    const authorsFormatted = (paper.author || 'Unknown Author')
      .split('|')
      .map((a) => a.trim())
      .filter(Boolean)
      .join('  •  ')
    addText(authorsFormatted, 10, STYLE_NORMAL, 'center', 0, 3, false, COLOR_INK)

    // Affiliation / Degree / Year
    const metaParts = [
      paper.department && paper.department !== 'N/A' ? paper.department : null,
      paper.degree_program && paper.degree_program !== 'N/A' ? paper.degree_program : null,
      paper.year && paper.year !== 'N/A' ? paper.year : null,
    ].filter(Boolean)
    if (metaParts.length) {
      addText(metaParts.join('  |  '), 9.5, STYLE_ITALIC, 'center', 0, 14, false, COLOR_MUTED)
    }

    // Abstract Box (soft emerald fill + left emerald rule)
    if (paper.abstract && paper.abstract.trim()) {
      const boxPadX = 14
      const boxPadY = 12
      const boxInnerW = CONTENT_WIDTH - boxPadX * 2
      const safeAbs = sanitizeForPdf(paper.abstract.trim())

      doc.setFont(FONT_SERIF, STYLE_NORMAL)
      doc.setFontSize(9.5)
      const absLinesRes = doc.splitTextToSize(safeAbs, boxInnerW)
      const absLines = (Array.isArray(absLinesRes) ? absLinesRes : [String(absLinesRes)]).map(String)

      const kwText = paper.keywords ? sanitizeForPdf(`Keywords: ${paper.keywords}`) : ''
      const kwLinesRes = kwText ? doc.splitTextToSize(kwText, boxInnerW) : []
      const kwLines = (Array.isArray(kwLinesRes) ? kwLinesRes : [String(kwLinesRes)]).map(String)

      const absLineH = 9.5 * 1.42
      const kwLineH = 8.5 * 1.4
      const boxHeight =
        boxPadY * 2 +
        14 + // "Abstract" label
        absLines.length * absLineH +
        (kwLines.length ? 8 + kwLines.length * kwLineH : 0)

      // Box background & left emerald rule
      doc.setFillColor(...COLOR_SOFT_BG)
      doc.setDrawColor(...COLOR_RULE)
      doc.setLineWidth(0.5)
      doc.roundedRect(MARGIN_X, y, CONTENT_WIDTH, boxHeight, 4, 4, 'FD')

      doc.setFillColor(...COLOR_EMERALD)
      doc.rect(MARGIN_X, y, 3.5, boxHeight, 'F')

      let boxY = y + boxPadY
      doc.setFont(FONT_SERIF, STYLE_BOLD)
      doc.setFontSize(10.5)
      doc.setTextColor(...COLOR_EMERALD_DK)
      doc.text('Abstract', MARGIN_X + boxPadX, boxY + 9)
      boxY += 16

      doc.setFont(FONT_SERIF, STYLE_NORMAL)
      doc.setFontSize(9.5)
      doc.setTextColor(...COLOR_INK)
      for (let i = 0; i < absLines.length; i++) {
        const align = i === absLines.length - 1 ? 'left' : 'justify'
        drawSegmentedLine((absLines[i] ?? '').trim(), MARGIN_X + boxPadX, boxY + 8, align, boxInnerW, STYLE_NORMAL)
        boxY += absLineH
      }

      if (kwLines.length) {
        boxY += 6
        doc.setFont(FONT_SERIF, STYLE_ITALIC)
        doc.setFontSize(8.5)
        doc.setTextColor(...COLOR_MUTED)
        for (const kl of kwLines) {
          drawSegmentedLine(kl.trim(), MARGIN_X + boxPadX, boxY + 7, 'left', boxInnerW, STYLE_ITALIC)
          boxY += kwLineH
        }
      }

      y += boxHeight + 18
    }

    // Divider before 2-column body starts right below Abstract (true journal style!)
    doc.setDrawColor(...COLOR_RULE)
    doc.setLineWidth(0.6)
    doc.line(MARGIN_X, y, A4_WIDTH - MARGIN_X, y)
    y += 14

    // If too little space remains on Page 1 (< 160pt), start IMRAD cleanly on Page 2
    if (y > A4_HEIGHT - MARGIN_BOTTOM - 160) {
      doc.addPage()
      y = MARGIN_TOP
    }
    columnTopY = y
    currentColumn = 0

    // ══════════════════════════════════════════════════════════════════════════
    // 2-COLUMN IMRAD BODY (Uses backend imrad_structured across ALL 4 sections!)
    // ══════════════════════════════════════════════════════════════════════════

    const rawR = paper.results ?? ''
    const rawD = paper.discussion ?? ''
    const imrad = paper.imrad_structured

    let isRadCombined = !!(rawR && rawD && rawR.trim() === rawD.trim())
    if (!isRadCombined && imrad) {
      const rBlocks = imrad.results ?? []
      const dBlocks = imrad.discussion ?? []
      if (rBlocks.length > 0 && dBlocks.length > 0) {
        const rKey = rBlocks.map((b) => b.text).join('|')
        const dKey = dBlocks.map((b) => b.text).join('|')
        if (rKey === dKey || rKey.endsWith(dKey) || dKey.endsWith(rKey)) isRadCombined = true
      }
      if (!isRadCombined && rBlocks.length > 0 && dBlocks.length === 0 && !rawD) isRadCombined = true
    }

    const sectionSpecs: Array<{
      roman: string
      label: string
      key: 'introduction' | 'methods' | 'results' | 'discussion'
      blocks: ImradBlock[]
      fallbackRaw?: string | null
    }> = [
      {
        roman: 'I',
        label: 'INTRODUCTION',
        key: 'introduction',
        blocks: normalizeBlocks(imrad?.introduction ?? []),
        fallbackRaw: paper.introduction,
      },
      {
        roman: 'II',
        label: 'METHODOLOGY',
        key: 'methods',
        blocks: normalizeBlocks(imrad?.methods ?? []),
        fallbackRaw: paper.methods,
      },
      {
        roman: 'III',
        label: isRadCombined ? 'RESULTS AND DISCUSSION' : 'RESULTS',
        key: 'results',
        blocks: normalizeBlocks(imrad?.results ?? []),
        fallbackRaw: paper.results,
      },
    ]

    if (!isRadCombined && ((imrad?.discussion?.length ?? 0) > 0 || (paper.discussion && paper.discussion.trim()))) {
      sectionSpecs.push({
        roman: 'IV',
        label: 'DISCUSSION AND CONCLUSION',
        key: 'discussion',
        blocks: normalizeBlocks(imrad?.discussion ?? []),
        fallbackRaw: paper.discussion,
      })
    }

    for (const sec of sectionSpecs) {
      const hasBlocks = sec.blocks.length > 0
      const hasRaw = !!(sec.fallbackRaw && sec.fallbackRaw.trim())
      if (!hasBlocks && !hasRaw) continue

      addSectionHeading(`${sec.roman}.  ${sec.label}`)

      let subIdx = 0

      if (hasBlocks) {
        for (const block of sec.blocks) {
          if (block.type === 'subheading') {
            subIdx += 1
            const letter = subIdx <= 26 ? `${String.fromCharCode(64 + subIdx)}. ` : ''
            addSubheading(`${letter}${block.text}`)
          } else if (block.type === 'text') {
            addText(block.text, 9.8, STYLE_NORMAL, 'justify', 0, 5, true, COLOR_INK, 14)
          } else if (block.type === 'table-label') {
            addText(block.text, 8.5, STYLE_ITALIC, 'center', 4, 4, true, COLOR_MUTED, 0)
          } else if (block.type === 'table-image') {
            try {
              const imgData = block.text.startsWith('data:image/')
                ? block.text
                : await this.getImageData(block.text)
              const fmt = detectImageFormat(imgData)
              const props = doc.getImageProperties(imgData)

              const maxImgH = (A4_HEIGHT - MARGIN_TOP - MARGIN_BOTTOM) * 0.45
              let drawW = COLUMN_WIDTH
              let drawH = (props.height * drawW) / Math.max(props.width, 1)
              if (drawH > maxImgH) {
                drawH = maxImgH
                drawW = (props.width * drawH) / Math.max(props.height, 1)
              }

              advanceColumnOrPage(true, drawH + 14)
              const drawX = colX(currentColumn) + (COLUMN_WIDTH - drawW) / 2

              doc.setDrawColor(...COLOR_RULE)
              doc.setLineWidth(0.4)
              doc.rect(drawX - 1, y - 1, drawW + 2, drawH + 2)
              doc.addImage(imgData, fmt, drawX, y, drawW, drawH)
              y += drawH + 10
            } catch (err) {
              console.warn('PDF export skipped image:', err)
            }
          }
        }
      } else if (hasRaw) {
        const cleaned = stripMarkers(sec.fallbackRaw as string)
        for (const para of cleaned.split(/\n\n+/).filter(Boolean)) {
          addText(para, 9.8, STYLE_NORMAL, 'justify', 0, 5, true, COLOR_INK, 14)
        }
      }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // REFERENCES — Full-Width APA Hanging Indent
    // ══════════════════════════════════════════════════════════════════════════
    if (paper.references && paper.references.trim()) {
      doc.addPage()
      y = MARGIN_TOP
      currentColumn = 0
      columnTopY = MARGIN_TOP

      doc.setFont(FONT_SERIF, STYLE_BOLD)
      doc.setFontSize(12)
      doc.setTextColor(...COLOR_EMERALD_DK)
      doc.text('REFERENCES', MARGIN_X, y + 12)
      y += 18
      doc.setDrawColor(...COLOR_EMERALD)
      doc.setLineWidth(1.0)
      doc.line(MARGIN_X, y, A4_WIDTH - MARGIN_X, y)
      y += 14

      const HANGING_INDENT = 28
      const refs = paper.references.split(/\n\n+/).map((r) => sanitizeForPdf(r.trim())).filter(Boolean)

      for (const ref of refs) {
        doc.setFont(FONT_SERIF, STYLE_NORMAL)
        doc.setFontSize(9.5)
        doc.setTextColor(...COLOR_INK)

        // Wrap first line at full width, continuation lines at (CONTENT_WIDTH - HANGING_INDENT)
        const firstRes = doc.splitTextToSize(ref, CONTENT_WIDTH)
        const firstArr = Array.isArray(firstRes) ? firstRes : [String(firstRes)]
        const firstLine = String(firstArr[0] ?? '')
        const restIdx = ref.indexOf(firstLine) + firstLine.length
        const restStr = ref.slice(restIdx).trimStart()
        const restRes = restStr ? doc.splitTextToSize(restStr, CONTENT_WIDTH - HANGING_INDENT) : []
        const restArr = Array.isArray(restRes) ? restRes : [String(restRes)]
        const refLines = [firstLine, ...restArr.map(String)].filter(Boolean)

        const refLineH = 9.5 * 1.45
        for (let i = 0; i < refLines.length; i++) {
          if (y + refLineH > A4_HEIGHT - MARGIN_BOTTOM) {
            doc.addPage()
            y = MARGIN_TOP
            doc.setFont(FONT_SERIF, STYLE_NORMAL)
            doc.setFontSize(9.5)
            doc.setTextColor(...COLOR_INK)
          }
          const x = i === 0 ? MARGIN_X : MARGIN_X + HANGING_INDENT
          const w = i === 0 ? CONTENT_WIDTH : CONTENT_WIDTH - HANGING_INDENT
          drawSegmentedLine((refLines[i] ?? '').trim(), x, y + 9.5, 'left', w, STYLE_NORMAL)
          y += refLineH
        }
        y += 6
      }
    }

    // ══════════════════════════════════════════════════════════════════════════
    // FINAL PASS — Running Headers (Pages 2+) & Footers (All Pages)
    // ══════════════════════════════════════════════════════════════════════════
    const pageCount = doc.getNumberOfPages()
    const shortTitle =
      paper.title.length > 72 ? sanitizeForPdf(paper.title.substring(0, 72)) + '...' : sanitizeForPdf(paper.title)

    for (let p = 1; p <= pageCount; p++) {
      doc.setPage(p)

      // Running header on pages 2+
      if (p > 1) {
        doc.setFont(FONT_SERIF, STYLE_ITALIC)
        doc.setFontSize(8)
        doc.setTextColor(...COLOR_MUTED)
        doc.text(shortTitle, MARGIN_X, 34)
        doc.text('LUMIA IMRAD Archive', A4_WIDTH - MARGIN_X, 34, { align: 'right' })
        doc.setDrawColor(...COLOR_RULE)
        doc.setLineWidth(0.5)
        doc.line(MARGIN_X, 40, A4_WIDTH - MARGIN_X, 40)
      }

      // Footer hairline & page numbers
      const footerRuleY = A4_HEIGHT - 40
      const footerTextY = A4_HEIGHT - 28
      doc.setDrawColor(...COLOR_RULE)
      doc.setLineWidth(0.5)
      doc.line(MARGIN_X, footerRuleY, A4_WIDTH - MARGIN_X, footerRuleY)

      doc.setFont(FONT_SERIF, STYLE_ITALIC)
      doc.setFontSize(8)
      doc.setTextColor(...COLOR_MUTED)
      doc.text(
        `Exported from LUMIA Academic Research Archive  |  ${paper.year || ''}`,
        MARGIN_X,
        footerTextY,
      )
      doc.text(`Page ${p} of ${pageCount}`, A4_WIDTH - MARGIN_X, footerTextY, { align: 'right' })
    }

    // Trigger download
    const slug = (paper.title || 'manuscript')
      .substring(0, 36)
      .replace(/[^a-z0-9]+/gi, '_')
      .replace(/^_+|_+$/g, '')
      .toLowerCase()
    doc.save(`${slug}_IMRAD.pdf`)
  },

  async getImageData(url: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const img = new Image()
      img.crossOrigin = 'Anonymous'
      img.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = img.width
        canvas.height = img.height
        const ctx = canvas.getContext('2d')
        if (ctx) {
          ctx.drawImage(img, 0, 0)
          resolve(canvas.toDataURL('image/jpeg', 0.9))
        } else {
          reject(new Error('Failed to get 2D context'))
        }
      }
      img.onerror = (e) => reject(e)
      img.src = url
    })
  },
}
