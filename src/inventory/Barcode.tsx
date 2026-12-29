// Draws a real, scannable EAN-13 barcode.
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
const R = L.map((code) => [...code].map((bit) => (bit === '1' ? '0' : '1')).join(''))
const G = R.map((code) => [...code].reverse().join(''))
const PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']

function modules(code: string) {
  const digits = [...code].map(Number)
  const left = digits.slice(1, 7).map((d, i) => (PARITY[digits[0]][i] === 'L' ? L[d] : G[d]))
  const right = digits.slice(7).map((d) => R[d])
  return `101${left.join('')}01010${right.join('')}101`
}

export default function Barcode({ code }: { code: string }) {
  const bars = [...modules(code).matchAll(/1+/g)]
  return (
    <svg className="barcode" viewBox="0 0 95 34" preserveAspectRatio="none" role="img" aria-label={`Barcode ${code}`}>
      {bars.map((bar) => <rect key={bar.index} x={bar.index} width={bar[0].length} height="34" />)}
    </svg>
  )
}
