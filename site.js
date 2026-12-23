'use strict';
const $ = s => document.querySelector(s);
const all = s => Array.from(document.querySelectorAll(s));
const sales = 'sales@packhorseaviationsupply.com';
let zh = false;
const t = (en, cn) => zh ? cn : en;
const productInfo = [
  [
    ['Bolts, nuts, washers, rivets, and other standard fasteners.', '螺栓、螺母、垫圈、铆钉及其他标准紧固件。'],
    ['Send the full part number, including any dash number or finish suffix, plus the quantity needed for each size.', '请提供完整件号，包括尺寸和表面处理后缀，并列出每种规格所需的数量。']
  ],
  [
    ['Bearings, bushings, fittings, and other mechanical components.', '轴承、衬套、接头及其他机械部件。'],
    ['Include the manufacturer, exact part number, required condition, and any limits on substitutions.', '请注明制造商、完整件号、所需货况和对替代件的限制。']
  ],
  [
    ['Connectors, contacts, switches, lamps, and related electrical accessories.', '连接器、触点、开关、灯具和相关电气附件。'],
    ['Include the manufacturer part number and revision, if applicable. List any required documentation in your request.', '请提供制造商件号、适用的版本号，以及所需的随附文件。']
  ],
  [
    ['O-rings, gaskets, seals, filters, and other routine replacement items.', 'O 形圈、垫片、密封件、滤芯及其他定期更换的耗材。'],
    ['Please include the part number, unit or pack size, and any shelf-life or lot documentation requirements.', '请注明件号、计量单位或包装规格，以及保质期和批次文件要求。']
  ]
];

// Navigation
const toggle = $('#toggle'), nav = $('#nav'), lang = $('#switch'), languages = $('#languages');
function navigation(open) {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  $('#toggle use').setAttribute('href', open ? '#close' : '#menu');
}
function languageMenu(open) {
  languages.hidden = !open;
  lang.setAttribute('aria-expanded', String(open));
}
toggle.onclick = () => { languageMenu(false); navigation(!nav.classList.contains('open')); };
lang.onclick = () => { navigation(false); languageMenu(languages.hidden); };
document.addEventListener('click', e => {
  if (!e.target.closest('.lang')) languageMenu(false);
  if (!e.target.closest('#toggle')) navigation(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  if (!languages.hidden) { languageMenu(false); lang.focus(); }
  if (nav.classList.contains('open')) { navigation(false); toggle.focus(); }
});
const tabs = all('#nav a');
function updateNav() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const current = atEnd ? tabs.at(-1) : tabs.filter(a => $(a.hash).getBoundingClientRect().top <= $('#mast').offsetHeight + 74).at(-1) || tabs[0];
  for (const a of tabs) {
    a.classList.toggle('active', a === current);
    if (a === current) a.setAttribute('aria-current', 'location');
    else a.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateNav, {passive:true});
window.addEventListener('resize', () => { if (innerWidth > 990) navigation(false); updateNav(); });
updateNav();

// Manually controlled, with no autoplay.
let slide = 0;
const panels = all('.slide'), indicators = all('.indicators button'), photos = all('.cover');
function changeSlide(n) {
  slide = (n + panels.length) % panels.length;
  panels.forEach((panel, i) => {
    panel.hidden = i !== slide;
    indicators[i].setAttribute('aria-pressed', String(i === slide));
    photos[i].classList.toggle('live', i === slide);
  });
  const explore = $('#explore');
  explore.href = ['#products', '#services', '#contact'][slide];
  explore.textContent = t(['Explore Products','Our Services','Contact Us'][slide],['浏览产品','采购服务','联系我们'][slide]);
}
indicators.forEach((el,i) => el.onclick = () => changeSlide(i));
$('#forward').onclick = () => changeSlide(slide + 1);
$('#back').onclick = () => changeSlide(slide - 1);
let start = null;
$('.hero').addEventListener('touchstart', e => {
  start = e.touches.length === 1 ? e.touches[0] : null;
}, {passive:true});
$('.hero').addEventListener('touchend', e => {
  if (!start) return;
  const dx = e.changedTouches[0].clientX - start.clientX;
  const dy = e.changedTouches[0].clientY - start.clientY;
  if (Math.abs(dx)>55 && Math.abs(dx) > Math.abs(dy)*1.5) changeSlide(slide + (dx < 0 ? 1 : -1));
  start = null;
}, {passive:true});

// The language preference is optional, and stored only on this device.
const translated = all('[data-zh]').map(el => ({ el, english:el.textContent }));
const serviceImg = $('.feature img'), imgDescription = serviceImg.alt;
function setLanguage(value) {
  zh = value === 'zh';
  document.documentElement.lang = t('en','zh-Hans');
  document.title = t('Packhorse Aviation Supply | Civil Aircraft Parts & Consumables','Packhorse Aviation Supply | 民用航空零件与维修耗材');
  translated.forEach(({el,english}) => el.textContent = t(english, el.dataset.zh));
  serviceImg.alt = t(imgDescription,serviceImg.dataset.alt);
  $('#language').textContent = t('EN','中文');
  all('[data-lang]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.lang === value)));
  $('#copy-note').textContent = '';
  changeSlide(slide);
  languageMenu(false);
  updateNav();
}
all('[data-lang]').forEach(button => button.onclick = () => {
  setLanguage(button.dataset.lang);
  try { localStorage.setItem('packhorseLocale',button.dataset.lang); } catch {}
  lang.focus();
});
try { if(localStorage.getItem('packhorseLocale') === 'zh') setLanguage('zh'); } catch {}

// Product details
const categories = all('.category');
const detail = $('#product');
function openDialog(node) {
  node.showModal();
  node.scrollTop = 0;
}
all('.dismiss').forEach(button => button.onclick = () => button.closest('dialog').close());
all('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
}));
$('#privacy').onclick = () => openDialog($('#privacy-info'));
categories.forEach((button,i) => button.onclick = () => {
  $('#product-name').textContent = button.querySelector('span').textContent;
  $('#product-image').src = button.querySelector('img').src;
  $('#examples').textContent = t(...productInfo[i][0]);
  $('#requirements').textContent = t(...productInfo[i][1]);
  const subject = t('Parts inquiry - ', '航材询价 - ') + $('#product-name').textContent;
  $('#product-mail').href = 'mailto:' + sales + '?subject=' + encodeURIComponent(subject);
  openDialog(detail);
});


// Direct mail links also work without JavaScript. Webmail users can copy the address.
$('#copy-sales').onclick = async () => {
  const status = $('#copy-note');
  try {
    await navigator.clipboard.writeText(sales);
    status.textContent = t('Copied', '已复制');
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents($('#sales-address'));
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = t('Select Copy on your device.', '请使用设备的复制功能。');
  }
};
$('#year').textContent = Math.max(2026, new Date().getFullYear());
