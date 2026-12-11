(() => {
  const level = document.currentScript.dataset.level;
  const keys = {
    easel: ['reis-garden.pond-drawing.v1', 'pond-heart.v1'],
    butterfly: ['reis.pollination.v1'],
  };
  const cloverKey = 'reis.clovers.v1';
  const places = ['piano', 'easel', 'mowing'];
  const all = level === 'garden';
  const button = document.querySelector('#meadow > .garden-reset') || document.createElement('button');
  button.type = 'button';
  button.textContent = all ? '重置全部' : '重置本关';
  button.className = level === 'piano' ? 'garden-reset piano-reset' : 'garden-reset';
  if (!button.isConnected) (all ? document.querySelector('#vista') : document.body).append(button);
  button.onclick = () => {
    const message = all ? '清除所有关卡的进度、画作和四叶草记录，重新体验花园？'
      : level === 'easel' ? '清除这幅画、画板手记解锁和本关四叶草记录？' : '清除本关进度，重新体验这一关？';
    const dialog = document.createElement('dialog');
    dialog.className = 'reset-confirm';
    const text = document.createElement('p');
    text.textContent = message;
    dialog.setAttribute('aria-label', button.textContent);
    const cancel = document.createElement('button');
    cancel.textContent = '取消';
    const confirm = document.createElement('button');
    confirm.textContent = '确认重置';
    cancel.onclick = () => dialog.close();
    confirm.onclick = () => { dialog.close(); reset(); };
    dialog.onclose = () => { dialog.remove(); button.focus(); };
    dialog.append(text, cancel, confirm);
    document.body.append(dialog);
    dialog.showModal();
    cancel.focus();
  };
  function reset() {
    if (level === 'easel') window.dispatchEvent(new Event('easel-reset'));
    for (const key of all ? Object.values(keys).flat() : keys[level] || []) localStorage.removeItem(key);
    if (all) localStorage.removeItem(cloverKey);
    else if (places.includes(level) && localStorage.getItem(cloverKey)) {
      const state = JSON.parse(localStorage.getItem(cloverKey));
      const leaf = state.leaves[places.indexOf(level)];
      leaf.found = false;
      leaf.right = false;
      leaf.where = Math.floor(Math.random() * 3);
      state.bloomDismissed = false;
      localStorage.setItem(cloverKey, JSON.stringify(state));
    }
    location.reload();
  };
})();
