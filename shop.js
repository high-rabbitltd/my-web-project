/**
 * 하이래빗 공식 음악 USB 스토어 인터랙션 스크립트
 * - 보안 원칙: innerHTML / alert / confirm / prompt 미사용 (안전한 DOM API 전용)
 * - URL 파라미터(?product=hr-drv-001)는 카탈로그 allow-list로 엄격 검증
 */
(function () {
  'use strict';

  const products = Array.isArray(window.HIRABBIT_PRODUCTS) ? window.HIRABBIT_PRODUCTS : [];
  const config = window.HIRABBIT_STORE_CONFIG || {};

  const catalogView = document.getElementById('catalogView');
  const detailView = document.getElementById('detailView');
  const productGrid = document.getElementById('productGrid');
  const filterButtons = document.querySelectorAll('.cat-tab');
  const modalOverlay = document.getElementById('checkoutModal');

  let activeCategory = 'all';
  let currentProduct = null;
  let currentQty = 1;
  let currentAudio = null;
  let currentPlayBtn = null;

  function formatPrice(num) {
    if (!num || num <= 0) return '별도 문의';
    return num.toLocaleString('ko-KR') + '원';
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === 'string') node.textContent = text;
    return node;
  }

  function stopActiveAudio() {
    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio = null;
    }
    if (currentPlayBtn) {
      currentPlayBtn.textContent = '▶ 미리듣기';
      currentPlayBtn.classList.remove('playing');
      currentPlayBtn = null;
    }
  }

  function findProductById(id) {
    if (typeof id !== 'string') return null;
    return products.find(function (p) { return p.id === id; }) || null;
  }

  function renderCatalog() {
    stopActiveAudio();
    productGrid.replaceChildren();

    const filtered = activeCategory === 'all'
      ? products
      : products.filter(function (p) { return p.category === activeCategory; });

    filtered.forEach(function (prod) {
      const card = el('article', 'shop-card');
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', prod.title + ' 상세 보기');

      const thumbWrap = el('div', 'shop-card-thumb');
      const img = document.createElement('img');
      img.setAttribute('src', prod.thumb);
      img.setAttribute('alt', prod.title);
      img.setAttribute('loading', 'lazy');
      thumbWrap.appendChild(img);

      const volTag = el('span', 'shop-card-vol', prod.vol + ' · ' + prod.releaseDate);
      thumbWrap.appendChild(volTag);
      card.appendChild(thumbWrap);

      const body = el('div', 'shop-card-body');

      const metaRow = el('div', 'shop-card-meta-top');
      metaRow.appendChild(el('span', 'shop-card-cat', prod.categoryLabel));
      metaRow.appendChild(el('span', 'shop-card-sku', '품번 ' + prod.sku));
      body.appendChild(metaRow);

      body.appendChild(el('h3', 'shop-card-title', prod.title));
      body.appendChild(el('p', 'shop-card-sub', prod.subtitle));

      const badgeRow = el('div', 'prod-badge-row');
      (prod.badges || []).forEach(function (b) {
        badgeRow.appendChild(el('span', 'prod-badge ' + b.tone, b.text));
      });
      body.appendChild(badgeRow);

      const footer = el('div', 'shop-card-footer');
      const priceWrap = el('div', 'shop-card-price-wrap');
      if (prod.price > 0) {
        priceWrap.appendChild(el('span', 'shop-card-price', formatPrice(prod.price)));
        if (prod.origPrice > prod.price) {
          priceWrap.appendChild(el('span', 'shop-card-orig', formatPrice(prod.origPrice)));
        }
      } else {
        priceWrap.appendChild(el('span', 'shop-card-price consult', prod.priceLabel || '별도 문의'));
      }
      footer.appendChild(priceWrap);
      footer.appendChild(el('span', 'shop-card-cta', '상세보기 · 미리듣기 →'));
      body.appendChild(footer);

      card.appendChild(body);

      const openHandler = function () {
        openProductDetail(prod.id, true);
      };
      card.addEventListener('click', openHandler);
      card.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openHandler();
        }
      });

      productGrid.appendChild(card);
    });

    // 향후 시리즈 확장 안내 카드
    const upcoming = el('article', 'shop-card upcoming');
    const upBody = el('div', 'shop-card-upcoming-inner');
    upBody.appendChild(el('span', 'prod-badge navy', 'COMING SOON · Vol.02'));
    upBody.appendChild(el('h3', 'shop-card-title', '다음 신곡 음악 USB 시리즈 준비 중'));
    upBody.appendChild(el('p', 'shop-card-sub', '유튜브 [알고리듬]에 공개되는 신곡들을 모아 발매 시기별 Vol.02, Vol.03 드라이빙 음악 USB로 계속 출시됩니다.'));
    const ytLink = el('a', 'shop-card-yt-link', '유튜브 [알고리듬] 신곡 미리 만나보기 →');
    ytLink.setAttribute('href', 'https://www.youtube.com/@Algorhythm_Music3');
    ytLink.setAttribute('target', '_blank');
    ytLink.setAttribute('rel', 'noopener noreferrer');
    upBody.appendChild(ytLink);
    upcoming.appendChild(upBody);
    productGrid.appendChild(upcoming);
  }

  function openProductDetail(productId, pushHistory) {
    const prod = findProductById(productId);
    if (!prod) {
      showCatalogView(false);
      return;
    }

    stopActiveAudio();
    currentProduct = prod;
    currentQty = 1;

    catalogView.hidden = true;
    detailView.hidden = false;
    detailView.replaceChildren();

    // 1. 브레드크럼 + 뒤로가기
    const topBar = el('div', 'detail-topbar');
    const backBtn = el('button', 'detail-back-btn', '🎵 전체 음악 USB 목록 (드라이빙 · 카페 · 매장 음악)');
    backBtn.setAttribute('type', 'button');
    backBtn.addEventListener('click', function () {
      showCatalogView(true);
    });
    topBar.appendChild(backBtn);

    const skuInfo = el('div', 'detail-sku-pill', prod.categoryLabel + ' · ' + prod.vol + ' · ' + prod.releaseDate + ' · 품번 ' + prod.sku);
    topBar.appendChild(skuInfo);
    detailView.appendChild(topBar);

    // 2. 상단 2단 상품 구매 영역 (일반 쇼핑몰 구조)
    const showcase = el('section', 'product-showcase');

    const mediaCol = el('div', 'detail-media-col');
    const mainImg = document.createElement('img');
    mainImg.setAttribute('src', prod.thumb);
    mainImg.setAttribute('alt', prod.title);
    mediaCol.appendChild(mainImg);
    showcase.appendChild(mediaCol);

    const infoCol = el('div', 'detail-info-col');

    const badgeRow = el('div', 'prod-badge-row');
    badgeRow.appendChild(el('span', 'prod-badge sku', '품번 ' + prod.sku));
    badgeRow.appendChild(el('span', 'prod-badge release', prod.vol + ' · ' + prod.releaseDate));
    (prod.badges || []).forEach(function (b) {
      badgeRow.appendChild(el('span', 'prod-badge ' + b.tone, b.text));
    });
    infoCol.appendChild(badgeRow);

    infoCol.appendChild(el('h2', 'prod-title', prod.title));
    infoCol.appendChild(el('p', 'prod-subtitle', prod.subtitle));

    const priceRow = el('div', 'prod-price-row');
    if (prod.price > 0) {
      priceRow.appendChild(el('span', 'prod-sale', formatPrice(prod.price)));
      if (prod.origPrice > prod.price) {
        priceRow.appendChild(el('span', 'prod-orig', formatPrice(prod.origPrice)));
      }
    } else {
      priceRow.appendChild(el('span', 'prod-sale consult', prod.priceLabel || '별도 문의'));
    }
    priceRow.appendChild(el('span', 'prod-ship', prod.shipping));
    infoCol.appendChild(priceRow);

    const bulletList = el('ul', 'prod-bullets');
    (prod.bullets || []).forEach(function (b) {
      const li = el('li');
      li.appendChild(document.createTextNode('✔ '));
      const strong = el('strong', '', b.strong);
      li.appendChild(strong);
      li.appendChild(document.createTextNode(': ' + b.text));
      bulletList.appendChild(li);
    });
    infoCol.appendChild(bulletList);

    // 수량 + 총 결제금액 박스
    const purchaseBox = el('div', 'purchase-summary-box');
    const qtyRow = el('div', 'qty-row');
    qtyRow.appendChild(el('span', 'qty-label', prod.shortTitle + ' (' + prod.sku + ')'));

    const qtyCtrl = el('div', 'qty-ctrl');
    const minusBtn = el('button', 'qty-btn', '−');
    minusBtn.setAttribute('type', 'button');
    minusBtn.setAttribute('aria-label', '수량 감소');
    const qtyVal = el('span', 'qty-val', String(currentQty));
    const plusBtn = el('button', 'qty-btn', '+');
    plusBtn.setAttribute('type', 'button');
    plusBtn.setAttribute('aria-label', '수량 증가');
    qtyCtrl.appendChild(minusBtn);
    qtyCtrl.appendChild(qtyVal);
    qtyCtrl.appendChild(plusBtn);
    qtyRow.appendChild(qtyCtrl);
    purchaseBox.appendChild(qtyRow);

    const totalRow = el('div', 'total-row');
    totalRow.appendChild(el('span', 'total-label', '총 결제 금액'));
    const totalPriceEl = el('span', 'total-price', prod.price > 0 ? formatPrice(prod.price * currentQty) : (prod.priceLabel || '별도 문의'));
    totalRow.appendChild(totalPriceEl);
    purchaseBox.appendChild(totalRow);

    function syncQty() {
      qtyVal.textContent = String(currentQty);
      if (prod.price > 0) {
        totalPriceEl.textContent = formatPrice(prod.price * currentQty);
      }
    }
    minusBtn.addEventListener('click', function () {
      if (currentQty > 1) {
        currentQty -= 1;
        syncQty();
      }
    });
    plusBtn.addEventListener('click', function () {
      if (currentQty < 50) {
        currentQty += 1;
        syncQty();
      }
    });

    infoCol.appendChild(purchaseBox);

    // 결제하기 버튼 영역
    const ctaStack = el('div', 'prod-cta-stack');
    const buyBtn = el('button', 'btn-shop-buy', prod.price > 0 ? '💳 바로 결제하기' : '💳 구매 · 결제 방법 보기');
    buyBtn.setAttribute('type', 'button');
    buyBtn.addEventListener('click', function () {
      openCheckoutModal();
    });
    ctaStack.appendChild(buyBtn);

    if (prod.coupangProductUrl) {
      const cpBtn = el('a', 'btn-shop-yt', '🚀 쿠팡(Coupang)에서 바로 구매하기');
      cpBtn.setAttribute('href', prod.coupangProductUrl);
      cpBtn.setAttribute('target', '_blank');
      cpBtn.setAttribute('rel', 'noopener noreferrer');
      cpBtn.style.background = '#346aff';
      cpBtn.style.color = '#ffffff';
      cpBtn.style.borderColor = '#346aff';
      ctaStack.appendChild(cpBtn);
    }

    if (prod.youtubeChannelUrl) {
      const ytBtn = el('a', 'btn-shop-yt', '▶ ' + (prod.youtubeChannelLabel || '유튜브에서 전체 감상'));
      ytBtn.setAttribute('href', prod.youtubeChannelUrl);
      ytBtn.setAttribute('target', '_blank');
      ytBtn.setAttribute('rel', 'noopener noreferrer');
      ctaStack.appendChild(ytBtn);
    }
    infoCol.appendChild(ctaStack);

    showcase.appendChild(infoCol);
    detailView.appendChild(showcase);

    // 3. 수록곡 미리듣기 섹션
    if (Array.isArray(prod.previews) && prod.previews.length > 0) {
      const previewSec = el('section', 'preview-section');
      const previewHead = el('div', 'preview-header');
      previewHead.appendChild(el('h3', '', '🎧 수록곡 미리듣기 (하이라이트 25초)'));
      previewHead.appendChild(el('p', '', '실제 유튜브 [알고리듬] 음원 분위기를 구매 전 바로 들어보세요.'));
      previewSec.appendChild(previewHead);

      const previewList = el('div', 'preview-list');
      prod.previews.forEach(function (track, idx) {
        const item = el('div', 'preview-item');

        const left = el('div', 'preview-left');
        left.appendChild(el('span', 'preview-num', String(idx + 1).padStart(2, '0')));
        const txtWrap = el('div', 'preview-txt');
        txtWrap.appendChild(el('strong', 'preview-title', track.title));
        txtWrap.appendChild(el('span', 'preview-tag', track.tag));
        left.appendChild(txtWrap);
        item.appendChild(left);

        const right = el('div', 'preview-right');
        const audioEl = document.createElement('audio');
        audioEl.setAttribute('preload', 'none');
        audioEl.setAttribute('controls', 'controls');
        audioEl.className = 'preview-audio-native';
        const srcEl = document.createElement('source');
        srcEl.setAttribute('src', track.src);
        srcEl.setAttribute('type', 'audio/mpeg');
        audioEl.appendChild(srcEl);

        const playBtn = el('button', 'preview-play-btn', '▶ 미리듣기');
        playBtn.setAttribute('type', 'button');

        audioEl.addEventListener('play', function () {
          if (currentAudio && currentAudio !== audioEl) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
            if (currentPlayBtn) {
              currentPlayBtn.textContent = '▶ 미리듣기';
              currentPlayBtn.classList.remove('playing');
            }
          }
          currentAudio = audioEl;
          currentPlayBtn = playBtn;
          playBtn.textContent = '⏸ 정지';
          playBtn.classList.add('playing');
        });

        audioEl.addEventListener('pause', function () {
          if (currentAudio === audioEl) {
            playBtn.textContent = '▶ 미리듣기';
            playBtn.classList.remove('playing');
          }
        });

        audioEl.addEventListener('ended', function () {
          if (currentAudio === audioEl) {
            playBtn.textContent = '▶ 미리듣기';
            playBtn.classList.remove('playing');
            currentAudio = null;
            currentPlayBtn = null;
          }
        });

        playBtn.addEventListener('click', function () {
          if (!audioEl.paused) {
            audioEl.pause();
          } else {
            audioEl.play().catch(function () { });
          }
        });

        right.appendChild(playBtn);
        right.appendChild(audioEl);
        item.appendChild(right);
        previewList.appendChild(item);
      });

      previewSec.appendChild(previewList);
      detailView.appendChild(previewSec);
    }

    // 4. USB 내부 폴더 구성 안내
    if (Array.isArray(prod.folders) && prod.folders.length > 0) {
      const folderSec = el('section', 'folder-section');
      folderSec.appendChild(el('h3', 'section-sub-title', '📂 USB 내부 폴더 구성 (' + prod.trackCount + '곡)'));
      const folderGrid = el('div', 'folder-grid');
      prod.folders.forEach(function (f) {
        const fCard = el('div', 'folder-card');
        const fTop = el('div', 'folder-card-top');
        fTop.appendChild(el('strong', '', f.name));
        fTop.appendChild(el('span', 'prod-badge gold', f.count));
        fCard.appendChild(fTop);
        fCard.appendChild(el('p', '', f.desc));
        folderGrid.appendChild(fCard);
      });
      folderSec.appendChild(folderGrid);
      detailView.appendChild(folderSec);
    }

    // 5. 상세 설명 이미지 갤러리
    if (Array.isArray(prod.detailImages) && prod.detailImages.length > 0) {
      const gallery = el('section', 'detail-gallery');
      gallery.appendChild(el('h3', 'section-sub-title', '📋 상품 상세 정보 및 전체 트랙리스트'));
      prod.detailImages.forEach(function (dImg) {
        const img = document.createElement('img');
        img.setAttribute('src', dImg.src);
        img.setAttribute('alt', dImg.alt);
        img.setAttribute('loading', 'lazy');
        gallery.appendChild(img);
      });
      detailView.appendChild(gallery);
    }

    // 하단 고정 결제 유도 바
    const bottomBar = el('section', 'detail-bottom-cta');
    const bottomInfo = el('div');
    bottomInfo.appendChild(el('strong', '', prod.title));
    bottomInfo.appendChild(el('span', 'detail-bottom-sub', '품번 ' + prod.sku + ' · ' + prod.shipping));
    bottomBar.appendChild(bottomInfo);
    const bottomBuyBtn = el('button', 'btn-shop-buy compact', '💳 결제하기');
    bottomBuyBtn.setAttribute('type', 'button');
    bottomBuyBtn.addEventListener('click', function () {
      openCheckoutModal();
    });
    bottomBar.appendChild(bottomBuyBtn);
    detailView.appendChild(bottomBar);

    if (pushHistory && window.history && window.history.pushState) {
      const url = new URL(window.location.href);
      url.searchParams.set('product', prod.id);
      window.history.pushState({ productId: prod.id }, '', url.toString());
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function showCatalogView(pushHistory) {
    stopActiveAudio();
    currentProduct = null;
    detailView.hidden = true;
    catalogView.hidden = false;
    if (pushHistory && window.history && window.history.pushState) {
      const url = new URL(window.location.href);
      url.searchParams.delete('product');
      window.history.pushState({}, '', url.toString());
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ===== 결제 모달 =====
  function openCheckoutModal() {
    if (!currentProduct) return;
    const prod = currentProduct;

    document.getElementById('modalThumb').setAttribute('src', prod.thumb);
    document.getElementById('modalThumb').setAttribute('alt', prod.title);
    document.getElementById('modalProdTitle').textContent = prod.title;
    document.getElementById('modalProdMeta').textContent = '품번 ' + prod.sku + ' · ' + prod.vol + ' · 수량 ' + currentQty + '개';
    document.getElementById('modalTotalPrice').textContent =
      prod.price > 0 ? formatPrice(prod.price * currentQty) : (prod.priceLabel || '별도 문의');

    const naverBtn = document.getElementById('naverPayLink');
    naverBtn.setAttribute('href', prod.naverProductUrl || config.naverStoreHomeUrl || 'https://smartstore.naver.com/');
    const coupangBtn = document.getElementById('coupangPayLink');
    if (coupangBtn) {
      if (prod.coupangProductUrl) {
        coupangBtn.setAttribute('href', prod.coupangProductUrl);
        coupangBtn.hidden = false;
      } else {
        coupangBtn.hidden = true;
      }
    }

    const bank = config.bankTransfer || {};
    document.getElementById('bankHolderText').textContent = bank.accountHolder || '유한회사 하이래빗';
    document.getElementById('bankAccountText').textContent = bank.accountNumber || '주문 접수 후 문자로 안내해 드립니다.';

    // 기본 탭: 카드/간편결제 선택
    selectPayMethod('card');
    document.getElementById('bankResultBox').hidden = true;
    document.getElementById('bankForm').hidden = false;
    document.getElementById('bankErrorMsg').textContent = '';

    modalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeCheckoutModal() {
    modalOverlay.hidden = true;
    document.body.style.overflow = '';
  }

  function selectPayMethod(method) {
    const methodCards = document.querySelectorAll('.pay-method-card');
    methodCards.forEach(function (c) {
      const isTarget = c.getAttribute('data-method') === method;
      c.classList.toggle('active', isTarget);
      c.setAttribute('aria-pressed', isTarget ? 'true' : 'false');
    });
    document.getElementById('payPanelCard').hidden = (method !== 'card');
    document.getElementById('payPanelBank').hidden = (method !== 'bank');
  }

  // 카테고리 탭 이벤트
  filterButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      const cat = btn.getAttribute('data-cat') || 'all';
      activeCategory = cat;
      filterButtons.forEach(function (b) { b.classList.toggle('active', b === btn); });
      renderCatalog();
    });
  });

  // 결제 수단 전환 이벤트 (카드·네이버페이 클릭 시 즉시 스마트스토어 상품 결제창 연결)
  document.querySelectorAll('.pay-method-card').forEach(function (card) {
    card.addEventListener('click', function () {
      const method = card.getAttribute('data-method');
      selectPayMethod(method);
      if (method === 'card' && currentProduct) {
        const targetUrl = currentProduct.naverProductUrl || config.naverStoreHomeUrl || 'https://smartstore.naver.com/highrabbit/products/13952320297';
        if (/^https:\/\/smartstore\.naver\.com\//.test(targetUrl)) {
          window.open(targetUrl, '_blank', 'noopener,noreferrer');
        }
      }
    });
  });

  // 모달 닫기 이벤트
  document.getElementById('closeModalBtn').addEventListener('click', closeCheckoutModal);
  modalOverlay.addEventListener('click', function (e) {
    if (e.target === modalOverlay) closeCheckoutModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !modalOverlay.hidden) closeCheckoutModal();
  });

  // 무통장입금 / 계좌이체 접수 처리
  document.getElementById('bankForm').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!currentProduct) return;

    const name = document.getElementById('bkName').value.trim();
    const phone = document.getElementById('bkPhone').value.trim();
    const addr = document.getElementById('bkAddr').value.trim();
    const depositor = document.getElementById('bkDepositor').value.trim() || name;
    const errEl = document.getElementById('bankErrorMsg');

    if (!name || !phone || !addr) {
      errEl.textContent = '수령인 성함, 연락처, 배송 주소를 모두 입력해 주세요.';
      return;
    }
    errEl.textContent = '';

    const now = new Date();
    const orderNo = 'HR-' +
      now.getFullYear() +
      String(now.getMonth() + 1).padStart(2, '0') +
      String(now.getDate()).padStart(2, '0') + '-' +
      String(Math.floor(1000 + Math.random() * 9000));

    const totalStr = currentProduct.price > 0
      ? formatPrice(currentProduct.price * currentQty)
      : (currentProduct.priceLabel || '별도 문의');

    const summary = [
      '[하이래빗 음악 USB 주문 접수]',
      '주문번호: ' + orderNo,
      '품번: ' + currentProduct.sku + ' (' + currentProduct.vol + ')',
      '상품명: ' + currentProduct.title,
      '수량: ' + currentQty + '개',
      '결제금액: ' + totalStr,
      '결제수단: 계좌이체 / 무통장입금',
      '입금자명: ' + depositor,
      '수령인: ' + name,
      '연락처: ' + phone,
      '배송지: ' + addr
    ].join('\n');

    document.getElementById('bankOrderNo').textContent = orderNo;
    document.getElementById('bankOrderSummary').textContent = summary;

    const copyBtn = document.getElementById('copyOrderBtn');
    copyBtn.textContent = '주문 내역 복사하기';
    copyBtn.onclick = function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(function () {
          copyBtn.textContent = '복사 완료 ✔';
        }).catch(function () { });
      }
    };

    const mailBtn = document.getElementById('sendOrderMailBtn');
    const csEmail = config.csEmail || 'ceokim@high-rabbitltd.com';
    mailBtn.setAttribute(
      'href',
      'mailto:' + csEmail +
      '?subject=' + encodeURIComponent('[하이래빗 음악 USB 주문] ' + orderNo + ' ' + name) +
      '&body=' + encodeURIComponent(summary)
    );

    document.getElementById('bankForm').hidden = true;
    document.getElementById('bankResultBox').hidden = false;
  });

  // 브라우저 뒤로가기 지원
  window.addEventListener('popstate', function () {
    const params = new URLSearchParams(window.location.search);
    const pid = params.get('product');
    if (pid && findProductById(pid)) {
      openProductDetail(pid, false);
    } else {
      showCatalogView(false);
    }
  });

  // 초기화
  renderCatalog();
  const initParams = new URLSearchParams(window.location.search);
  const initProductId = initParams.get('product');
  if (initProductId && findProductById(initProductId)) {
    openProductDetail(initProductId, false);
  }
})();
