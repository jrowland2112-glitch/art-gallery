function scaleTriptych(root, variant) {
  const [width, height] = variant.size.split('x').map(Number);
  const framed = variant.finish === 'Framed';
  const frame = framed ? 0.5625 : 0;
  const mat = framed ? (width === 12 ? 1.5 : 2) : 0;
  const outerWidth = width + 2 * frame;
  const outerHeight = height + 2 * frame;
  const gap = 4;
  root.style.setProperty('--set-width', String(outerWidth * 3 + gap * 2));
  root.style.setProperty('--gap-inches', String(gap));
  root.style.setProperty('--print-aspect', outerWidth + ' / ' + outerHeight);
  root.style.setProperty('--rim', (frame / outerWidth * 100) + '%');
  root.style.setProperty('--mat', (mat / outerWidth * 100) + '%');
  root.style.setProperty('--frame-ratio', String(frame / (outerWidth - 2 * (frame + mat))));
}

function initTriptych(root) {
  if (root.dataset.ready) return;
  root.dataset.ready = 'true';
  const variants = JSON.parse(root.querySelector('[data-variants]').textContent);
  const form = root.querySelector('form');
  const size = root.querySelector('[data-size]');
  const buttons = [...root.querySelectorAll('[data-finish]')];
  const submit = form.querySelector('[type="submit"]');
  const id = form.querySelector('[name="id"]');
  let chosen = variants.find(v => v.id === id.value && v.id) || variants.find(v => v.finish === 'Gallery Wrap' && v.size === '24x36');

  function select(finish, preferredSize) {
    const choices = variants.filter(v => v.finish === finish && v.discounted);
    const selected = choices.find(v => v.size === preferredSize) || choices.find(v => v.available) || choices[0];
    if (!selected) return;
    chosen = selected;
    root.dataset.presentation = finish.startsWith('Paper') ? 'paper' : finish;
    scaleTriptych(root, chosen);
    if (root.dataset.presentation === 'paper' && root.querySelector('[data-enlarge] .boardroom')) {
      root.querySelector('.triptych__thumbs button').click();
    }
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.finish === finish));
      button.disabled = !variants.some(v => v.finish === button.dataset.finish && v.discounted);
    });
    size.replaceChildren(...choices.map(v => {
      const option = new Option(v.size.replace('x', ' × ') + ' in.', v.size);
      option.disabled = !v.available;
      return option;
    }));
    size.value = chosen.size;
    id.value = chosen.id;
    root.querySelector('[data-current]').textContent = chosen.price;
    root.querySelector('[data-original]').textContent = chosen.original;
    root.querySelector('[data-finish-detail]').textContent = finish.startsWith('Paper') ? 'Unframed' : 'Ready to hang';
    submit.disabled = !chosen.id || !chosen.available;
    if (chosen.id) submit.textContent = chosen.available ? 'Add collection to cart' : 'Sold out';
  }
  if (chosen) select(chosen.finish, chosen.size);
  buttons.forEach(button => button.addEventListener('click', () => select(button.dataset.finish, size.value)));
  size.addEventListener('change', () => select(chosen.finish, size.value));
  const thumbs = root.querySelectorAll('.triptych__thumbs button');
  const enlarge = root.querySelector('[data-enlarge]');
  const viewer = root.querySelector('[data-viewer]');
  thumbs.forEach(button => button.addEventListener('click', () => {
    thumbs.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    enlarge.querySelector('.triptych__scene').replaceWith(button.firstElementChild.cloneNode(true));
  }));
  enlarge.addEventListener('click', () => {
    viewer.querySelector('.product-lightbox__image-wrap').replaceChildren(enlarge.firstElementChild.cloneNode(true));
    viewer.showModal();
  });
  viewer.querySelector('[data-close]').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (!event.target.closest('.triptych__scene')) viewer.close();
  });
  root.querySelector('[data-guide]').addEventListener('click', () => {
    const guide = root.querySelector('[data-finish-guide]');
    guide.open = true;
    guide.querySelector('summary').focus();
    guide.scrollIntoView({block: 'center'});
  });
  const share = root.querySelector('[data-share]');
  if (navigator.share) share.addEventListener('click', event => {
    event.preventDefault();
    navigator.share({title: 'Chromatic Symphony – The Triptych Collection', url: location.origin + '/products/chromatic-symphony'}).catch(error => {
      if (error.name !== 'AbortError') location.href = share.href;
    });
  });
}
document.querySelectorAll('[data-triptych]').forEach(initTriptych);
document.addEventListener('shopify:section:load', event => event.target.querySelectorAll('[data-triptych]').forEach(initTriptych));
