/* Mobile WeChat/Desktop PWA Shell (auto-generated) */
(function () {
  const VN_LESSONS = [{"num": 6, "label": "第 06 课", "title": "餐厅点餐口味忌口与买单全流程", "slug": "lesson06.html", "orig": "第06课_餐厅点餐口味忌口与买单全流程.html"}, {"num": 5, "label": "第 05 课", "title": "时间钟点星期日期与预约", "slug": "lesson05.html", "orig": "第05课_时间钟点星期日期与预约.html"}, {"num": 4, "label": "第 04 课", "title": "打车指路与司机沟通实战", "slug": "lesson04.html", "orig": "第04课_打车指路与司机沟通实战.html"}, {"num": 3, "label": "第 03 课", "title": "数字变音铁律与越南盾报价", "slug": "lesson03.html", "orig": "第03课_数字变音铁律与越南盾报价.html"}, {"num": 2, "label": "第 02 课", "title": "音节结构与五大部件拆解", "slug": "lesson02.html", "orig": "第02课_音节结构与五大部件拆解.html"}, {"num": 1, "label": "第 01 课", "title": "字母发音与六声调", "slug": "lesson01.html", "orig": "第01课_字母发音与六声调.html"}];
  const VN_HAS_PDF = true;
  const VN_AUDIO_CACHE = 'vn-pwa-audio-v1';
  const VN_PUBLIC_PHRASES = "https://philmao073.github.io/vietnamese-hanoi-pwa/phrases.html";
  const VN_PUBLIC_HOME = "https://philmao073.github.io/vietnamese-hanoi-pwa/";

  // 1) iOS WebKit & WeChat slow playbackRate persistence fix
  const desc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'playbackRate');
  if (desc && desc.get && desc.set) {
    Object.defineProperty(HTMLMediaElement.prototype, 'playbackRate', {
      configurable: true,
      enumerable: desc.enumerable,
      get: function () { return desc.get.call(this); },
      set: function (val) {
        const num = Number(val);
        if (!Number.isNaN(num) && num > 0) {
          this._vnRate = num;
          this.defaultPlaybackRate = num;
          desc.set.call(this, num);
        }
      },
    });
  }
  const NativeAudio = window.Audio;
  function PatchedAudio(src) {
    const a = src === undefined ? new NativeAudio() : new NativeAudio(src);
    const enforce = function () {
      if (typeof a._vnRate === 'number' && a._vnRate > 0) {
        a.defaultPlaybackRate = a._vnRate;
        if (desc && desc.set) desc.set.call(a, a._vnRate);
      }
    };
    a.addEventListener('loadedmetadata', enforce);
    a.addEventListener('canplay', enforce);
    a.addEventListener('play', function () {
      enforce();
      if ('mediaSession' in navigator && typeof MediaMetadata !== 'undefined') {
        try {
          navigator.mediaSession.metadata = new MediaMetadata({
            title: document.title || '越南语随身学',
            artist: '北部标准河内音 (Giọng Bắc)',
            album: '越南语随身学 PWA',
          });
        } catch (e) {}
      }
    });
    return a;
  }
  PatchedAudio.prototype = NativeAudio.prototype;
  Object.setPrototypeOf(PatchedAudio, NativeAudio);
  window.Audio = PatchedAudio;

  // 2) Register Service Worker
  if ('serviceWorker' in navigator && /^https?:$/i.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(function () {});
    });
  }

  // 3) Install prompt capture (Android/Chrome/Edge)
  let deferredPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredPrompt = e;
    const btn = document.getElementById('vnInstallBtn');
    if (btn) btn.style.display = 'block';
  });

  function currentSlug() {
    const p = location.pathname.split('/').pop();
    if (!p) return 'index.html';
    return p;
  }

  function esc(s) {
    return String(s || '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  function showMiniToast(msg) {
    if (typeof window.toast === 'function') {
      window.toast(msg);
      return;
    }
    let t = document.getElementById('vnMiniToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'vnMiniToast';
      t.style.cssText = 'position:fixed;bottom:84px;left:50%;transform:translateX(-50%);background:#0f172a;color:#fff;padding:8px 14px;border-radius:8px;font-size:13px;z-index:1300;';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(window._vnMt);
    window._vnMt = setTimeout(function () { t.style.display = 'none'; }, 2400);
  }

  let manifestPromise = null;
  function loadManifest() {
    if (!manifestPromise) {
      manifestPromise = fetch('./audio_manifest.json?v=' + Date.now(), { cache: 'no-store' })
        .then(r => r.json())
        .catch(() => null);
    }
    return manifestPromise;
  }

  async function cacheAudioList(urls, onProgress, concurrency) {
    if (!('caches' in window) || !urls || !urls.length) return { ok: 0, total: 0 };
    const cache = await caches.open(VN_AUDIO_CACHE);
    const total = urls.length;
    let done = 0, idx = 0, ok = 0;
    async function worker() {
      while (idx < total) {
        const cur = urls[idx++];
        try {
          const hit = await cache.match(cur);
          if (hit) {
            ok++;
          } else {
            const resp = await fetch(cur);
            if (resp && resp.ok) {
              await cache.put(cur, resp.clone());
              ok++;
            }
          }
        } catch (e) {}
        done++;
        if (onProgress) onProgress(done, total, ok);
      }
    }
    const workers = [];
    const n = Math.min(concurrency || 6, total);
    for (let i = 0; i < n; i++) workers.push(worker());
    await Promise.all(workers);
    return { ok, total };
  }

  function ensureShellDom() {
    if (document.getElementById('vnTabBar')) return;
    if (document.querySelector('.dock')) document.body.classList.add('vn-has-dock');

    const slug = currentSlug();
    const isLesson = /^lesson\d+\.html$/.test(slug) || slug === 'index.html' || slug === 'guide.html';

    const bar = document.createElement('nav');
    bar.id = 'vnTabBar';
    bar.setAttribute('aria-label', '随身学习导航');
    bar.innerHTML = `
      <a class="vn-tab ${slug === 'phrases.html' ? 'active' : ''}" href="./phrases.html"><span class="vn-tab-ico">⭐</span><span>金句</span></a>
      <a class="vn-tab ${slug === 'chart.html' ? 'active' : ''}" href="./chart.html"><span class="vn-tab-ico">🔊</span><span>挂图</span></a>
      <button type="button" class="vn-tab ${isLesson ? 'active' : ''}" id="vnTabLessons"><span class="vn-tab-ico">📘</span><span>课程</span></button>
      <a class="vn-tab ${slug === 'book.html' ? 'active' : ''}" href="./book.html"><span class="vn-tab-ico">📖</span><span>全书</span></a>
      <button type="button" class="vn-tab" id="vnTabOffline"><span class="vn-tab-ico">📱</span><span>离线/桌面</span></button>
    `;
    document.body.appendChild(bar);

    const backdrop = document.createElement('div');
    backdrop.id = 'vnSheetBackdrop';
    backdrop.innerHTML = `<div id="vnSheet" role="dialog" aria-modal="true"></div>`;
    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeSheet();
    });
    document.body.appendChild(backdrop);

    document.getElementById('vnTabLessons').addEventListener('click', openLessonsSheet);
    document.getElementById('vnTabOffline').addEventListener('click', openOfflineSheet);
  }

  function closeSheet() {
    const bd = document.getElementById('vnSheetBackdrop');
    if (bd) bd.classList.remove('open');
  }

  function openSheet(title, bodyHtml) {
    const bd = document.getElementById('vnSheetBackdrop');
    const sh = document.getElementById('vnSheet');
    if (!bd || !sh) return;
    sh.innerHTML = `
      <div class="vn-sheet-head">
        <div class="vn-sheet-title">${title}</div>
        <button type="button" class="vn-sheet-close" id="vnSheetClose" aria-label="关闭">✕</button>
      </div>
      ${bodyHtml}
    `;
    document.getElementById('vnSheetClose').addEventListener('click', closeSheet);
    bd.classList.add('open');
  }

  function openLessonsSheet() {
    const slug = currentSlug();
    let html = VN_LESSONS.map((it, idx) => `
      <a class="vn-list-item ${slug === it.slug ? 'cur' : ''}" href="./${it.slug}">
        <div>
          <div>📘 ${esc(it.label)}：${esc(it.title)}</div>
          <div class="vn-list-sub">课后复盘 · 录音对比 · 盲听/Telex闯关</div>
        </div>
        ${idx === 0 ? '<span class="vn-badge new">最新</span>' : '<span class="vn-badge">进入</span>'}
      </a>
    `).join('');
    html += `
      <a class="vn-list-item ${slug === 'index.html' ? 'cur' : ''}" href="./index.html">
        <div><div>🏠 学习总目录</div><div class="vn-list-sub">全部课程、挂图与工具一站入口</div></div>
        <span class="vn-badge">目录</span>
      </a>
      <a class="vn-list-item ${slug === 'guide.html' ? 'cur' : ''}" href="./guide.html">
        <div><div>📖 90 天北部标准音自学全指南</div><div class="vn-list-sub">完整路线图、资源直链与时间表</div></div>
        <span class="vn-badge">指南</span>
      </a>
    `;
    if (VN_HAS_PDF) {
      html += `
        <a class="vn-list-item" href="./guide.pdf">
          <div><div>📄 90 天指南 PDF 打印版</div><div class="vn-list-sub">适合导出保存或打印</div></div>
          <span class="vn-badge">PDF</span>
        </a>
      `;
    }
    openSheet('📘 课程与学习目录', html);
  }

  async function openOfflineSheet() {
    const slug = currentSlug();
    const isBook = slug === 'book.html';
    const manifest = await loadManifest();
    const list = (manifest && manifest.pages && manifest.pages[slug]) ? manifest.pages[slug] : [];
    const copyUrl = slug === 'phrases.html' ? VN_PUBLIC_PHRASES : (location.href.startsWith('http') ? location.href : VN_PUBLIC_HOME);

    const cacheCard = isBook
      ? `<div class="vn-box">
           <h4>📥 离线语音缓存（拼读全书）</h4>
           <p>拼读全书共约 4,849 条慢速语音（约 42 MB），为避免占用手机流量，采用<b>点哪格缓存哪格</b>的按需离线模式，听过一遍后断网也能秒播。</p>
         </div>`
      : (list.length
          ? `<div class="vn-box">
               <h4>📥 一键离线缓存本页语音（共 ${list.length} 条）</h4>
               <p>提前把本页全部河内慢速 MP3 语音存进手机缓存，地铁/飞机/没网也能秒开跟读。</p>
               <button type="button" class="vn-action-btn" id="vnCacheBtn">📥 立即缓存本页全部语音</button>
               <div class="vn-prog-wrap" id="vnProgWrap"><div class="vn-prog-bar" id="vnProgBar"></div></div>
               <div class="vn-prog-txt" id="vnProgTxt"></div>
             </div>`
          : `<div class="vn-box">
               <h4>📥 离线语音缓存</h4>
               <p>当前页面无独立语音包。切到「金句 / 挂图 / 课程」即可一键缓存全部慢速语音。</p>
             </div>`);

    const html = `
      ${cacheCard}
      <div class="vn-box">
        <h4>💬 微信浮窗 &amp; 添加到手机桌面（秒变独立 App）</h4>
        <ol>
          <li><b>微信随时滑出</b>：在微信打开本页 → 点右上角 <b><code>···</code> → 浮窗 / 收藏</b>，聊天时随时点开听。</li>
          <li><b>iPhone 桌面 App</b>：点微信右上角 <code>···</code> → <b>在浏览器打开（Safari）</b> → 底部 <b>分享 → 添加到主屏幕</b>。</li>
          <li><b>安卓桌面 App</b>：用 Chrome/系统浏览器打开 → 菜单 → <b>添加到主屏幕 / 安装应用</b>。</li>
        </ol>
        <button type="button" class="vn-action-btn" id="vnInstallBtn" style="display:${deferredPrompt ? 'block' : 'none'};">📲 一键安装到手机桌面</button>
        <button type="button" class="vn-action-btn alt" id="vnCopyBtn">🔗 复制随身版网址（发到微信文件传输助手）</button>
        <div class="vn-qr-row">
          <img class="vn-qr-img" src="./icons/qr_phrases.png" alt="微信扫码打开每日金句" />
          <div style="min-width:0;flex:1;">
            <div style="font-size:12.5px;font-weight:800;color:#0f172a;margin-bottom:4px;">微信扫一扫直达每日金句</div>
            <div class="vn-url-line">${esc(copyUrl)}</div>
          </div>
        </div>
      </div>
    `;
    openSheet('📱 离线缓存与桌面安装', html);

    const cacheBtn = document.getElementById('vnCacheBtn');
    if (cacheBtn && list.length) {
      cacheBtn.addEventListener('click', async function () {
        cacheBtn.disabled = true;
        const pw = document.getElementById('vnProgWrap');
        const pb = document.getElementById('vnProgBar');
        const pt = document.getElementById('vnProgTxt');
        pw.style.display = 'block';
        pt.textContent = '正在检查并缓存语音… 0%';
        const res = await cacheAudioList(list, function (done, total) {
          const pct = Math.round((done / total) * 100);
          pb.style.width = pct + '%';
          pt.textContent = `正在离线缓存… ${pct}%（${done} / ${total}）`;
        }, 6);
        pb.style.width = '100%';
        pt.textContent = `✅ 已离线缓存（${res.ok} / ${res.total}），断网也能听`;
        cacheBtn.textContent = '✅ 已完成离线缓存';
        cacheBtn.disabled = false;
      });
    }

    const copyBtn = document.getElementById('vnCopyBtn');
    if (copyBtn) {
      copyBtn.addEventListener('click', async function () {
        try {
          await navigator.clipboard.writeText(copyUrl);
          showMiniToast('已复制网址！发到微信即可随时点开');
        } catch (e) {
          const ta = document.createElement('textarea');
          ta.value = copyUrl;
          document.body.appendChild(ta);
          ta.select();
          document.execCommand('copy');
          document.body.removeChild(ta);
          showMiniToast('已复制网址！发到微信即可随时点开');
        }
      });
    }

    const instBtn = document.getElementById('vnInstallBtn');
    if (instBtn && deferredPrompt) {
      instBtn.addEventListener('click', async function () {
        deferredPrompt.prompt();
        try { await deferredPrompt.userChoice; } catch (e) {}
        deferredPrompt = null;
        instBtn.style.display = 'none';
      });
    }
  }

  // 4) Smart idle prefetcher on phrases.html (quietly caches latest Day MP3s)
  function startIdlePrefetch() {
    if (currentSlug() !== 'phrases.html') return;
    if (!('caches' in window) || !/^https?:$/i.test(location.protocol)) return;
    setTimeout(async function () {
      const manifest = await loadManifest();
      const latest = (manifest && manifest.phrases_latest) ? manifest.phrases_latest : [];
      if (latest.length) cacheAudioList(latest, null, 2);
    }, 1200);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      ensureShellDom();
      startIdlePrefetch();
    });
  } else {
    ensureShellDom();
    startIdlePrefetch();
  }
})();
