const form = document.querySelector('form')
const message = document.querySelector('#message')

function showError(event) {
  event.preventDefault()
  const errors = {
    name: 'Введите ФИО кириллицей, без цифр и знаков.',
    phone: 'Введите все 10 цифр после +7.',
    email: 'Введите адрес почты, например ivan@example.ru.',
    course: 'Выберите курс.',
    consent: 'Подтвердите согласие на обработку данных.'
  }
  if (event.target === form.querySelector(':invalid')) {

    event.target.focus()
    message.textContent = errors[event.target.name]
  }
}

form.addEventListener('invalid', showError, true)

form.oninput = function () {
  message.textContent = ''
}

const result = location.search
if (result === '?ok') message.textContent = 'Заявка сохранена!'
if (result === '?error') message.textContent = 'Проверьте данные и повторите запись.'

const phone = form.elements.phone

const mask = '+7(XXX)-XXX-XX-XX'
const slots = [3, 4, 5, 8, 9, 10, 12, 13, 15, 16]
let number = mask.split('')

function moveCursor(position) {
  const empty = number.indexOf('X')
  const next = slots.find(i => i >= position) ?? mask.length
  const cursor = empty < 0 ? next : Math.min(empty, next)
  phone.setSelectionRange(cursor, cursor)
}

function editPhone(text, action) {
  let start = phone.selectionStart
  const end = phone.selectionEnd
  let digits = text.replace(/\D/g, '')

  if (digits.length === 11 && /^[78]/.test(digits)) digits = digits.slice(1)
  if (digits.length > 10) {
    message.textContent = 'Проверьте номер. После +7 должно быть 10 цифр.'
    return
  }
  if (digits.length === 10) start = 0
  if (!digits && !action.startsWith('delete')) return

  if (start === end && action === 'deleteContentBackward') {
    const previous = slots.filter(i => i < start).pop()
    if (previous === undefined) return
    start = previous
  }

  for (const i of slots) {
    if (i >= start && i < end) number[i] = 'X'
  }
  if (start === end && action === 'deleteContentForward') {
    const next = slots.find(i => i >= start)
    if (next !== undefined) number[next] = 'X'
  }

  for (const digit of digits) {
    const i = slots.find(i => i >= start)
    if (i === undefined) break
    number[i] = digit
    start = i + 1
  }

  message.textContent = ''
  phone.value = number.join('')
  moveCursor(start)
}

phone.onfocus = () => moveCursor(mask.length)
phone.onclick = function () {
  if (phone.selectionStart === phone.selectionEnd) moveCursor(phone.selectionStart)
}

let pendingEdit

phone.onbeforeinput = function (event) {
  if (!event.cancelable) {
    pendingEdit = [phone.selectionStart, phone.selectionEnd]
    return
  }
  event.preventDefault()
  editPhone(event.data || '', event.inputType)
}

phone.onpaste = function (event) {
  event.preventDefault()
  editPhone(event.clipboardData.getData('text'), 'paste')
}

phone.oninput = function (event) {
  const value = phone.value
  if (pendingEdit && (event.data || event.inputType.startsWith("delete"))) {
    phone.value = number.join("")
    phone.setSelectionRange(...pendingEdit)
    pendingEdit = null
    editPhone(event.data || "", event.inputType)
    return
  }
  pendingEdit = null
  phone.value = number.join('')
  moveCursor(mask.length)
  editPhone(value, 'autofill')
}
