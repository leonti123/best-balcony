/* Тексты, фото и ссылки страницы из режима мастера. Запускается до app.js, пока динамические блоки пусты. */
const staticFields = {texts: [], photos: [], links: []};
(() => {
  const data = window.SITE_DATA, skip = 'svg,script,option,select,textarea,.burger,#master-open,#bacap,#bath,#verd,#sgrid,#flt,#ogrid,#gtabs,#gdesc,#gcap,#mtabs,#mgrid,#rgrid,#fl,.rate,#cres,#form [type="submit"]';
  const regions = document.querySelectorAll('header.top,main > section,footer');
  for (const [index, region] of [...regions].entries()) {
    const title = region.querySelector('h1,h2')?.textContent.trim() || (region.matches('header') ? 'Шапка' : 'Подвал');
    const prefix = 'section-' + index, walker = document.createTreeWalker(region, NodeFilter.SHOW_TEXT);
    let node, i = 0;
    while ((node = walker.nextNode())) {
      if (!node.textContent.trim() || node.parentElement.closest(skip)) continue;
      const key = prefix + '-' + i++;
      if (Object.hasOwn(data.texts, key)) node.textContent = data.texts[key];
      staticFields.texts.push({key, title, value: node.textContent});
    }
    for (const [j, img] of [...region.querySelectorAll('img[src]:not(#gimg)')].entries()) {
      const key = prefix + '-' + j;
      if (data.photos[key]) img.setAttribute('src', data.photos[key]);
      staticFields.photos.push({key, title, label: img.alt, value: img.getAttribute('src')});
    }
    for (const [j, link] of [...region.querySelectorAll('a[href]:not([href^="#"]):not([href$=".html"])')].entries()) {
      const key = prefix + '-' + j, url = data.links[key];
      if (url && /^(https?:\/\/|tel:|mailto:)/i.test(url)) link.href = url;
      staticFields.links.push({key, title, label: link.textContent.trim() || link.querySelector('img')?.alt || link.getAttribute('href'), value: link.getAttribute('href')});
    }
  }
})();
