function escapeCsvValue(value: string | number | null | undefined) {
  let text = value === null || value === undefined ? "" : String(value)
  if (/^[=+@]/.test(text) || /^-(?!\d+(?:\.\d+)?$)/.test(text) || /^[\t\r]/.test(text)) {
    text = `'${text}`
  }
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

export function exportCsv(
  fileName: string,
  headers: readonly string[],
  rows: readonly (readonly (string | number | null | undefined)[])[]
) {
  const content = [headers, ...rows]
    .map((row) => row.map(escapeCsvValue).join(","))
    .join("\r\n")
  const blob = new Blob([`\uFEFF${content}`], { type: "text/csv;charset=utf-8" })
  const objectUrl = URL.createObjectURL(blob)
  const anchor = document.createElement("a")
  anchor.href = objectUrl
  anchor.download = fileName
  anchor.click()
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000)
}
