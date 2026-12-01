// 计算配色对比度，供界面 token 校验（WCAG 2.x）。
function toRgb(hex) {
  const value = hex.replace('#', '')
  return [0, 2, 4].map((index) => parseInt(value.slice(index, index + 2), 16) / 255)
}

function luminance(hex) {
  const [r, g, b] = toRgb(hex).map((channel) =>
    channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  )
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a, b) {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (high + 0.05) / (low + 0.05)
}

const light = {
  bg: '#F2F2F4',
  card: '#FFFFFF',
  text: '#1D1D1F',
  secondary: '#6E6E73',
  tertiary: '#86868B',
  accent: '#0066CC',
  comment: '#6E6E73',
  live: '#1A7F37',
  primaryBg: '#1D1D1F',
  primaryText: '#FFFFFF',
  chipBg: '#E8E8EC',
  chipText: '#4A4A4F'
}

const dark = {
  bg: '#1C1C1E',
  card: '#242426',
  text: '#F2F2F7',
  secondary: '#A1A1A6',
  tertiary: '#8E8E93',
  accent: '#6CB2FF',
  comment: '#A1A1A6',
  live: '#3DD68C',
  primaryBg: '#F2F2F7',
  primaryText: '#1D1D1F',
  chipBg: '#2E2E31',
  chipText: '#B8B8BE'
}

const cases = [
  ['正文 / 卡片', 'text', 'card'],
  ['正文 / 窗口', 'text', 'bg'],
  ['次要 / 卡片', 'secondary', 'card'],
  ['次要 / 窗口', 'secondary', 'bg'],
  ['三级 / 卡片', 'tertiary', 'card'],
  ['强调 / 卡片', 'accent', 'card'],
  ['注释 / 卡片', 'comment', 'card'],
  ['使用中 / 卡片', 'live', 'card'],
  ['主按钮文字', 'primaryText', 'primaryBg'],
  ['路径 chip', 'chipText', 'chipBg']
]

for (const [label, palette] of [['浅色', light], ['深色', dark]]) {
  console.log(`— ${label} —`)
  for (const [name, fgKey, bgKey] of cases) {
    const value = ratio(palette[fgKey], palette[bgKey])
    console.log(`${name.padEnd(14)} ${palette[fgKey]} on ${palette[bgKey]} = ${value.toFixed(2)}:1`)
  }
}
