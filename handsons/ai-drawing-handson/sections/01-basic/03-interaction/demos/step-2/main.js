const incrementButton = document.getElementById('incrementButton');
const decrementButton = document.getElementById('decrementButton');
const countDisplay = document.getElementById('count');

let count = 0;

incrementButton.addEventListener('click', () => {
  count++;
  countDisplay.textContent = count;
});

decrementButton.addEventListener('click', () => {
  count--;
  countDisplay.textContent = count;
});
