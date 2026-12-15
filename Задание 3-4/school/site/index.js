const reviews = document.querySelectorAll('blockquote')
const buttons = document.querySelectorAll('.controls button')
let current = 0

function move(step) {
  reviews[current].hidden = true
  current = (current + step + reviews.length) % reviews.length
  reviews[current].hidden = false
  document.querySelector('#counter').textContent = (current + 1) + ' / ' + reviews.length
}

buttons[0].onclick = () => move(-1)
buttons[1].onclick = () => move(1)
