// Share the embedded studio's completed interactions with the gallery's site log.
const report = (result, ok = true) => {
  if (window.parent !== window) window.parent.postMessage({type: "art:interaction", result, ok}, location.origin)
}
const cloth = document.querySelector("#cloth")
document.querySelector("#fabric").title = "Choose a surface and print"
document.querySelector("#air").title = "Choose wind direction and speed"
window.addEventListener("error", event => report(event.message, false))
window.addEventListener("click", event => {
  const control = event.target.closest("button")
  if (control) report(control.id === "reset" ? document.querySelector("#status").textContent : control.title || control.textContent)
})
window.addEventListener("change", event => {
  if (event.target instanceof HTMLSelectElement) report(event.target.selectedOptions[0].textContent)
})
cloth.addEventListener("pointerup", () => {
  requestAnimationFrame(() => report(`Released cloth · ${cloth.dataset.cutEdges} splits`))
})

// The surrounding page cannot position its tooltip inside the studio iframe.
const bar = document.querySelector(".bar")
const tip = document.createElement("span")
tip.className = "gallery-tip"
tip.id = "cloth-tool-tip"
tip.setAttribute("role", "tooltip")
document.body.append(tip)
let owner
function hideTip() {
  owner?.removeAttribute("aria-describedby")
  tip.classList.remove("shown")
  owner = undefined
}
function showTip(control) {
  if (!control?.dataset.tip) return
  hideTip()
  owner = control
  const value = control.selectedOptions?.[0]?.text
  tip.textContent = value ? control.dataset.tip + " · " + value : control.dataset.tip
  control.setAttribute("aria-describedby", tip.id)
  const box = control.getBoundingClientRect()
  tip.style.left = Math.max(4, Math.min(innerWidth - tip.offsetWidth - 4, box.left + (box.width - tip.offsetWidth) / 2)) + "px"
  tip.style.top = Math.max(4, box.top - tip.offsetHeight - 6) + "px"
  tip.classList.add("shown")
}
for (const control of bar.querySelectorAll("button, select")) {
  control.dataset.tip = control.title
  control.removeAttribute("title")
}
bar.addEventListener("pointerover", e => { if (e.pointerType === "mouse") showTip(e.target.closest("button, select")) })
bar.addEventListener("pointerout", hideTip)
bar.addEventListener("focusin", e => { if (e.target.matches(":focus-visible")) showTip(e.target) })
bar.addEventListener("focusout", hideTip)
bar.addEventListener("click", hideTip)
