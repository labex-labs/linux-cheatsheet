export function initFooter(root: Document) {
  // The full directory stays available without JavaScript and at desktop widths.
  for (const button of root.querySelectorAll<HTMLButtonElement>('.footer-columns button')) {
    button.hidden = false
    button.setAttribute('aria-expanded', 'false')
    button.addEventListener('click', () => {
      button.setAttribute('aria-expanded', String(button.getAttribute('aria-expanded') !== 'true'))
    })
  }
}
