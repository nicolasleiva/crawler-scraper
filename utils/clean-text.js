import jsdom from 'jsdom'

export function cleanHTML(htmlString) {
  const { JSDOM } = jsdom
  const dom = new JSDOM(htmlString)
  const body = dom.window.document.body
  let textContent = ''

  function recurse(node) {
    for (let i = 0; i < node.childNodes.length; i++) {
      const childNode = node.childNodes[i]

      if (childNode.nodeType === dom.window.Node.TEXT_NODE) {
        textContent += childNode.textContent.replaceAll('’', "'")
      } else if (
        childNode.nodeType === dom.window.Node.ELEMENT_NODE &&
        childNode.nodeName !== 'SCRIPT' &&
        childNode.nodeName !== 'STYLE'
      ) {
        recurse(childNode)
      }
    }
  }

  recurse(body)

  return textContent
}
