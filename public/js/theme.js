const toggle = document.querySelector('.theme-toggle');
const icon = document.querySelector('.theme-icon');
if (toggle && icon) {
  if (localStorage.getItem('theme') === 'light') document.body.classList.add('light-theme');
  const update = () => {
    const light = document.body.classList.contains('light-theme');
    toggle.setAttribute('aria-pressed', String(light));
    toggle.setAttribute('aria-label', light ? 'Ganti ke mode gelap' : 'Ganti ke mode terang');
    icon.textContent = light ? '☾' : '☼';
  };
  update();
  toggle.addEventListener('click', () => {
    document.body.classList.toggle('light-theme');
    localStorage.setItem('theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
    update();
  });
}

