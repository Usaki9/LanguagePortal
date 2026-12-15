const prices = {
  en: [500, 550, 650],
  zh: [700, 760, 820],
  it: [650, 720, 800],
  es: [600, 700, 780]
}
const terms = [
  'Выгодный — самая низкая цена, без отмен и переносов.',
  'Комфортный — можно отменять уроки.',
  'Усиленный — избранные преподаватели и сопровождение методиста.'
]
const course = document.querySelector('#course')
const plan = document.querySelector('#plan')
const count = document.querySelector('#count')

function calculate() {
  const price = prices[course.value][plan.selectedIndex]
  const total = (price * count.value).toLocaleString('ru-RU')
  document.querySelector('#terms').textContent = terms[plan.selectedIndex]
  document.querySelector('output').textContent =
    price + ' ₽ × ' + count.value + ' = ' + total + ' ₽'
}

document.querySelector('#calculator').onchange = calculate
calculate()

document.querySelectorAll('.photos button').forEach(button => {
  button.onclick = function () {
    const photo = button.closest('article').querySelector('img')
    photo.src = button.querySelector('img').src
    photo.alt = button.getAttribute('aria-label')
  }
})
