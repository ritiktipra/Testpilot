(async function () {
  const list = document.getElementById('list');
  const empty = document.getElementById('empty');
  const data = await (await fetch('/api/messages')).json();
  if (!data.length) empty.classList.remove('hidden');
  data.forEach((m) => {
    const li = document.createElement('li');
    li.setAttribute('data-testid', 'message-item');
    if (window.FG_MODE === 'buggy') {
      // BUG-08 (stored XSS): message rendered as HTML in buggy mode
      li.innerHTML = '<strong>' + m.name + '</strong>: ' + m.message;
    } else {
      const s = document.createElement('strong');
      s.textContent = m.name;
      li.append(s, ': ' + m.message);
    }
    list.appendChild(li);
  });
})();
