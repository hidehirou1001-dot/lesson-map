/**
 * LessonMap Main App Logic
 * Handles animations, search functionality, and rendering of studio cards
 */

document.documentElement.classList.add('js');

function runSafely(label, callback) {
    try {
        callback();
    } catch (error) {
        console.error(`[LessonMap] ${label} failed`, error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    runSafely('initHomeSectionOrder', initHomeSectionOrder);
    runSafely('initHomeGoalToggle', initHomeGoalToggle);
    runSafely('renderAffiliatePrograms', renderAffiliatePrograms);
    runSafely('initAnimations', initAnimations);
    runSafely('initBreadcrumbTrail', initBreadcrumbTrail);
    runSafely('initFAQ', initFAQ);
    runSafely('initCarousels', initCarousels);
    runSafely('initImageFallbacks', initImageFallbacks);
    runSafely('initResultsPanels', initResultsPanels);
    runSafely('initCompareMemo', initCompareMemo);
    runSafely('initFavorites', initFavorites);
    runSafely('initRecentGuides', initRecentGuides);
    runSafely('initRecommendationProgressiveDisclosure', initRecommendationProgressiveDisclosure);
    runSafely('initRecommendationCategoryFilter', initRecommendationCategoryFilter);
    runSafely('initGuideCategoryContext', initGuideCategoryContext);
    runSafely('initShareTools', initShareTools);
    runSafely('initArticleStickyToc', initArticleStickyToc);

    // Render studios if a container exists (e.g., on index.html)
    const studiosGrid = document.getElementById('studios-grid');
    if (studiosGrid && window.studiosData) {
        runSafely('initHeroStats', () => initHeroStats(window.studiosData));
        runSafely('renderDataPopularCategories', () => renderDataPopularCategories(window.studiosData));
        runSafely('initCategoryCounts', () => initCategoryCounts(window.studiosData));
        runSafely('initAreaCounts', () => initAreaCounts(window.studiosData));
        runSafely('renderStudios', () => renderStudios(getInitialFeaturedStudios(window.studiosData)));
        runSafely('initSearch', initSearch);
        runSafely('initFilters', initFilters);
        runSafely('initHeroKeywordSearch', initHeroKeywordSearch);
        runSafely('initHeroQuickSearch', initHeroQuickSearch);
        runSafely('initNearbyCitySearch', initNearbyCitySearch);
        runSafely('initLearningDiagnosis', initLearningDiagnosis);
        runSafely('initModal', initModal);
        runSafely('renderCompareMemo', renderCompareMemo);
        runSafely('renderFavorites', renderFavorites);
        runSafely('applyFilters', applyFilters); // Apply initial filters
        runSafely('openDirectStudio', openDirectStudio);
    }
});

function renderDataPopularCategories(data) {
    const container = document.getElementById('data-popular-categories');
    if (!container || !Array.isArray(data)) return;

    const categoryCounts = data.reduce((counts, studio) => {
        if (!studio?.category) return counts;
        counts.set(studio.category, (counts.get(studio.category) || 0) + 1);
        return counts;
    }, new Map());

    const popularCategories = [...categoryCounts.entries()]
        .sort((a, b) => b[1] - a[1] || getCategoryLabel(a[0]).localeCompare(getCategoryLabel(b[0]), 'ja'))
        .slice(0, 3);

    if (popularCategories.length === 0) {
        container.innerHTML = '<p class="results-summary">掲載教室を集計しています。</p>';
        return;
    }

    container.innerHTML = popularCategories.map(([category, count], index) => {
        const label = getCategoryLabel(category);
        const href = `/?category=${encodeURIComponent(category)}#results-zone`;
        return `
            <a class="article-quick-card" href="${href}">
                <span class="article-quick-label">掲載数 ${index + 1}位</span>
                <strong>${label}</strong>
                <span>掲載中 ${count}件の教室を見る</span>
            </a>
        `;
    }).join('');
}

function initHomeSectionOrder() {
    const hero = document.querySelector('.home-hero');
    const finderSection = document.querySelector('.home-section');
    const resultsZone = document.getElementById('results-zone');
    if (!hero || !finderSection || !resultsZone) return;

    const portalSections = [
        finderSection,
        resultsZone,
        document.querySelector('.top-category-section'),
        document.querySelector('.top-area-section'),
        document.querySelector('.top-popular-section'),
        document.querySelector('.top-featured-section'),
        document.querySelector('.top-guides-section'),
        document.querySelector('.top-outcome-section'),
        document.querySelector('.affiliate-learning-section'),
        document.querySelector('.top-cta-section'),
        document.querySelector('.school-owner-home-cta')
    ].filter(Boolean);

    let insertionPoint = hero;
    portalSections.forEach(section => {
        insertionPoint.insertAdjacentElement('afterend', section);
        insertionPoint = section;
    });
}

function renderAffiliatePrograms() {
    const section = document.getElementById('online-learning');
    const grid = document.getElementById('affiliate-learning-grid');

    const programs = Array.isArray(window.affiliatePrograms)
        ? window.affiliatePrograms.filter(program => program && program.active && program.affiliateUrl)
        : [];
    const homePrograms = programs.filter(program => program.showOnHome !== false);

    if (section && grid) {
        if (homePrograms.length === 0) {
            section.hidden = true;
            grid.replaceChildren();
        } else {
            const fragment = document.createDocumentFragment();
            homePrograms.forEach(program => fragment.append(createAffiliateCard(program)));
            grid.replaceChildren(fragment);
            section.hidden = false;
        }
    }

    document.querySelectorAll('[data-affiliate-program]').forEach(placement => {
        const programId = placement.getAttribute('data-affiliate-program');
        const program = programs.find(item => item.id === programId);
        if (!program) {
            placement.hidden = true;
            placement.replaceChildren();
            return;
        }

        placement.replaceChildren(createAffiliateCard(program));
        placement.hidden = false;
    });
}

function createAffiliateCard(program) {
    const card = document.createElement('article');
    card.className = 'affiliate-learning-card';

    const meta = document.createElement('div');
    meta.className = 'affiliate-learning-meta';
    const pr = document.createElement('span');
    pr.className = 'affiliate-pr-badge';
    pr.textContent = 'PR';
    const category = document.createElement('span');
    category.textContent = program.category || 'オンライン講座';
    meta.append(pr, category);

    const title = document.createElement('h3');
    title.textContent = program.name;
    const audience = document.createElement('p');
    audience.className = 'affiliate-learning-audience';
    audience.textContent = program.audience ? `対象：${program.audience}` : 'オンラインで受講できます';
    const description = document.createElement('p');
    description.className = 'affiliate-learning-description';
    description.textContent = program.description || '';

    const link = document.createElement('a');
    link.className = program.bannerImageUrl ? 'affiliate-learning-banner-link' : 'btn btn-primary affiliate-learning-link';
    link.href = program.affiliateUrl;
    link.target = '_blank';
    link.rel = 'sponsored nofollow noopener noreferrer';
    if (program.bannerImageUrl) {
        const banner = document.createElement('img');
        banner.className = 'affiliate-learning-banner';
        banner.src = program.bannerImageUrl;
        banner.width = Number(program.bannerWidth) || 300;
        banner.height = Number(program.bannerHeight) || 250;
        banner.alt = `${program.name}の講座を確認する`;
        banner.loading = 'lazy';
        link.append(banner);
    } else {
        link.textContent = program.ctaLabel || '公式サイトで確認する';
    }

    card.append(meta, title, audience, description, link);
    if (program.trackingPixelUrl) {
        const trackingPixel = document.createElement('img');
        trackingPixel.src = program.trackingPixelUrl;
        trackingPixel.width = 1;
        trackingPixel.height = 1;
        trackingPixel.alt = '';
        trackingPixel.setAttribute('aria-hidden', 'true');
        trackingPixel.className = 'affiliate-tracking-pixel';
        card.append(trackingPixel);
    }
    return card;
}

function initHomeGoalToggle() {
    const goalGrid = document.querySelector('.home-hero-goal-grid');
    const toggle = document.getElementById('home-hero-goal-toggle');
    if (!goalGrid || !toggle) return;

    toggle.addEventListener('click', () => {
        const expanded = goalGrid.classList.toggle('is-expanded');
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.textContent = expanded ? '目的を閉じる' : 'ほかの目的を見る';
    });
}

function initBreadcrumbTrail() {
    if (document.querySelector('.breadcrumb-trail')) return;

    const breadcrumbData = getBreadcrumbListFromJsonLd();
    if (!breadcrumbData || breadcrumbData.length < 2) return;

    const target = document.querySelector('main');
    if (!target) return;

    const nav = document.createElement('nav');
    nav.className = 'breadcrumb-trail';
    nav.setAttribute('aria-label', 'パンくずリスト');

    const label = document.createElement('span');
    label.className = 'breadcrumb-trail-label';
    label.textContent = '現在地';

    const list = document.createElement('ol');
    list.className = 'breadcrumb-list';

    breadcrumbData.forEach((entry, index) => {
        const item = document.createElement('li');
        item.className = 'breadcrumb-item';

        const isCurrent = index === breadcrumbData.length - 1 || !entry.item;
        if (isCurrent) {
            const current = document.createElement('span');
            current.className = 'breadcrumb-current';
            current.setAttribute('aria-current', 'page');
            current.textContent = entry.name;
            item.appendChild(current);
        } else {
            const link = document.createElement('a');
            link.href = entry.item;
            link.textContent = entry.name;
            item.appendChild(link);
        }

        list.appendChild(item);
    });

    nav.appendChild(label);
    nav.appendChild(list);
    target.prepend(nav);
}

function getBreadcrumbListFromJsonLd() {
    const scripts = document.querySelectorAll('script[type="application/ld+json"]');

    for (const script of scripts) {
        try {
            const data = JSON.parse(script.textContent);
            const breadcrumb = findBreadcrumbList(data);
            if (!breadcrumb?.itemListElement?.length) continue;

            return breadcrumb.itemListElement
                .map((item) => ({
                    name: item?.name || item?.item?.name || '',
                    item: typeof item?.item === 'string' ? item.item : item?.item?.['@id'] || item?.item?.url || ''
                }))
                .filter((item) => item.name);
        } catch (error) {
            // Ignore invalid JSON-LD blocks so one bad script does not block page setup.
        }
    }

    return [];
}

function findBreadcrumbList(data) {
    if (!data) return null;
    if (Array.isArray(data)) {
        return data.map(findBreadcrumbList).find(Boolean) || null;
    }
    if (data['@type'] === 'BreadcrumbList') return data;
    if (Array.isArray(data['@graph'])) {
        return data['@graph'].map(findBreadcrumbList).find(Boolean) || null;
    }
    return null;
}

function getFallbackImageForElement(img) {
    if (img.dataset.fallback) return img.dataset.fallback;

    if (img.closest('.entry-map-hero-media') || img.closest('.article-hero-media')) {
        return '/assets/og/ehime-local.svg';
    }

    if (img.closest('.modal-overlay')) {
        return '/assets/og/recommendations.svg';
    }

    if (img.closest('.recommendation-entry') || img.closest('.popular-guide-card')) {
        return '/assets/og/recommendations.svg';
    }

    return '/assets/og/recommendations.svg';
}

function applyImageFallback(img) {
    if (!img || img.dataset.fallbackApplied === 'true') return;
    img.dataset.fallbackApplied = 'true';
    img.src = getFallbackImageForElement(img);
    img.classList.add('is-fallback-image');
}

function initImageFallbacks(scope = document) {
    const images = scope.querySelectorAll('img');
    if (!images.length) return;

    images.forEach((img) => {
        if (img.dataset.fallbackBound === 'true') return;

        img.dataset.fallbackBound = 'true';
        img.addEventListener('error', () => applyImageFallback(img), { once: true });

        // Some external image hosts can hang without firing an error event.
        // For visible guide cards, fall back after a short timeout so the UI
        // does not keep empty image areas.
        if (
            typeof img.src === 'string' &&
            img.src.includes('images.unsplash.com') &&
            (img.closest('.recommendation-entry') || img.closest('.popular-guide-card') || img.closest('.card'))
        ) {
            window.setTimeout(() => {
                if (img.dataset.fallbackApplied === 'true') return;
                if (!img.complete || img.naturalWidth === 0) {
                    applyImageFallback(img);
                }
            }, 2500);
        }

        if (img.complete && img.naturalWidth === 0) {
            applyImageFallback(img);
        }
    });
}

function initCarousels() {
    const carousels = document.querySelectorAll('[data-carousel]');
    if (!carousels.length) return;

    carousels.forEach((carousel) => {
        const carouselId = carousel.getAttribute('data-carousel');
        const track = carousel.querySelector('[data-carousel-track]');
        if (!track) return;

        const slides = Array.from(track.children);
        const dotsWrap = carousel.querySelector(`[data-carousel-dots="${carouselId}"]`);
        const prevBtn = document.querySelector(`[data-carousel-prev="${carouselId}"]`);
        const nextBtn = document.querySelector(`[data-carousel-next="${carouselId}"]`);

        if (dotsWrap) {
            dotsWrap.innerHTML = slides.map((_, index) => (
                `<button class="carousel-dot ${index === 0 ? 'is-active' : ''}" type="button" aria-label="${index + 1}枚目へ" data-carousel-dot="${carouselId}" data-index="${index}"></button>`
            )).join('');
        }

        const getStepWidth = () => {
            const firstSlide = slides[0];
            if (!firstSlide) return 0;
            const styles = window.getComputedStyle(track);
            const gap = parseFloat(styles.columnGap || styles.gap || 0);
            return firstSlide.getBoundingClientRect().width + gap;
        };

        const updateDots = () => {
            if (!dotsWrap) return;
            const stepWidth = getStepWidth();
            if (!stepWidth) return;
            const activeIndex = Math.round(track.scrollLeft / stepWidth);
            dotsWrap.querySelectorAll('.carousel-dot').forEach((dot, index) => {
                dot.classList.toggle('is-active', index === activeIndex);
            });
        };

        prevBtn?.addEventListener('click', () => {
            track.scrollBy({ left: -getStepWidth(), behavior: 'smooth' });
        });

        nextBtn?.addEventListener('click', () => {
            track.scrollBy({ left: getStepWidth(), behavior: 'smooth' });
        });

        dotsWrap?.addEventListener('click', (event) => {
            const dot = event.target.closest('[data-carousel-dot]');
            if (!dot) return;
            const index = Number(dot.getAttribute('data-index'));
            track.scrollTo({ left: getStepWidth() * index, behavior: 'smooth' });
        });

        track.addEventListener('scroll', () => {
            window.requestAnimationFrame(updateDots);
        }, { passive: true });

        updateDots();
    });
}

/**
 * Scroll Reveal Animations (Intersection Observer)
 */
function initAnimations() {
    const reveals = document.querySelectorAll('.reveal');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
                // observer.unobserve(entry.target); // Optional: stop observing once revealed
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    });

    reveals.forEach(reveal => {
        revealObserver.observe(reveal);
    });
}

/**
 * FAQ Accordion Logic
 */
function initFAQ() {
    const articleFaqLists = document.querySelectorAll('.article-faq-list');
    articleFaqLists.forEach((list) => {
        if (list.dataset.faqEnhanced === 'true') return;

        const directItems = Array.from(list.children).filter((child) => child.classList?.contains('article-faq-item'));
        if (!directItems.length) {
            list.dataset.faqEnhanced = 'true';
            return;
        }

        directItems.forEach((item) => {
            if (item.tagName.toLowerCase() === 'details') return;

            const heading = item.querySelector(':scope > h3, :scope > .h3');
            if (!heading) return;

            const bodyNodes = Array.from(item.children).filter((child) => child !== heading);
            if (!bodyNodes.length) return;

            const details = document.createElement('details');
            details.className = 'compact-accordion-item article-faq-item article-faq-accordion-item';

            const summary = document.createElement('summary');
            summary.className = 'compact-accordion-trigger article-faq-trigger';

            const summaryText = document.createElement('span');
            summaryText.innerHTML = heading.innerHTML;
            summary.appendChild(summaryText);

            const body = document.createElement('div');
            body.className = 'compact-accordion-body article-faq-body';
            bodyNodes.forEach((node) => body.appendChild(node));

            details.appendChild(summary);
            details.appendChild(body);
            item.replaceWith(details);
        });

        list.classList.add('compact-accordion-list');
        list.dataset.faqEnhanced = 'true';
    });

    const legacyFaqContainers = document.querySelectorAll('.faq-container');
    legacyFaqContainers.forEach((container) => {
        if (container.dataset.faqEnhanced === 'true') return;

        const directItems = Array.from(container.children).filter((child) => child.classList?.contains('faq-item'));
        if (!directItems.length) {
            container.dataset.faqEnhanced = 'true';
            return;
        }

        directItems.forEach((item) => {
            if (item.tagName.toLowerCase() === 'details') return;

            const question = item.querySelector(':scope > .faq-question');
            const answer = item.querySelector(':scope > .faq-answer');
            if (!question || !answer) return;

            const details = document.createElement('details');
            details.className = 'compact-accordion-item faq-item article-faq-accordion-item';

            const summary = document.createElement('summary');
            summary.className = 'compact-accordion-trigger article-faq-trigger';

            const summaryText = document.createElement('span');
            summaryText.textContent = question.textContent.replace(/\+/g, '').replace(/^Q\.\s*/, '').trim();
            summary.appendChild(summaryText);

            const body = document.createElement('div');
            body.className = 'compact-accordion-body article-faq-body';

            const paragraph = document.createElement('p');
            paragraph.textContent = answer.textContent.replace(/^A\.\s*/, '').trim();
            body.appendChild(paragraph);

            details.appendChild(summary);
            details.appendChild(body);
            item.replaceWith(details);
        });

        container.classList.add('compact-accordion-list');
        container.dataset.faqEnhanced = 'true';
    });
}

/**
 * Render Studio Cards
 * @param {Array} data - Array of studio objects
 */
function renderStudios(data) {
    const grid = document.getElementById('studios-grid');
    if (!grid) return;

    grid.innerHTML = ''; // Clear existing

    if (data.length === 0) {
        grid.innerHTML = getNoResultsMarkup(getSparseAreaContext(data.length), getRelaxationSuggestions());
        bindSparseAreaActions(grid);
        bindRelaxationActions(grid);
        renderEmptyOnlinePrograms(grid);
        const resetBtn = grid.querySelector('[data-empty-reset]');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                const clearFiltersBtn = document.getElementById('clear-filters-btn');
                clearFiltersBtn?.click();
            });
        }
        return;
    }

    const sparseAreaContext = getSparseAreaContext(data.length);
    if (sparseAreaContext?.count <= 2) {
        grid.insertAdjacentHTML('beforeend', getSparseAreaNoticeMarkup(sparseAreaContext));
        bindSparseAreaActions(grid);
    }

    let renderedCount = 0;

    data.forEach((studio) => {
        try {
            const pricingSummary = formatPricingSummary(studio.pricing);
            const trialStatus = getTrialStatus(studio);
            const cardAccessSummary = getCardAccessSummary(studio.access);
            const categoryLabel = getCategoryLabel(studio.category);
            const listingType = getListingType(studio);
            const listingTypeLabel = getListingTypeLabel(studio);
            const cardEyebrow = listingType === 'school' ? categoryLabel : `${categoryLabel} / ${listingTypeLabel}`;
            const quickStatusMarkup = getQuickStatusMarkup(studio);
            const compareButtonLabel = isComparedStudio(studio.id) ? '比較中' : '比較に追加';
            const compareButtonState = isComparedStudio(studio.id) ? 'active' : '';
            const compareButtonDisabled = !isComparedStudio(studio.id) && compareMemoIds.length >= COMPARE_MEMO_LIMIT ? 'disabled' : '';
            const favoriteButtonLabel = isFavoriteStudio(studio.id) ? '保存済み' : '保存する';
            const favoriteButtonState = isFavoriteStudio(studio.id) ? 'active' : '';

            const card = document.createElement('article');
            card.className = 'card';

            card.innerHTML = `
      <div class="card-img-wrap">
        <span class="badge">${studio.city} ${studio.area}</span>
        <img src="${studio.imageUrl}" alt="${studio.name}" class="card-img" loading="lazy">
      </div>
        <div class="card-content">
        <div class="card-heading-block">
          <span class="card-eyebrow">${cardEyebrow}</span>
          <h3 class="h3">${studio.name}</h3>
          <p class="card-location">${cardAccessSummary}</p>
        </div>
        <div class="card-stat-grid">
          <div class="card-stat">
            <span class="card-stat-label">対象</span>
            <strong>${getAudienceSummary(studio.features)}</strong>
          </div>
          <div class="card-stat">
            <span class="card-stat-label">料金</span>
            <strong>${pricingSummary}</strong>
          </div>
          <div class="card-stat">
            <span class="card-stat-label">体験</span>
            <strong>${trialStatus}</strong>
          </div>
        </div>
        ${quickStatusMarkup}
        <div class="card-action-row">
          <button class="btn btn-primary detail-btn card-detail-btn">詳細を見る</button>
          <div class="card-support-actions">
            <button class="btn btn-text favorite-toggle-btn ${favoriteButtonState}" type="button" data-favorite-id="${studio.id}" aria-label="${studio.name}を保存リストに追加する">${favoriteButtonLabel}</button>
            <button class="btn btn-text compare-toggle-btn ${compareButtonState}" type="button" data-studio-id="${studio.id}" aria-label="${studio.name}を比較メモに追加する" ${compareButtonDisabled}>${compareButtonLabel}</button>
          </div>
        </div>
      </div>
    `;

            grid.appendChild(card);
            renderedCount += 1;

            // Add event listener to the detail button
            const detailBtn = card.querySelector('.detail-btn');
            if (detailBtn) {
                detailBtn.addEventListener('click', () => openModal(studio.id));
            }

            const compareBtn = card.querySelector('.compare-toggle-btn');
            if (compareBtn) {
                compareBtn.addEventListener('click', () => toggleCompareMemo(studio.id));
            }

            const favoriteBtn = card.querySelector('.favorite-toggle-btn');
            if (favoriteBtn) {
                favoriteBtn.addEventListener('click', () => toggleFavorite(studio.id));
            }
        } catch (error) {
            console.error('[LessonMap] renderStudios item failed', studio?.id, error);
        }
    });

    if (sparseAreaContext) {
        grid.insertAdjacentHTML('beforeend', getEmptyOnlineProgramsMarkup());
        renderEmptyOnlinePrograms(grid);
    }

    if (renderedCount === 0) {
        grid.innerHTML = '<div class="empty-state" style="grid-column: 1/-1;"><strong>教室一覧の表示で問題が発生しました。</strong><p>条件をリセットして再読み込みしてください。改善しない場合は別の条件でもお試しください。</p></div>';
    }
}

function getParentPrefecture(city) {
    return Object.entries(cityRegionMap)
        .find(([region, cities]) => region.endsWith('県') && cities.includes(city))?.[0] || '';
}

function getBroadenedAreaHref(prefecture) {
    const params = new URLSearchParams();
    if (prefecture) params.set('city', prefecture);
    if (currentFilterState.category !== 'all') params.set('category', currentFilterState.category);
    const query = params.toString();
    return query ? `/?${query}#results-zone` : '/#finder-panel';
}

function bindSparseAreaActions(scope) {
    scope.querySelectorAll('[data-broaden-area]').forEach(button => {
        button.addEventListener('click', () => {
            const destination = button.getAttribute('data-broaden-area');
            if (!destination) return;

            const destinationButton = document.querySelector(`.city-btn[data-city="${destination}"]:not(.city-detail-btn)`);
            if (destinationButton) {
                destinationButton.click();
                window.requestAnimationFrame(scrollToResultsZone);
                return;
            }

            window.location.href = getBroadenedAreaHref(destination);
        });
    });
}

function getSparseAreaContext(count) {
    const city = currentFilterState.city;
    const isExactCity = city !== 'all' && !cityRegionMap[city];
    if (!isExactCity || count > 2) return null;

    const prefecture = getParentPrefecture(city);
    return {
        city,
        count,
        prefecture,
        broadenedHref: getBroadenedAreaHref(prefecture)
    };
}

function getSparseAreaNoticeMarkup(context) {
    const countLabel = context.count === 1 ? '1件' : '2件';
    const destination = context.prefecture || '近隣エリア';

    return `
        <aside class="sparse-area-notice" style="grid-column: 1/-1;" aria-label="${context.city}の掲載状況">
            <span class="sparse-area-notice-kicker">市内の掲載 ${countLabel}</span>
            <div class="sparse-area-notice-copy">
                <strong>${context.city}内で条件に合う教室を${countLabel}表示しています。</strong>
                <p>下の候補は${context.city}内の教室です。比較先を増やしたい場合は、${destination}まで範囲を広げて探せます。</p>
            </div>
            <button class="btn btn-outline sparse-area-notice-action" type="button" data-broaden-area="${context.prefecture}">${destination}の候補も見る</button>
        </aside>
    `;
}

function getNoResultsMarkup(sparseAreaContext = null, suggestions = []) {
    const guides = getRecommendedGuides();
    const guideMarkup = guides.length > 0 ? `
        <div class="empty-state-guides">
            ${guides.map(guide => `
                <a class="empty-state-guide-link" href="${guide.href}">
                    <strong>${guide.title}</strong>
                    <span>${guide.description}</span>
                </a>
            `).join('')}
        </div>
    ` : '';

    const title = sparseAreaContext
        ? `${sparseAreaContext.city}内に条件に合う掲載教室はまだありません。`
        : '条件に一致する教室が見つかりませんでした。';
    const description = sparseAreaContext
        ? `市外の教室を${sparseAreaContext.city}内の候補として表示せず、${sparseAreaContext.prefecture || '近隣エリア'}へ広げる入口をご案内します。`
        : 'カテゴリやエリアを少し広げると見つかりやすくなります。';
    const broadenAction = sparseAreaContext ? `
        <button class="btn btn-primary" type="button" data-broaden-area="${sparseAreaContext.prefecture}">${sparseAreaContext.prefecture || '近隣エリア'}の候補を見る</button>
    ` : '';
    const suggestionMarkup = suggestions.length > 0 ? `
        <div class="empty-state-suggestions" aria-label="条件を1つ外して再検索">
            <span>条件を1つ外すと見つかります</span>
            ${suggestions.map(suggestion => `
                <button class="btn btn-outline empty-state-suggestion" type="button" data-relax-filter="${suggestion.key}">
                    ${escapeSearchMarkup(suggestion.label)}を外す <strong>${suggestion.count}件</strong>
                </button>
            `).join('')}
        </div>
    ` : '';

    return `
        <div class="empty-state empty-state-extended" style="grid-column: 1/-1;">
            <strong>${title}</strong>
            <p>${description}</p>
            ${suggestionMarkup}
            <div class="empty-state-actions">
                ${broadenAction}
                <button class="btn btn-outline" type="button" data-empty-reset>条件をリセット</button>
                <a class="btn btn-text" href="/recommendations/">特集一覧を見る</a>
            </div>
            ${guideMarkup}
        </div>
        ${getEmptyOnlineProgramsMarkup()}
    `;
}

function escapeSearchMarkup(value) {
    return String(value || '').replace(/[&<>'"]/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    })[character]);
}

function getEmptyOnlineProgramsMarkup() {
    return `
        <aside class="empty-online-programs" data-empty-online-programs style="grid-column: 1/-1;">
            <div class="empty-online-programs-head">
                <div><span>PR・オンライン講座</span><strong>地域に関係なく学べる選択肢</strong></div>
                <p>通常の教室一覧とは別枠です。広告提携は教室の表示順位に影響しません。</p>
            </div>
            <div class="affiliate-learning-grid" data-empty-online-grid></div>
            <button class="btn btn-outline" type="button" data-empty-reset>条件をリセットして教室一覧へ戻る</button>
        </aside>
    `;
}

function renderEmptyOnlinePrograms(scope) {
    const container = scope.querySelector('[data-empty-online-grid]');
    if (!container) return;
    const programs = Array.isArray(window.affiliatePrograms)
        ? window.affiliatePrograms.filter(program => program?.active && program?.affiliateUrl).slice(0, 2)
        : [];
    programs.forEach(program => container.append(createAffiliateCard(program)));
    const panel = container.closest('[data-empty-online-programs]');
    if (panel) panel.hidden = programs.length === 0;
    panel?.querySelector('[data-empty-reset]')?.addEventListener('click', resetSearchFilters);
}

function formatPricingSummary(pricing) {
    if (!pricing) return '料金情報の掲載なし';
    if (pricing.minPrice > 0) {
        return `${pricing.system} / 最安 ${pricing.minPrice.toLocaleString()}円〜`;
    }
    if (hasVisiblePricing(pricing)) {
        return pricing.note ? `${pricing.system} / ${pricing.note}` : `${pricing.system} / 公式サイトで確認`;
    }
    return pricing.note ? `${pricing.system} / ${pricing.note}` : `${pricing.system} / 公式サイトで確認`;
}

function hasVisiblePricing(pricing) {
    if (!pricing) return false;
    if (pricing.minPrice > 0) return true;
    const system = pricing.system || '';
    const note = pricing.note || '';
    return system.includes('料金表公開') || note.includes('料金表公開');
}

function getCardFeatureSummary(studio) {
    const chips = [];
    if (studio.features.beginnerFriendly) chips.push(`初心者 ${studio.features.beginnerFriendly}`);
    chips.push(getCommuteSummary(studio));
    chips.push(getPricingVisibility(studio.pricing));
    return chips.map(chip => `<span class="card-meta-chip">${chip}</span>`).join('');
}

function getLocationNoteMarkup(studio, className = 'location-note') {
    if (!studio?.locationSummary) return '';

    const label = studio.chainName ? `${studio.chainName}の掲載方針` : '掲載方針';
    return `
    <p class="${className}">
      <strong>${label}</strong>
      <span>${studio.locationSummary}</span>
    </p>
    `;
}

function getLocalAreaCue(studio) {
    const access = studio?.access || '';
    const area = studio?.area || '';
    const text = `${area} ${access}`;

    if (/フジグラン|エミフル|イオンモール|ジョー・プラ|三越|高島屋/.test(text)) return '買い物ついでに寄りやすいエリア';
    if (/松山市駅|JR松山駅|大街道駅|勝山町駅|本町五丁目駅|土橋駅|鷹子駅|駅から徒歩|徒歩圏内|徒歩\d+分/.test(text)) return '駅や電車沿線から通いやすいエリア';
    if (/銀天街|大街道|二番町|三番町|千舟町|湊町/.test(text)) return '松山中心部から動きやすいエリア';
    if (/朝生田|山越|持田|桑原|衣山|宮西|空港通/.test(text)) return '車移動もしやすい市内エリア';
    if (/今治市|新居浜市|西条市|宇和島市|大洲市|八幡浜市|西予市|愛南町|松前町|砥部町|内子町|鬼北町/.test(text)) return '地域名から探したいときに見やすいエリア';

    return '';
}

function getLocalAreaCueMarkup(studio, className = 'local-area-cue') {
    const cue = getLocalAreaCue(studio);
    if (!cue) return '';
    return `<span class="${className}">${cue}</span>`;
}

function hasTrialInfo(studio) {
    if (!studio) return false;

    const text = [
        studio.description || '',
        studio.pricing?.note || '',
        studio.access || '',
        studio.trial || ''
    ].join(' ');

    return /無料体験|体験|見学/.test(text);
}

function getTrialStatus(studio) {
    if (!studio) return '体験案内の記載なし';

    const text = [
        studio.description || '',
        studio.pricing?.note || '',
        studio.access || '',
        studio.trial || ''
    ].join(' ');

    if (/無料(?:プログラミング)?体験/.test(text)) return '無料体験あり';
    if (/体験|見学/.test(text)) return '体験案内あり';
    return '体験案内の記載なし';
}

function getQuickStatusItems(studio) {
    const weekendOpen = hasWeekendOpen(studio);
    const commuteSummary = getCommuteSummary(studio);
    return [
        {
            key: 'access',
            label: '通いやすさ',
            value: commuteSummary,
            tone: commuteSummary !== 'アクセス要確認' ? 'good' : 'neutral'
        },
        {
            key: 'schedule',
            label: '曜日',
            value: weekendOpen ? '土日利用OK' : '曜日は要確認',
            tone: weekendOpen ? 'good' : 'neutral'
        }
    ];
}

function getQuickStatusMarkup(studio) {
    const items = getQuickStatusItems(studio);
    return `
    <div class="card-quick-statuses" aria-label="比較しやすいポイント">
      ${items.map(item => `
        <span class="card-quick-status" data-tone="${item.tone}">
          <span class="card-quick-status-label">${item.label}</span>
          <strong>${item.value}</strong>
        </span>
      `).join('')}
    </div>
    `;
}

function getCuratorLabels(studio) {
    const labels = [];
    const pricing = getPricingVisibility(studio?.pricing);
    const trialStatus = getTrialStatus(studio);
    const commute = getCommuteSummary(studio);
    const beginner = studio?.features?.beginnerFriendly;

    if (trialStatus === '無料体験あり' || trialStatus === '体験案内あり') labels.push('体験から入りやすい');
    if (pricing === '料金公開あり' || pricing === '料金表公開あり') labels.push('料金感をつかみやすい');
    if (commute === '車で通いやすい') labels.push('送迎しやすい');
    if (commute === '駅近・徒歩圏') labels.push('駅から通いやすい');
    if (beginner === '◎' || beginner === '〇') labels.push('初心者が入りやすい');
    if (studio?.features?.kidsClass) labels.push('子どもの入口に向く');
    if (studio?.features?.adultClass) labels.push('大人の学び直し向き');

    return [...new Set(labels)].slice(0, 2);
}

function getCuratorLabelMarkup(studio, className = 'curator-label-row') {
    const labels = getCuratorLabels(studio);
    if (labels.length === 0) return '';

    return `
    <div class="${className}" aria-label="LessonMapの見立て">
      ${labels.map(label => `<span class="curator-label-chip">${label}</span>`).join('')}
    </div>
    `;
}

const SITE_REVIEW_DATE = '2026-08-28';
const COMPARE_MEMO_KEY = 'lessonmap_compare_memo';
const COMPARE_MEMO_LIMIT = 3;
const RECENT_GUIDES_KEY = 'lessonmap_recent_guides';
const RECENT_GUIDES_LIMIT = 3;
let compareMemoIds = [];
const FAVORITES_KEY = 'lessonmap_favorites';
let favoriteIds = [];
const cityRegionMap = {
    中予: ['松山市', '松前町', '東温市', '伊予市'],
    東予: ['今治市', '新居浜市', '西条市', '四国中央市'],
    南予: ['宇和島市', '大洲市'],
    愛媛県: ['松山市', '松前町', '東温市', '伊予市', '今治市', '新居浜市', '西条市', '四国中央市', '宇和島市', '大洲市'],
    香川県: ['高松市', '丸亀市', '坂出市', '宇多津町', '観音寺市', '三豊市', 'さぬき市', '東かがわ市'],
    徳島県: ['徳島市', '鳴門市', '阿南市', '藍住町', '北島町', '松茂町'],
    高知県: ['高知市', '南国市'],
    岡山県: ['岡山市', '倉敷市'],
    神奈川県: ['横浜市青葉区', '横浜市都筑区', '平塚市', '藤沢市'],
    東京都: ['文京区', '渋谷区', '杉並区', '豊島区', '福生市'],
    新潟県: ['長岡市'],
    愛知県: ['名古屋市', '長久手市'],
    埼玉県: ['春日部市', '久喜市', '上尾市', 'ふじみ野市', '越谷市', '川口市'],
    茨城県: ['境町'],
    千葉県: ['柏市'],
    大阪府: ['岸和田市'],
    大分県: ['大分市']
};
const resultsPanelState = {
    guide: false,
    explain: false,
    utility: false,
    guideTouched: false,
    explainTouched: false,
    utilityTouched: false
};

function getPricingCheckStatus(studio) {
    if (studio?.pricing?.minPrice > 0) return '料金公開を確認済み';
    if (hasVisiblePricing(studio?.pricing)) return '料金表公開を確認済み';
    if (studio?.pricing?.note) return '料金メモあり・詳細は公式サイトで確認';
    return '料金情報の掲載なし';
}

function getStudioReviewDate(studio) {
    const sourceNote = typeof studio?.sourceNote === 'string' ? studio.sourceNote : '';
    const dateMatch = sourceNote.match(/20\d{2}-\d{2}-\d{2}/);
    return dateMatch ? dateMatch[0] : SITE_REVIEW_DATE;
}

function getStudioSourceLabel(studio) {
    if (studio?.link) return '教室・サービスの公式サイト';
    return 'Lesson Map掲載情報';
}

function getVerificationItems(studio) {
    return [
        { label: '最終確認日', value: getStudioReviewDate(studio) },
        { label: '情報源', value: getStudioSourceLabel(studio) },
        { label: '料金確認', value: getPricingCheckStatus(studio) }
    ];
}

function getVerificationMarkup(studio, extraClass = '') {
    const items = getVerificationItems(studio);
    const className = ['verification-block', extraClass].filter(Boolean).join(' ');
    return `
    <div class="${className}" aria-label="更新日と確認状況">
      ${items.map(item => `
        <div class="verification-item">
          <span class="verification-label">${item.label}</span>
          <strong>${item.value}</strong>
        </div>
      `).join('')}
    </div>
    `;
}

function getModalPricingDetail(studio) {
    const pricing = studio?.pricing;
    if (!pricing) return '料金情報の掲載なし';

    const detail = pricing.minPrice > 0
        ? `${pricing.system} / 最安 ${pricing.minPrice.toLocaleString()}円〜`
        : hasVisiblePricing(pricing)
            ? (pricing.note ? `${pricing.system} / ${pricing.note}` : `${pricing.system} / 公式サイトで確認`)
            : `${pricing.system || '料金案内'} / 公式サイトで確認`;

    if (!pricing.note || detail.includes(pricing.note)) return detail;
    return `${detail}<br><small style="color:var(--clr-text-muted);">${pricing.note}</small>`;
}

function initCompareMemo() {
    compareMemoIds = loadCompareMemo();

    const clearBtn = document.getElementById('compare-clear-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearCompareMemo);
    }

    renderCompareMemo();
}

function initFavorites() {
    favoriteIds = loadFavorites();

    const clearBtn = document.getElementById('favorite-clear-btn');
    if (clearBtn) {
        clearBtn.addEventListener('click', clearFavorites);
    }

    renderFavorites();
}

function loadCompareMemo() {
    try {
        const raw = window.localStorage.getItem(COMPARE_MEMO_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.slice(0, COMPARE_MEMO_LIMIT) : [];
    } catch (error) {
        return [];
    }
}

function loadFavorites() {
    try {
        const raw = window.localStorage.getItem(FAVORITES_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function saveCompareMemo() {
    try {
        window.localStorage.setItem(COMPARE_MEMO_KEY, JSON.stringify(compareMemoIds));
    } catch (error) {
        // localStorage unavailable
    }
}

function saveFavorites() {
    try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
    } catch (error) {
        // localStorage unavailable
    }
}

function isComparedStudio(studioId) {
    return compareMemoIds.includes(studioId);
}

function isFavoriteStudio(studioId) {
    return favoriteIds.includes(studioId);
}

function toggleCompareMemo(studioId) {
    if (isComparedStudio(studioId)) {
        compareMemoIds = compareMemoIds.filter(id => id !== studioId);
    } else if (compareMemoIds.length >= COMPARE_MEMO_LIMIT) {
        compareMemoIds = [...compareMemoIds.slice(1), studioId];
    } else {
        compareMemoIds = [...compareMemoIds, studioId];
    }

    saveCompareMemo();
    renderCompareMemo();
    applyFilters();

    const overlay = document.getElementById('studio-modal');
    if (overlay?.classList.contains('active')) {
        openModal(studioId);
    }
}

function clearCompareMemo() {
    compareMemoIds = [];
    saveCompareMemo();
    renderCompareMemo();
    applyFilters();
}

function toggleFavorite(studioId) {
    if (isFavoriteStudio(studioId)) {
        favoriteIds = favoriteIds.filter(id => id !== studioId);
    } else {
        favoriteIds = [studioId, ...favoriteIds.filter(id => id !== studioId)];
    }

    saveFavorites();
    renderFavorites();
    applyFilters();

    const overlay = document.getElementById('studio-modal');
    if (overlay?.classList.contains('active')) {
        openModal(studioId);
    }
}

function clearFavorites() {
    favoriteIds = [];
    saveFavorites();
    renderFavorites();
    applyFilters();
}

function loadRecentGuides() {
    try {
        const raw = window.localStorage.getItem(RECENT_GUIDES_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.slice(0, RECENT_GUIDES_LIMIT) : [];
    } catch (error) {
        return [];
    }
}

function saveRecentGuides(items) {
    try {
        window.localStorage.setItem(RECENT_GUIDES_KEY, JSON.stringify(items.slice(0, RECENT_GUIDES_LIMIT)));
    } catch (error) {
        // localStorage unavailable
    }
}

function trackCurrentGuide() {
    const { pathname } = window.location;
    if (!pathname.startsWith('/recommendations/') || pathname === '/recommendations/') return;

    const heading = document.querySelector('h1');
    const title = heading?.textContent?.trim() || document.title.replace(/\s*\|\s*LessonMap\s*$/, '').trim();
    if (!title) return;

    const recent = loadRecentGuides().filter(item => item?.href && item.href !== pathname);
    recent.unshift({ href: pathname, title });
    saveRecentGuides(recent);
}

function renderRecentGuides() {
    const panel = document.getElementById('recent-guides-panel');
    const grid = document.getElementById('recent-guides-grid');
    if (!panel || !grid) return;

    const currentPath = window.location.pathname;
    const limit = currentPath === '/recommendations/' ? RECENT_GUIDES_LIMIT : 2;
    const recent = loadRecentGuides().filter(item => item?.href && item.href !== currentPath).slice(0, limit);

    if (recent.length === 0) {
        panel.hidden = true;
        grid.innerHTML = '';
        return;
    }

    grid.innerHTML = recent.map(item => `
        <a class="recent-guide-link" href="${item.href}">
            <strong>${item.title}</strong>
        </a>
    `).join('');
    panel.hidden = false;
}

function initRecentGuides() {
    trackCurrentGuide();
    renderRecentGuides();
}

function initRecommendationProgressiveDisclosure() {
    const grid = document.querySelector('.recommendations-grid');
    if (!grid) return;

    const sectionLabels = [...grid.querySelectorAll('.recommendation-grid-label')]
        .filter(label => label.id !== 'popular-zone');

    sectionLabels.forEach(label => {
        const entries = [];
        let node = label.nextElementSibling;

        while (node && !node.classList.contains('recommendation-grid-label')) {
            if (node.classList.contains('recommendation-entry')) entries.push(node);
            node = node.nextElementSibling;
        }

        const visibleLimit = 4;
        if (entries.length <= visibleLimit) return;

        const hiddenEntries = entries.slice(visibleLimit);
        hiddenEntries.forEach(entry => {
            entry.hidden = true;
        });

        const controls = document.createElement('div');
        controls.className = 'recommendation-more-controls';

        const button = document.createElement('button');
        button.className = 'btn btn-outline recommendation-more-button';
        button.type = 'button';
        button.setAttribute('aria-expanded', 'false');
        button.textContent = `もっと見る（あと${hiddenEntries.length}本）`;

        button.addEventListener('click', () => {
            const expanded = button.getAttribute('aria-expanded') === 'true';
            hiddenEntries.forEach(entry => {
                entry.hidden = expanded;
            });
            button.setAttribute('aria-expanded', expanded ? 'false' : 'true');
            button.textContent = expanded ? `もっと見る（あと${hiddenEntries.length}本）` : '表示を減らす';

            if (expanded) {
                label.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });

        controls.appendChild(button);
        entries[entries.length - 1].after(controls);
    });
}

const GUIDE_CATEGORY_DEFINITIONS = {
    english: {
        label: '英会話・語学',
        href: '/recommendations/english-guides/',
        patterns: [/english/]
    },
    qualification: {
        label: '資格・学び直し',
        href: '/recommendations/qualification-relearning-guides/',
        patterns: [/qualification/, /relearning/, /reskilling/, /adult-study/, /adult-lessons/, /study-one/]
    },
    music: {
        label: '音楽',
        href: '/recommendations/music-guides/',
        patterns: [/piano/]
    },
    sports: {
        label: 'ダンス・スポーツ',
        href: '/recommendations/dance-sports-guides/',
        patterns: [/dance/, /ballet/, /fitness/, /boxing/, /yoga/, /swimming/, /gymnastics/, /soccer/]
    },
    it: {
        label: 'IT・AI',
        href: '/recommendations/it-ai-guides/',
        patterns: [/programming/, /ai-it/, /ai-self/, /reskilling/]
    }
};

function getGuideCategories(pathname) {
    return Object.entries(GUIDE_CATEGORY_DEFINITIONS)
        .filter(([, definition]) => definition.patterns.some(pattern => pattern.test(pathname)))
        .map(([key]) => key);
}

function initRecommendationCategoryFilter() {
    const panel = document.getElementById('recommendation-category-filter');
    const grid = document.querySelector('.recommendations-grid');
    if (!panel || !grid) return;

    const entries = [...grid.querySelectorAll('.recommendation-entry')];
    const controls = [...grid.querySelectorAll('.recommendation-more-controls')];
    const summary = document.getElementById('recommendation-category-summary');
    const shell = document.querySelector('.recommendations-shell');

    entries.forEach(entry => {
        const href = entry.getAttribute('href') || '';
        const categories = getGuideCategories(href);
        entry.dataset.guideCategories = categories.join(' ');
        entry.dataset.categoryOriginalHidden = String(entry.hidden);
    });

    panel.addEventListener('click', event => {
        const button = event.target.closest('[data-guide-category-filter]');
        if (!button) return;
        const category = button.dataset.guideCategoryFilter;

        panel.querySelectorAll('[data-guide-category-filter]').forEach(item => {
            const active = item === button;
            item.classList.toggle('is-active', active);
            item.setAttribute('aria-pressed', String(active));
        });

        const isAll = category === 'all';
        const visibleHrefs = new Set();
        entries.forEach(entry => {
            const matches = isAll || entry.dataset.guideCategories.split(' ').includes(category);
            entry.hidden = isAll ? entry.dataset.categoryOriginalHidden === 'true' : !matches;
            if (matches) visibleHrefs.add(entry.getAttribute('href') || '');
        });
        controls.forEach(control => { control.hidden = !isAll; });
        shell?.classList.toggle('is-category-filtered', !isAll);

        if (summary) {
            summary.textContent = isAll
                ? 'すべての記事を地域・目的別のまとまりで表示しています。'
                : `${GUIDE_CATEGORY_DEFINITIONS[category].label}の記事を${visibleHrefs.size}本表示しています。`;
        }
    });
}

function initGuideCategoryContext() {
    const pathname = window.location.pathname;
    if (!pathname.startsWith('/recommendations/') || pathname === '/recommendations/') return;
    if (pathname.endsWith('-guides/')) return;

    const categories = getGuideCategories(pathname);
    if (!categories.length) return;
    const articleHeader = document.querySelector('.article-header');
    if (!articleHeader || articleHeader.querySelector('.article-category-links')) return;

    const nav = document.createElement('nav');
    nav.className = 'article-category-links';
    nav.setAttribute('aria-label', 'この記事のカテゴリ');
    categories.forEach(category => {
        const definition = GUIDE_CATEGORY_DEFINITIONS[category];
        const link = document.createElement('a');
        link.href = definition.href;
        link.textContent = definition.label;
        nav.appendChild(link);
    });
    articleHeader.appendChild(nav);
}

function updateCollectionCounts(compareCount = compareMemoIds.length, favoriteCount = favoriteIds.length) {
    const comparePanelCount = document.getElementById('compare-panel-count');
    const favoritePanelCount = document.getElementById('favorite-panel-count');
    const floatingCompareBar = document.getElementById('floating-compare-bar');
    const floatingCompareCount = document.getElementById('floating-compare-count');
    const floatingFavoriteBar = document.getElementById('floating-favorite-bar');
    const floatingFavoriteCount = document.getElementById('floating-favorite-count');
    const compareGuideCounts = document.querySelectorAll('[data-compare-count]');
    const favoriteGuideCounts = document.querySelectorAll('[data-favorite-count]');
    const utilityPanel = document.querySelector('.results-utility-panel');
    const utilityGuideGrid = document.getElementById('results-utility-guide-grid');
    const utilityEmptyCopy = document.getElementById('results-utility-empty-copy');
    const hasSavedItems = compareCount > 0 || favoriteCount > 0;

    compareGuideCounts.forEach(node => {
        node.textContent = `${compareCount}/${COMPARE_MEMO_LIMIT}`;
    });
    if (comparePanelCount) comparePanelCount.textContent = `${compareCount}/${COMPARE_MEMO_LIMIT}`;
    if (floatingCompareCount) floatingCompareCount.textContent = `${compareCount}/${COMPARE_MEMO_LIMIT}`;
    favoriteGuideCounts.forEach(node => {
        node.textContent = `${favoriteCount}件`;
    });
    if (favoritePanelCount) favoritePanelCount.textContent = `${favoriteCount}件`;
    if (floatingFavoriteCount) floatingFavoriteCount.textContent = `${favoriteCount}件`;
    if (floatingCompareBar) {
        const showFloatingCompareBar = compareCount >= 2;
        floatingCompareBar.hidden = !showFloatingCompareBar;
        floatingCompareBar.classList.toggle('is-stacked', favoriteCount > 0);
        floatingCompareBar.setAttribute('aria-label', showFloatingCompareBar ? `比較中の教室 ${compareCount}件を見る` : '比較中の教室を確認する');
    }
    if (floatingFavoriteBar) {
        const showFloatingFavoriteBar = favoriteCount > 0;
        floatingFavoriteBar.hidden = !showFloatingFavoriteBar;
        floatingFavoriteBar.setAttribute('aria-label', showFloatingFavoriteBar ? `保存した教室 ${favoriteCount}件を見る` : '保存した教室を確認する');
    }
    if (utilityPanel) {
        utilityPanel.hidden = !hasSavedItems;
        utilityPanel.classList.toggle('is-empty', !hasSavedItems);
    }
    if (utilityGuideGrid) utilityGuideGrid.hidden = !hasSavedItems;
    if (utilityEmptyCopy) utilityEmptyCopy.hidden = hasSavedItems;

    if (!hasSavedItems) {
        resultsPanelState.utility = false;
    }
}

function initResultsPanels() {
    bindResultsPanelToggle('results-guide-toggle', 'results-guide-body', 'guide');
    bindResultsPanelToggle('results-explain-toggle', 'results-explain-body', 'explain');
    bindResultsPanelToggle('results-utility-toggle', 'results-utility-body', 'utility');
    initFloatingCompareBar();
    initFloatingFavoriteBar();
    syncResultsPanelStates();
}

function initFloatingCompareBar() {
    const button = document.getElementById('floating-compare-bar');
    if (!button) return;

    button.addEventListener('click', () => {
        resultsPanelState.utility = true;
        resultsPanelState.utilityTouched = true;
        syncResultsPanelStates();
        const panel = document.getElementById('results-utility-panel');
        if (panel) {
            panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    });
}

function initFloatingFavoriteBar() {
    const button = document.getElementById('floating-favorite-bar');
    if (!button) return;

    button.addEventListener('click', () => {
        resultsPanelState.utility = true;
        resultsPanelState.utilityTouched = true;
        syncResultsPanelStates();
        const panel = document.getElementById('results-utility-panel');
        if (panel) {
            panel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    });
}

function bindResultsPanelToggle(buttonId, bodyId, panelKey) {
    const button = document.getElementById(buttonId);
    const body = document.getElementById(bodyId);
    if (!button || !body) return;

    button.addEventListener('click', () => {
        resultsPanelState[panelKey] = !resultsPanelState[panelKey];
        resultsPanelState[`${panelKey}Touched`] = true;
        applyResultsPanelState(panelKey, body, button);
    });
}

function applyResultsPanelState(panelKey, body, button) {
    const expanded = Boolean(resultsPanelState[panelKey]);
    body.hidden = !expanded;
    button.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    button.textContent = expanded ? '閉じる' : '開く';
    if (panelKey === 'utility') {
        const utilityPanel = document.getElementById('results-utility-panel');
        const floatingCompareBar = document.getElementById('floating-compare-bar');
        const floatingFavoriteBar = document.getElementById('floating-favorite-bar');
        if (utilityPanel) utilityPanel.classList.toggle('is-open', expanded);
        if (floatingCompareBar) floatingCompareBar.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        if (floatingFavoriteBar) floatingFavoriteBar.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    }
}

function syncResultsPanelStates() {
    const guideBody = document.getElementById('results-guide-body');
    const guideButton = document.getElementById('results-guide-toggle');
    const explainBody = document.getElementById('results-explain-body');
    const explainButton = document.getElementById('results-explain-toggle');
    const utilityBody = document.getElementById('results-utility-body');
    const utilityButton = document.getElementById('results-utility-toggle');

    if (guideBody && guideButton) applyResultsPanelState('guide', guideBody, guideButton);
    if (explainBody && explainButton) applyResultsPanelState('explain', explainBody, explainButton);
    if (utilityBody && utilityButton) applyResultsPanelState('utility', utilityBody, utilityButton);
}

function ensureUtilityPanelVisibleIfNeeded() {
    if (resultsPanelState.utilityTouched) {
        syncResultsPanelStates();
        return;
    }

    resultsPanelState.utility = false;
    syncResultsPanelStates();
}

function renderCompareMemo() {
    const panel = document.getElementById('compare-memo-panel');
    const grid = document.getElementById('compare-memo-grid');
    if (!panel || !grid) return;
    let diffSummary = panel.querySelector('#compare-memo-diff-summary');
    if (!diffSummary) {
        diffSummary = document.createElement('div');
        diffSummary.id = 'compare-memo-diff-summary';
        diffSummary.className = 'compare-diff-summary';
        panel.insertBefore(diffSummary, grid);
    }

    const items = compareMemoIds
        .map(id => window.studiosData?.find(studio => studio.id === id))
        .filter(Boolean);

    if (items.length === 0) {
        panel.hidden = true;
        grid.innerHTML = '';
        diffSummary.hidden = true;
        diffSummary.innerHTML = '';
        updateCollectionCounts(0, favoriteIds.length);
        updateCompareSharePanel([]);
        ensureUtilityPanelVisibleIfNeeded();
        return;
    }

    panel.hidden = false;
    ensureUtilityPanelVisibleIfNeeded();
    updateCollectionCounts(items.length, favoriteIds.length);
    const diffMap = getCompareMemoDiffMap(items);
    const diffKeys = Object.keys(diffMap).filter(key => diffMap[key]);
    if (diffKeys.length > 0) {
        const diffLabels = {
            audience: '対象',
            pricing: '料金',
            trial: '体験',
            status_access: '通いやすさ',
            status_schedule: '曜日'
        };
        diffSummary.hidden = false;
        diffSummary.innerHTML = `
          <span class="compare-diff-label">差分</span>
          <div class="compare-diff-chips">
            ${diffKeys.map(key => `<span class="compare-diff-chip">${diffLabels[key] || key}</span>`).join('')}
          </div>
        `;
    } else {
        diffSummary.hidden = true;
        diffSummary.innerHTML = '';
    }
    updateCompareSharePanel(items);
    grid.innerHTML = items.map((studio, index) => {
        const statuses = getQuickStatusItems(studio);
        const verificationMarkup = getVerificationMarkup(studio, 'compare-memo-verification');
        const trialCheckpoints = getTrialCheckpoints(studio).slice(0, 2);
        const summaryRows = [
            { key: 'audience', label: '対象', value: getAudienceSummary(studio.features) },
            { key: 'pricing', label: '料金', value: formatPricingSummary(studio.pricing) },
            { key: 'trial', label: '体験', value: getTrialStatus(studio) }
        ].sort((a, b) => Number(diffMap[b.key]) - Number(diffMap[a.key]));
        return `
        <article class="compare-memo-item">
          <div class="compare-memo-item-head">
            <div>
              <span class="compare-memo-rank">候補 ${index + 1}</span>
              <span class="compare-memo-city">${studio.city} ${studio.area}</span>
              <h3 class="compare-memo-title">${studio.name}</h3>
            </div>
            <button class="compare-memo-remove" type="button" data-remove-compare-id="${studio.id}" aria-label="${studio.name}を比較メモから外す">×</button>
          </div>
          <div class="compare-memo-summary">
            ${summaryRows.map(row => `
              <span class="compare-memo-summary-row ${diffMap[row.key] ? 'is-diff' : ''}">
                ${diffMap[row.key] ? '<span class="compare-memo-diff-kicker">差分あり</span>' : ''}
                <strong>${row.label}:</strong> ${row.value}
              </span>
            `).join('')}
          </div>
          <div class="compare-memo-statuses">
            ${statuses.map(item => `<span class="compare-memo-status ${diffMap[`status_${item.key}`] ? 'is-diff' : ''}" data-tone="${item.tone}">${diffMap[`status_${item.key}`] ? '<span class="compare-memo-diff-kicker compare-memo-diff-kicker-inline">差分あり</span>' : ''}<strong>${item.label}</strong>${item.value}</span>`).join('')}
          </div>
          <div class="compare-memo-checklist">
            <span class="compare-memo-checklist-label">体験時の確認</span>
            <div class="compare-memo-checkpoint-chips">
              ${trialCheckpoints.map(point => `<span class="compare-memo-checkpoint-chip">${point}</span>`).join('')}
            </div>
          </div>
          ${verificationMarkup}
          <div class="compare-memo-actions">
            <button class="btn btn-primary compare-memo-detail-btn" type="button" data-open-compare-id="${studio.id}">比較ポイントを見る</button>
            ${studio.link
                ? `<a class="compare-memo-link" href="${studio.link}" target="_blank" rel="noopener noreferrer">公式サイトで確認する</a>`
                : '<span class="compare-memo-link" aria-disabled="true">問い合わせ先は準備中</span>'}
          </div>
        </article>
        `;
    }).join('');

    grid.querySelectorAll('[data-remove-compare-id]').forEach(button => {
        button.addEventListener('click', () => toggleCompareMemo(button.getAttribute('data-remove-compare-id')));
    });

    grid.querySelectorAll('[data-open-compare-id]').forEach(button => {
        button.addEventListener('click', () => openModal(button.getAttribute('data-open-compare-id')));
    });
}

function getCompareMemoDiffMap(items) {
    if (!items || items.length <= 1) return {};

    const values = {
        audience: items.map(studio => getAudienceSummary(studio.features)),
        pricing: items.map(studio => formatPricingSummary(studio.pricing)),
        trial: items.map(studio => getTrialStatus(studio)),
        status_access: items.map(studio => getQuickStatusItems(studio).find(item => item.key === 'access')?.value || ''),
        status_schedule: items.map(studio => getQuickStatusItems(studio).find(item => item.key === 'schedule')?.value || '')
    };

    return Object.fromEntries(
        Object.entries(values).map(([key, entries]) => [key, new Set(entries).size > 1])
    );
}

function getTrialCheckpoints(studio) {
    const category = studio?.category || '';
    const points = [];

    if (category === 'English' || category === '英会話') {
        points.push('先生の話すスピードと声かけが合うか');
        points.push('体験後の宿題や通い方が想像できるか');
    } else if (category === 'Dance' || category === 'ダンス') {
        points.push('レベル感が合っていて萎縮しないか');
        points.push('見学時にクラスの雰囲気が合うか');
    } else if (category === 'Piano' || category === 'ピアノ') {
        points.push('先生の教え方が子どもや初心者に合うか');
        points.push('振替や練習ペースを続けられそうか');
    } else if (category === 'Programming' || category === 'プログラミング') {
        points.push('教材の進み方が年齢に合っているか');
        points.push('自分で考える時間とサポートの量が合うか');
    } else if (category === 'Boxing' || category === 'ボクシング') {
        points.push('初心者向けの説明が分かりやすいか');
        points.push('強度やメニューが体力に合っているか');
    } else if (category === 'Swimming' || category === 'スイミング') {
        points.push('水への慣れ方や声かけが安心できるか');
        points.push('更衣室や見学環境が使いやすいか');
    } else if (
        category === 'Fitness' ||
        category === 'Gymnastics' ||
        category === 'スポーツジム' ||
        category === '体操教室'
    ) {
        points.push('通う時間帯の混み方や使いやすさを見ておく');
        points.push('初心者でも入りやすい雰囲気か確かめる');
    } else {
        points.push('通う曜日と時間を続けられそうか');
        points.push('先生や教室の雰囲気が合うか見ておく');
    }

    if (studio?.features?.parking) {
        points.push('駐車場の停めやすさと送迎動線を確認する');
    } else if ((studio?.access || '').includes('徒歩')) {
        points.push('駅や停留所から実際に通いやすいか見る');
    } else {
        points.push('通学ルートと送迎のしやすさを確認する');
    }

    return points.slice(0, 3);
}

function getOfficialActionLabel(studio) {
    const pricing = getPricingVisibility(studio?.pricing);
    const trialStatus = getTrialStatus(studio);
    const listingType = getListingType(studio);

    if (listingType !== 'school') {
        if (listingType === 'event') return '公式ページでイベントを見る';
        if (listingType === 'seminar') return '公式ページでセミナーを見る';
        if (listingType === 'study_group') return '公式ページで勉強会を見る';
        if (listingType === 'workshop') return '公式ページでワークショップを見る';
        if (listingType === 'online_course') return '公式ページでオンライン講座を見る';
        if (listingType === 'certification_course') return '公式ページで資格講座を見る';
        return '公式ページで詳細を見る';
    }

    if (trialStatus === '無料体験あり' || trialStatus === '体験案内あり') {
        return 'まずは体験の有無を見る';
    }
    if (pricing === '料金公開あり' || pricing === '料金表公開あり') {
        return '料金とコースを見る';
    }
    return '公式サイトで教室情報を見る';
}

function renderFavorites() {
    const panel = document.getElementById('favorite-panel');
    const grid = document.getElementById('favorite-grid');
    if (!panel || !grid) return;

    const items = favoriteIds
        .map(id => window.studiosData?.find(studio => studio.id === id))
        .filter(Boolean);

    if (items.length === 0) {
        panel.hidden = true;
        grid.innerHTML = '';
        updateCollectionCounts(compareMemoIds.length, 0);
        ensureUtilityPanelVisibleIfNeeded();
        return;
    }

    panel.hidden = false;
    ensureUtilityPanelVisibleIfNeeded();
    updateCollectionCounts(compareMemoIds.length, items.length);
    grid.innerHTML = items.map(studio => `
      <article class="favorite-item">
        <div class="favorite-item-head">
          <div>
            <span class="favorite-city">${studio.city} ${studio.area}</span>
            <h3 class="favorite-title">${studio.name}</h3>
          </div>
          <button class="favorite-remove" type="button" data-remove-favorite-id="${studio.id}" aria-label="${studio.name}をお気に入りから外す">×</button>
        </div>
        <div class="favorite-meta">
          <span><strong>対象:</strong> ${getAudienceSummary(studio.features)}</span>
          <span><strong>料金:</strong> ${formatPricingSummary(studio.pricing)}</span>
        </div>
        <div class="favorite-actions">
          <button class="btn btn-text favorite-detail-btn" type="button" data-open-favorite-id="${studio.id}">候補を見直す</button>
          <button class="btn btn-outline favorite-compare-btn" type="button" data-favorite-compare-id="${studio.id}">${isComparedStudio(studio.id) ? '比較中' : '比較メモへ移す'}</button>
        </div>
      </article>
    `).join('');

    grid.querySelectorAll('[data-remove-favorite-id]').forEach(button => {
        button.addEventListener('click', () => toggleFavorite(button.getAttribute('data-remove-favorite-id')));
    });

    grid.querySelectorAll('[data-open-favorite-id]').forEach(button => {
        button.addEventListener('click', () => openModal(button.getAttribute('data-open-favorite-id')));
    });

    grid.querySelectorAll('[data-favorite-compare-id]').forEach(button => {
        button.addEventListener('click', () => toggleCompareMemo(button.getAttribute('data-favorite-compare-id')));
    });
}

function initShareTools() {
    initArticleSharePanel();
    initCompareSharePanel();
}

function initArticleStickyToc() {
    const articleShell = document.querySelector('.article-shell');
    const nav = document.querySelector('.article-section-nav');
    if (!articleShell || !nav) return;

    const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
    if (links.length < 3) return;

    const targets = links
        .map(link => {
            const id = decodeURIComponent(link.getAttribute('href').slice(1));
            const target = document.getElementById(id);
            return target ? { link, target } : null;
        })
        .filter(Boolean);

    if (targets.length < 3) return;

    const isLongArticle = articleShell.scrollHeight > window.innerHeight * 1.8 || targets.length >= 4;
    if (!isLongArticle) return;

    nav.classList.add('article-section-nav-sticky');
    nav.setAttribute('aria-label', nav.getAttribute('aria-label') || '記事内目次');

    const label = document.createElement('span');
    label.className = 'article-section-nav-label';
    label.textContent = '目次';
    nav.prepend(label);

    const setActiveLink = (activeLink) => {
        links.forEach(link => {
            const active = link === activeLink;
            link.classList.toggle('is-active', active);
            if (active) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };

    setActiveLink(targets[0].link);

    const observer = new IntersectionObserver((entries) => {
        const visible = entries
            .filter(entry => entry.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (!visible) return;
        const match = targets.find(item => item.target === visible.target);
        if (match) setActiveLink(match.link);
    }, {
        rootMargin: '-110px 0px -62% 0px',
        threshold: [0.1, 0.35, 0.6]
    });

    targets.forEach(({ target }) => observer.observe(target));
}

function buildXShareUrl(text, url) {
    const params = new URLSearchParams({
        text,
        url
    });
    return `https://twitter.com/intent/tweet?${params.toString()}`;
}

function buildLineShareUrl(text, url) {
    return `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

function initArticleSharePanel() {
    const articleShell = document.querySelector('.article-shell');
    const articleHeader = document.querySelector('.article-header');
    if (!articleShell || !articleHeader) return;

    const title = document.querySelector('h1')?.textContent?.trim() || document.title;
    const url = window.location.href;
    const shareText = `${title} | LessonMap`;

    const panel = document.createElement('section');
    panel.className = 'share-panel share-panel-article';
    panel.innerHTML = `
      <div class="share-panel-head">
        <span class="results-kicker">SHARE</span>
        <strong>この特集をシェアする</strong>
      </div>
      <div class="share-panel-links">
        <a class="share-link-btn" href="${buildXShareUrl(shareText, url)}" target="_blank" rel="noopener noreferrer">Xで共有</a>
        <a class="share-link-btn" href="${buildLineShareUrl(shareText, url)}" target="_blank" rel="noopener noreferrer">LINEで送る</a>
        <button class="share-link-btn share-copy-btn" type="button" data-share-copy="${url}">URLをコピー</button>
      </div>
    `;

    articleHeader.insertAdjacentElement('afterend', panel);
    bindShareCopyButtons(panel);
}

function initCompareSharePanel() {
    const comparePanel = document.getElementById('compare-memo-panel');
    if (!comparePanel) return;

    const sharePanel = document.createElement('div');
    sharePanel.className = 'share-panel share-panel-compare';
    sharePanel.id = 'compare-share-panel';
    sharePanel.hidden = true;
    comparePanel.insertAdjacentElement('beforeend', sharePanel);
}

function updateCompareSharePanel(items) {
    const sharePanel = document.getElementById('compare-share-panel');
    if (!sharePanel) return;

    if (!items || items.length === 0) {
        sharePanel.hidden = true;
        sharePanel.innerHTML = '';
        return;
    }

    const names = items.map(studio => studio.name).slice(0, 3);
    const summary = `LessonMapで比較中: ${names.join(' / ')}`;
    const url = window.location.href;

    sharePanel.hidden = false;
    sharePanel.innerHTML = `
      <div class="share-panel-head">
        <span class="results-kicker">SHARE</span>
        <strong>この比較メモを共有する</strong>
      </div>
      <p class="share-panel-copy">${summary}</p>
      <div class="share-panel-links">
        <a class="share-link-btn" href="${buildXShareUrl(summary, url)}" target="_blank" rel="noopener noreferrer">Xで共有</a>
        <a class="share-link-btn" href="${buildLineShareUrl(summary, url)}" target="_blank" rel="noopener noreferrer">LINEで送る</a>
        <button class="share-link-btn share-copy-btn" type="button" data-share-copy="${summary} ${url}">比較内容をコピー</button>
      </div>
    `;

    bindShareCopyButtons(sharePanel);
}

function bindShareCopyButtons(scope = document) {
    scope.querySelectorAll('.share-copy-btn').forEach(button => {
        if (button.dataset.boundCopy === 'true') return;
        button.dataset.boundCopy = 'true';
        button.addEventListener('click', async () => {
            const text = button.getAttribute('data-share-copy') || window.location.href;
            try {
                await navigator.clipboard.writeText(text);
                button.textContent = 'コピーしました';
                window.setTimeout(() => {
                    button.textContent = button.closest('.share-panel-compare') ? '比較内容をコピー' : 'URLをコピー';
                }, 1400);
            } catch (error) {
                button.textContent = 'コピーできませんでした';
            }
        });
    });
}

function getCommuteSummary(studio) {
    if (!studio) return '通学情報あり';

    const access = studio.access || '';

    if (studio.features?.parking) return '車で通いやすい';
    if (/徒歩\d+分|駅徒歩|駅から徒歩|徒歩圏内|駅周辺/.test(access)) return '駅近・徒歩圏';
    if (/イオンモール|エミフル|フジグラン|高島屋|商業施設/.test(access)) return '商業施設内';
    if (/周辺|エリア|市内/.test(access)) return 'エリア情報あり';

    return '通学情報あり';
}

function getPricingVisibility(pricing) {
    if (!pricing) return '料金情報の掲載なし';
    if (pricing.minPrice > 0) return '料金公開あり';
    if (hasVisiblePricing(pricing)) return '料金表公開あり';
    return '料金情報の掲載なし';
}

function getCategoryLabel(category) {
    const labels = {
        Dance: 'ダンス',
        Piano: 'ピアノ',
        Programming: 'プログラミング',
        Gymnastics: '体操',
        Swimming: '水泳',
        Fitness: 'スポーツジム',
        Boxing: 'ボクシング',
        Kendo: '剣道',
        Yoga: 'ヨガ・ピラティス',
        Cooking: '料理教室',
        English: '英会話',
        CramSchool: '学習塾',
        Calligraphy: '書道',
        Soroban: 'そろばん',
        Art: 'アート・絵画',
        Finance: '金融・投資'
    };
    return labels[category] || category;
}

function getListingType(studio) {
    return studio?.listingType || 'school';
}

function getListingTypeLabel(studioOrType) {
    const type = typeof studioOrType === 'string' ? studioOrType : getListingType(studioOrType);
    const labels = {
        school: '教室・スクール',
        seminar: 'セミナー',
        study_group: '勉強会',
        workshop: 'ワークショップ',
        online_course: 'オンライン講座',
        event: 'イベント',
        certification_course: '資格講座'
    };
    return labels[type] || '学び情報';
}

function normalizeRelatedGuide(guide) {
    if (!guide) return null;

    if (typeof guide === 'string') {
        return {
            href: guide,
            title: '関連ガイドを見る',
            description: 'この掲載情報に近い既存記事です。'
        };
    }

    if (typeof guide === 'object' && guide.href) {
        return {
            href: guide.href,
            title: guide.title || '関連ガイドを見る',
            description: guide.description || 'この掲載情報に近い既存記事です。'
        };
    }

    return null;
}

function getAudienceSummary(features) {
    if (!features) return '対象案内なし';
    if (features.kidsClass && features.adultClass) return '子ども・大人';
    if (features.kidsClass) return '子ども中心';
    if (features.adultClass) return '大人中心';
    return '対象案内なし';
}

function getCardAccessSummary(access) {
    if (!access) return 'アクセスは公式サイトで確認';
    if (/詳細は公式サイト/.test(access)) return 'アクセスは公式サイトで確認';

    const compact = access
        .replace(/（[^）]*）/g, '')
        .replace(/\s+/g, ' ')
        .trim();

    if (compact.length <= 24) return compact;

    const split = compact.split(/、|・|\/|\/|　/).map(part => part.trim()).filter(Boolean);
    if (split.length > 0 && split[0].length >= 6) return split[0];

    return `${compact.slice(0, 24).trim()}...`;
}

function getCardDescriptionSummary(description) {
    if (!description) return '';
    if (description.length <= 72) return description;
    return `${description.slice(0, 72).trim()}...`;
}

function getDecisionReason(studio) {
    if (!studio || !studio.features) return '公式サイトと特徴を見ながら比較しやすい教室です。';

    const { features, genres = [] } = studio;
    const commuteSummary = getCommuteSummary(studio);

    if (features.beginnerFriendly === '◎') {
        return `${commuteSummary}で、初心者でも始めやすい条件がそろっています。`;
    }

    if (features.kidsClass && features.adultClass) {
        return '子どもも大人も通いやすく、家族で検討しやすい教室です。';
    }

    if (features.kidsClass) {
        return 'キッズ向けクラスがあり、初めての習い事候補に入れやすい教室です。';
    }

    if (features.parking) {
        return '駐車場があり、車で通いたい人に向いています。';
    }

    if (genres.length >= 2) {
        return `${genres[0]}以外の選択肢もあり、比較しながら選びやすい教室です。`;
    }

    return '公式サイトを見ながら特徴を比較しやすい教室です。';
}

function getExperienceReportMarkup(studio) {
    const report = studio?.experienceReport;
    if (!report) return '';

    const checkpoints = Array.isArray(report.checkpoints)
        ? report.checkpoints.map(point => `<span class="card-meta-chip card-meta-chip-soft">${point}</span>`).join('')
        : '';

    return `
        <section class="modal-experience-section">
            <div class="modal-experience-head">
                <span class="results-kicker">VISIT NOTE</span>
                <strong>${report.label || '体験メモ'}</strong>
            </div>
            <p class="modal-experience-copy">${report.summary || ''}</p>
            ${checkpoints ? `
                <div class="modal-experience-points">
                    <span class="modal-experience-label">体験前に見たいポイント</span>
                    <div class="card-meta-chips">${checkpoints}</div>
                </div>
            ` : ''}
        </section>
    `;
}

function normalizeReviewTendencyItem(item) {
    if (!item) return null;
    return {
        icon: item.icon || '💬',
        title: item.title || '',
        description: item.description || '',
        tags: Array.isArray(item.tags) ? item.tags.slice(0, 3) : []
    };
}

function buildDefaultReviewTendencies(studio) {
    const categoryLabelMap = {
        Dance: 'レッスン',
        Piano: '個別レッスン',
        Programming: '学習ペース',
        English: '英会話レッスン',
        Fitness: '通う習慣',
        Boxing: '運動習慣',
        Yoga: 'レッスン',
        CramSchool: '学習サポート',
        Finance: 'マンツーマンレッスン',
        Calligraphy: '教室の進め方',
        Soroban: '学習ペース'
    };

    const lessonLabel = categoryLabelMap[studio?.category] || 'レッスン';
    const trialStatus = getTrialStatus(studio);
    const commuteSummary = getCommuteSummary(studio);
    const beginnerFriendly = studio?.features?.beginnerFriendly || '○';
    const hasParking = Boolean(studio?.features?.parking);
    const genres = Array.isArray(studio?.genres) ? studio.genres : [];
    const audienceTags = [];

    if (studio?.features?.adultClass) audienceTags.push('#社会人向け');
    if (studio?.features?.kidsClass) audienceTags.push('#親子で検討しやすい');
    if (trialStatus !== '体験案内の記載なし') audienceTags.push('#体験しやすい');

    const beginnerDescription = beginnerFriendly === '◎'
        ? `${lessonLabel}の入り口が分かりやすく、初めてでも一歩目を踏み出しやすいという傾向で見られます。`
        : `${lessonLabel}の流れが想像しやすく、未経験でも雰囲気をつかみながら検討しやすい傾向です。`;

    const atmosphereDescription = genres.length >= 2
        ? `${genres[0]}だけでなく複数ジャンルに触れられる環境があり、堅すぎず入りやすい雰囲気として受け取られやすい傾向です。`
        : `スタッフや講師との距離感が近すぎず遠すぎず、落ち着いて始めやすい雰囲気として見られやすい傾向です。`;

    const environmentDescription = hasParking
        ? `${commuteSummary}や体験導線が判断材料になりやすく、週1ペースでも生活に入れやすい環境として整理しやすいです。`
        : `${commuteSummary}や時間帯の組みやすさが判断材料になりやすく、無理なく続ける前提で比較しやすい環境です。`;

    return [
        {
            icon: '🔰',
            title: '初心者でも通いやすい',
            description: beginnerDescription,
            tags: Array.from(new Set(['#初心者向け', ...audienceTags])).slice(0, 3)
        },
        {
            icon: '🤝',
            title: 'アットホームな雰囲気',
            description: atmosphereDescription,
            tags: Array.from(new Set(['#雰囲気を見たい', studio?.features?.adultClass ? '#大人向け' : '#子ども向け', '#入りやすい'])).slice(0, 3)
        },
        {
            icon: '🗓️',
            title: '継続しやすいレッスン環境',
            description: environmentDescription,
            tags: Array.from(new Set([hasParking ? '#通いやすい' : '#生活に入れやすい', trialStatus !== '体験案内の記載なし' ? '#体験しやすい' : '#比較しやすい', '#続けやすさ重視'])).slice(0, 3)
        }
    ];
}

function getReviewTendencyItems(studio) {
    const customItems = Array.isArray(studio?.reviewTendencies)
        ? studio.reviewTendencies.map(normalizeReviewTendencyItem).filter(Boolean)
        : [];

    const items = customItems.length >= 3 ? customItems.slice(0, 3) : buildDefaultReviewTendencies(studio);
    return items.filter(item => item?.title && item?.description);
}

function getReviewTrendMarkup(studio) {
    const items = getReviewTendencyItems(studio);
    if (items.length === 0) return '';

    return `
        <section class="modal-review-section">
            <div class="modal-review-head">
                <strong>口コミ・評判の傾向</strong>
                <p>SNSやWeb上の声をもとに、雰囲気や向いている人を整理しています。</p>
            </div>
            <div class="modal-review-grid">
                ${items.map(item => `
                    <article class="modal-review-card">
                        <div class="modal-review-icon" aria-hidden="true">${item.icon}</div>
                        <div class="modal-review-body">
                            <h3 class="modal-review-title">${item.title}</h3>
                            <p class="modal-review-copy">${item.description}</p>
                            ${item.tags.length ? `
                                <div class="card-meta-chips modal-review-tags">
                                    ${item.tags.map(tag => `<span class="card-meta-chip card-meta-chip-soft">${tag}</span>`).join('')}
                                </div>
                            ` : ''}
                        </div>
                    </article>
                `).join('')}
            </div>
            <p class="modal-review-note">※口コミはSNS・Web上の情報をもとに整理した傾向です。個人の感想を含むため、最新情報は公式サイトをご確認ください。</p>
        </section>
    `;
}

function getInlineGuideLinksForStudio(studio) {
    if (!studio) return [];

    const guides = [];
    const seen = new Set();
    const pushGuide = (guide) => {
        if (!guide || seen.has(guide.href)) return;
        seen.add(guide.href);
        guides.push(guide);
    };

    if (Array.isArray(studio.relatedGuides)) {
        studio.relatedGuides
            .map(normalizeRelatedGuide)
            .forEach(pushGuide);
    }

    const cityGuideMap = {
        '今治市': { href: '/recommendations/imabari-lessons/', title: '今治の習い事ガイド', description: '地域全体で候補を広げて見られます。' },
        '新居浜市': { href: '/recommendations/niihama-lessons/', title: '新居浜の習い事ガイド', description: '新居浜でまず見たい入口記事です。' },
        '松前町': { href: '/recommendations/masaki-lessons/', title: '松前町の習い事ガイド', description: '松前町で探し始める人向けです。' },
        '東温市': { href: '/recommendations/toon-english/', title: '東温市の地域特集', description: '東温市で年齢や始めやすさを見比べられます。' },
        '伊予市': { href: '/recommendations/iyo-programming/', title: '伊予市の地域特集', description: '伊予市で始めやすい候補を先に見られます。' },
        '四国中央市': { href: '/recommendations/shikokuchuo-english/', title: '四国中央市の地域特集', description: '四国中央市の比較記事へ進めます。' },
        '西条市': { href: '/recommendations/saijo-dance/', title: '西条市の地域特集', description: '西条市で比較を始める入口です。' },
        '宇和島市': { href: '/recommendations/uwajima-swimming/', title: '宇和島市の地域特集', description: '宇和島市の地域比較へ進めます。' }
    };

    const categoryGuideMap = {
        Dance: { href: '/recommendations/matsuyama-dance/', title: 'ダンス特集も見る', description: 'ダンス全体の比較軸を補助的に確認できます。' },
        Piano: { href: '/recommendations/matsuyama-piano/', title: 'ピアノ特集も見る', description: '子ども・大人の違いを補助的に見比べやすいです。' },
        Programming: { href: '/recommendations/matsuyama-programming/', title: 'プログラミング特集も見る', description: '教材や対象年齢の違いを補助的に整理できます。' },
        English: { href: '/recommendations/matsuyama-english/', title: '英会話特集も見る', description: '子ども向けと大人向けを横断で補助的に見られます。' },
        Fitness: { href: '/recommendations/matsuyama-fitness/', title: 'ジム特集も見る', description: '初心者向けの比較を補助的にまとめています。' },
        Boxing: { href: '/recommendations/matsuyama-boxing/', title: 'ボクシング特集も見る', description: '初心者向けと通いやすさの比較に進めます。' },
        Yoga: { href: '/recommendations/matsuyama-yoga-pilates/', title: 'ヨガ・ピラティス特集も見る', description: '初心者向けと通いやすさの比較に進めます。' },
        CramSchool: { href: '/recommendations/matsuyama-cram-school/', title: '学習塾特集も見る', description: '通いやすさと学年感を補助的に比較できます。' },
        Calligraphy: { href: '/recommendations/matsuyama-calligraphy/', title: '書道特集も見る', description: '子ども・大人の両方を補助的に見比べられます。' },
        Soroban: { href: '/recommendations/matsuyama-soroban/', title: 'そろばん特集も見る', description: '通いやすさを含めて補助的に比較できます。' }
    };

    pushGuide(cityGuideMap[studio.city]);

    if (studio.features?.kidsClass) {
        pushGuide({ href: '/recommendations/ehime-age-lessons/', title: '年齢別ガイドも見る', description: '今の年齢に近い入口を補助的に探せます。' });
    }

    if (studio.features?.kidsClass && !studio.features?.adultClass) {
        pushGuide({ href: '/recommendations/ehime-kids-lessons/', title: '子ども向けガイドも見る', description: '幼児・小学生向けの入口を補助的にまとめています。' });
    }

    if (studio.features?.adultClass && !studio.features?.kidsClass) {
        pushGuide({ href: '/recommendations/ehime-adult-lessons/', title: '大人向けガイドも見る', description: '学び直しや趣味の入口を補助的に見られます。' });
    }

    if (['◎', '〇'].includes(studio.features?.beginnerFriendly)) {
        pushGuide({ href: '/recommendations/ehime-beginner-lessons/', title: '初心者向けガイドも見る', description: '初めてでも始めやすい候補を補助的にまとめています。' });
    }

    pushGuide(categoryGuideMap[studio.category]);

    return guides.slice(0, 1);
}

/**
 * Search Functionality
 */
function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');

    if (!searchInput || !searchBtn) return;

    const performSearch = () => {
        const query = searchInput.value.toLowerCase().trim();
        currentFilterState.searchQuery = query;
        syncSearchInputs(query);
        scheduleApplyFilters();
        scrollToResultsZone();
    };

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    // voice search using Web Speech API
    const voiceBtn = document.getElementById('voice-btn');
    if (voiceBtn && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognizer = new SpeechRecognition();
        recognizer.lang = 'ja-JP';
        recognizer.interimResults = false;
        recognizer.maxAlternatives = 1;

        voiceBtn.addEventListener('click', () => {
            recognizer.start();
            voiceBtn.textContent = '🎙️';
        });

        recognizer.addEventListener('result', (event) => {
            const transcript = event.results[0][0].transcript.trim();
            searchInput.value = transcript;
            performSearch();
        });

        recognizer.addEventListener('end', () => {
            voiceBtn.textContent = '🎤';
        });
    } else if (document.getElementById('voice-btn')) {
        // hide button if API unavailable
        document.getElementById('voice-btn').style.display = 'none';
    }
}

function syncSearchInputs(query) {
    const normalized = query || '';
    const searchInput = document.getElementById('search-input');
    const heroKeywordInput = document.getElementById('hero-keyword-input');
    if (searchInput && searchInput.value !== normalized) searchInput.value = normalized;
    if (heroKeywordInput && heroKeywordInput.value !== normalized) heroKeywordInput.value = normalized;
}

/**
 * Filter State and Logic
 */
let currentFilterState = {
    category: 'all',
    subFilter: 'all', // 'all', 'HIPHOP', 'K-POP', 'POP', 'JAZZ', 'LOCK', 'コンテンポラリー', 'Kids', 'parking'
    city: 'all',       // 'all', '松山市', '今治市', '新居浜市'
    area: 'all',
    searchQuery: '',   // Search query string
    quickFilters: [],
    sort: 'recommended'
};
let previousFilterSnapshot = JSON.stringify(currentFilterState);
let recentFilterChanges = [];
let scheduledFilterFrame = 0;

function rememberFilterChanges() {
    const previous = JSON.parse(previousFilterSnapshot);
    const changed = [];
    ['category', 'subFilter', 'city', 'area', 'searchQuery'].forEach(key => {
        if (previous[key] !== currentFilterState[key]) changed.push(key);
    });
    const previousQuick = new Set(previous.quickFilters || []);
    const currentQuick = new Set(currentFilterState.quickFilters || []);
    new Set([...previousQuick, ...currentQuick]).forEach(key => {
        if (previousQuick.has(key) !== currentQuick.has(key)) changed.push(`quick:${key}`);
    });
    changed.forEach(key => {
        recentFilterChanges = [...recentFilterChanges.filter(item => item !== key), key].slice(-8);
    });
    previousFilterSnapshot = JSON.stringify(currentFilterState);
}

function resetSearchFilters() {
    document.getElementById('clear-filters-btn')?.click();
}

function showResultsSkeleton() {
    const grid = document.getElementById('studios-grid');
    if (!grid) return;
    grid.innerHTML = Array.from({ length: 3 }, () => '<div class="results-skeleton-card" aria-hidden="true"></div>').join('');
}

function scheduleApplyFilters() {
    showResultsSkeleton();
    if (scheduledFilterFrame) window.cancelAnimationFrame(scheduledFilterFrame);
    scheduledFilterFrame = window.requestAnimationFrame(() => {
        scheduledFilterFrame = 0;
        applyFilters();
    });
}

const filterLabelMap = {
    Dance: 'ダンス',
    Piano: 'ピアノ',
    Programming: 'プログラミング',
    Gymnastics: '体操',
    Swimming: '水泳',
    Fitness: 'スポーツジム',
    Boxing: 'ボクシング',
    Kendo: '剣道',
    Yoga: 'ヨガ・ピラティス',
    Cooking: '料理教室',
    English: '英会話',
    CramSchool: '学習塾',
    Calligraphy: '書道',
    Soroban: 'そろばん',
    Art: 'アート・絵画',
    Finance: '金融・投資',
    Kids: 'キッズ対応',
    parking: '駐車場あり',
    Minecraft: 'マイクラ',
    Robot: 'ロボット・工作',
    Acrobat: 'アクロバット',
    Baby: 'ベビー対応',
    kids: '子ども向け',
    adult: '大人向け',
    beginner: '初心者向け',
    price_under_5000: '5,000円以下',
    preschool: '幼児向け',
    free_trial: '無料体験あり',
    weekend: '土日・週末',
    female_teacher: '女性講師',
    kids_lessons: '子どもの習い事',
    adult_lessons: '大人の習い事',
    seminar_learning: 'セミナー',
    study_group_learning: '勉強会',
    workshop_learning: 'ワークショップ',
    online_learning: 'オンライン講座',
    certification: '資格学習',
    ai_it: 'AI・IT学習',
    business_skill: 'ビジネススキル',
    language_learning: '語学学習',
    side_job_career: '副業・キャリア学習',
    beginner_friendly: '初心者でも入りやすい',
    age_fit: '年齢に合う',
    adult_friendly: '大人が続けやすい',
    commute_fit: '通いやすい',
    schedule_fit: '時間帯が合う',
    price_clarity: '料金が分かりやすい',
    trial_available: '体験しやすい',
    online_fit: 'オンライン対応',
    credential_outcome: '資格につながる',
    career_outcome: 'キャリアにつながる',
    community_fit: '仲間と学べる',
    HIPHOP: 'HIPHOP',
    'K-POP': 'K-POP',
    POP: 'POP',
    JAZZ: 'JAZZ',
    LOCK: 'LOCK',
    コンテンポラリー: 'コンテンポラリー',
    all: 'すべて'
};

const audienceQuickFilters = new Set(['kids', 'adult']);

function getQuickFilterCount(filterKey, data = window.studiosData || []) {
    if (!filterKey || !Array.isArray(data)) return 0;
    return data.filter(studio => matchesQuickFilter(studio, filterKey)).length;
}

function isQuickFilterAvailable(filterKey, data = window.studiosData || []) {
    return getQuickFilterCount(filterKey, data) > 0;
}

function initHeroStats(data) {
    const totalCount = document.getElementById('hero-total-count');
    const categoryCount = document.getElementById('hero-category-count');
    const cityCount = document.getElementById('hero-city-count');

    if (totalCount) totalCount.textContent = `${data.length}件`;
    if (categoryCount) categoryCount.textContent = `${new Set(data.map(studio => studio.category)).size}カテゴリ`;
    if (cityCount) cityCount.textContent = `${new Set(data.map(studio => studio.city)).size}エリア`;
}

function initCategoryCounts(data) {
    const counts = data.reduce((acc, studio) => {
        acc[studio.category] = (acc[studio.category] || 0) + 1;
        return acc;
    }, {});

    document.querySelectorAll('.category-btn').forEach(button => {
        const category = button.getAttribute('data-category');
        const count = counts[category] || 0;
        const label = button.textContent.trim();
        button.innerHTML = `${label}<span class="filter-count">${count}</span>`;
    });

    document.querySelectorAll('[data-quick-filter]').forEach(button => {
        const filterKey = button.getAttribute('data-quick-filter');
        const count = getQuickFilterCount(filterKey, data);
        const existingCount = button.querySelector('.filter-count');
        if (existingCount) existingCount.remove();
        const countEl = document.createElement('span');
        countEl.className = 'filter-count';
        countEl.textContent = count;
        button.appendChild(countEl);
        button.classList.toggle('is-unavailable', count === 0);
        button.toggleAttribute('disabled', count === 0);
        button.setAttribute('aria-disabled', String(count === 0));
    });
}

function initAreaCounts(data) {
    document.querySelectorAll('.city-btn[data-city]').forEach(button => {
        const key = button.getAttribute('data-city');
        const targetCities = cityRegionMap[key];
        const count = key === 'all'
            ? data.length
            : data.filter(studio => targetCities ? targetCities.includes(studio.city) : studio.city === key).length;

        let countBadge = button.querySelector('.area-count');
        if (!countBadge) {
            countBadge = document.createElement('span');
            countBadge.className = 'area-count';
            countBadge.setAttribute('aria-hidden', 'true');
            button.appendChild(countBadge);
        }
        countBadge.textContent = `${count}件`;
        button.setAttribute('aria-label', `${key === 'all' ? 'すべてのエリア' : key}、掲載${count}件`);
    });
}

function getStudioFilterText(studio) {
    return [
        studio?.name || '',
        studio?.description || '',
        studio?.access || '',
        studio?.area || '',
        studio?.pricing?.system || '',
        studio?.pricing?.note || '',
        Array.isArray(studio?.genres) ? studio.genres.join(' ') : '',
        Array.isArray(studio?.checkpoints) ? studio.checkpoints.join(' ') : '',
        Array.isArray(studio?.learningNeeds) ? studio.learningNeeds.join(' ') : '',
        Array.isArray(studio?.decisionFactors) ? studio.decisionFactors.join(' ') : ''
    ].join(' ');
}

function hasWeekendOpen(studio) {
    if (typeof studio?.features?.weekendOpen === 'boolean') {
        return studio.features.weekendOpen;
    }

    const text = getStudioFilterText(studio);
    return /土日|土曜|日曜|週末|土・日|土日月|24時間|24h/.test(text);
}

function hasFemaleTeacher(studio) {
    if (typeof studio?.features?.femaleTeacher === 'boolean') {
        return studio.features.femaleTeacher;
    }

    return /女性講師|女性の先生|女の先生|女性インストラクター|女性トレーナー/.test(getStudioFilterText(studio));
}

function getParkingCapacity(studio) {
    const capacity = studio?.features?.parkingCapacity;
    if (['large', 'standard', 'unknown', 'none'].includes(capacity)) {
        return capacity;
    }

    if (!studio?.features?.parking) {
        return 'none';
    }

    const text = getStudioFilterText(studio);
    if (/大型駐車場|商業施設|ショッピング|フジ|イオン|エミフル|ジョー・プラ|ワールドプラザ/.test(text)) {
        return 'large';
    }

    if (/駐車場完備|無料駐車場|駐車場あり|駐車場付き/.test(text)) {
        return 'standard';
    }

    return 'unknown';
}

function getParkingStatusLabel(studio) {
    const parkingCapacity = getParkingCapacity(studio);
    if (parkingCapacity === 'large') return '駐車場広め';
    if (parkingCapacity === 'standard') return '駐車場あり';
    return '駐車場要確認';
}

function matchesQuickFilter(studio, filterKey) {
    const text = getStudioFilterText(studio);

    switch (filterKey) {
        case 'kids':
            return Boolean(studio?.features?.kidsClass);
        case 'adult':
            return Boolean(studio?.features?.adultClass);
        case 'beginner':
            return ['◎', '〇'].includes(studio?.features?.beginnerFriendly);
        case 'parking':
            return Boolean(studio?.features?.parking);
        case 'parking_large':
            return getParkingCapacity(studio) === 'large';
        case 'price_under_5000':
            return Number(studio?.pricing?.minPrice || 0) > 0 && Number(studio.pricing.minPrice) <= 5000;
        case 'preschool':
            return /幼児|未就学|ベビー|園児|年少|年中|年長|1歳|2歳|3歳|4歳|5歳|6歳|Baby/.test(text);
        case 'free_trial':
            // Match the same listing evidence as the trial badge; checkpoints alone are not evidence of availability.
            return getTrialStatus(studio) === '無料体験あり';
        case 'weekend':
            return hasWeekendOpen(studio);
        case 'female_teacher':
            return hasFemaleTeacher(studio);
        default:
            return true;
    }
}

function initFilters() {
    const categoryBtns = document.querySelectorAll('.category-btn');
    const subBtns = document.querySelectorAll('.sub-btn');
    const cityBtns = document.querySelectorAll('.city-btn');
    const audienceBtns = document.querySelectorAll('.finder-audience-btn');
    const advancedFilterBtns = document.querySelectorAll('.advanced-filter-btn');
    const finderDetails = document.getElementById('finder-details');
    const areaOtherPrefectures = document.getElementById('area-other-prefectures');
    const categoryFilterRow = document.getElementById('category-filter-row');
    const categoryExpandBtn = document.getElementById('category-expand-btn');
    const danceSubfilterExpandBtn = document.getElementById('dance-subfilter-expand-btn');
    const areaCityPanel = document.getElementById('area-city-panel');
    const areaCityPanelHead = document.getElementById('area-city-panel-head');
    const areaCityPanelTitle = document.getElementById('area-city-panel-title');
    const areaCityGroups = document.querySelectorAll('[data-region-cities]');
    const areaStepRegion = document.getElementById('finder-area-step-region');
    const areaStepCity = document.getElementById('finder-area-step-city');
    const areaStepNear = document.getElementById('finder-area-step-near');
    const areaStatusTitle = document.getElementById('finder-area-status-title');
    const areaStatusCopy = document.getElementById('finder-area-status-copy');
    const areaLocalPanel = document.getElementById('area-local-panel');
    const areaLocalButtons = document.getElementById('area-local-buttons');
    const areaLocalPanelTitle = document.getElementById('area-local-panel-title');
    const areaLocalPanelNote = document.getElementById('area-local-panel-note');
    const areaSection = document.getElementById('finder-area-section');
    const areaNote = document.getElementById('finder-area-note');
    const categoryStatusTitle = document.getElementById('finder-category-status-title');
    const categoryStatusCopy = document.getElementById('finder-category-status-copy');
    const subfilterStatus = document.getElementById('finder-subfilter-status');
    const subfilterStatusTitle = document.getElementById('finder-subfilter-title');
    const subfilterStatusCopy = document.getElementById('finder-subfilter-copy');
    const danceFilters = document.getElementById('sub-filters');
    const progFilters = document.getElementById('sub-filters-prog');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    const finderResultsCta = document.getElementById('finder-results-cta');
    const finderResultsCtaBtn = document.getElementById('finder-results-cta-btn');
    const sortSelect = document.getElementById('sort-select');
    const subFilterGroups = [danceFilters, progFilters, document.getElementById('sub-filters-gym'), document.getElementById('sub-filters-swim')].filter(Boolean);

    const entryParams = new URLSearchParams(window.location.search);
    const entryCity = entryParams.get('city');
    const entryCategory = entryParams.get('category');
    const entryAudience = entryParams.get('audience');
    const entryFeature = entryParams.get('feature');
    const entrySort = entryParams.get('sort');
    const entryStudio = window.studiosData.find(studio => studio.id === entryParams.get('school'));
    const availableCities = new Set([
        ...Array.from(cityBtns).map(button => button.getAttribute('data-city')),
        ...(window.studiosData || []).map(studio => studio.city)
    ]);
    const availableCategories = new Set(Array.from(categoryBtns).map(button => button.getAttribute('data-category')));

    if (entryCity && availableCities.has(entryCity)) {
        currentFilterState.city = entryCity;
    }
    if (entryCategory && availableCategories.has(entryCategory)) {
        currentFilterState.category = entryCategory;
    }
    if (entryStudio) {
        currentFilterState.city = entryStudio.city;
        currentFilterState.category = entryStudio.category;
    }
    if (entryAudience && audienceQuickFilters.has(entryAudience)) {
        currentFilterState.quickFilters = [
            ...currentFilterState.quickFilters.filter(filterKey => !audienceQuickFilters.has(filterKey)),
            entryAudience
        ];
    }
    if (entryFeature && isQuickFilterAvailable(entryFeature)) {
        currentFilterState.quickFilters = [
            ...currentFilterState.quickFilters.filter(filterKey => filterKey !== entryFeature),
            entryFeature
        ];
    }
    if (entrySort && sortSelect && Array.from(sortSelect.options).some(option => option.value === entrySort)) {
        currentFilterState.sort = entrySort;
        sortSelect.value = entrySort;
    }

    function getScopedStudiosForAreaFilter(selectedCity) {
        if (!window.studiosData || selectedCity === 'all' || cityRegionMap[selectedCity]) return [];

        let scoped = window.studiosData.filter(studio => studio.city === selectedCity);

        if (currentFilterState.category !== 'all') {
            scoped = scoped.filter(studio => studio.category === currentFilterState.category);
        }

        if (currentFilterState.subFilter !== 'all') {
            const sf = currentFilterState.subFilter;
            if (sf === 'parking') {
                scoped = scoped.filter(studio => studio.features?.parking);
            } else if (sf === 'Kids') {
                scoped = scoped.filter(studio => studio.features?.kidsClass);
            } else {
                scoped = scoped.filter(studio => studio.genres.includes(sf));
            }
        }

        currentFilterState.quickFilters.forEach(filterKey => {
            scoped = scoped.filter(studio => matchesQuickFilter(studio, filterKey));
        });

        return scoped;
    }

    function syncAdvancedFilterButtons() {
        currentFilterState.quickFilters = currentFilterState.quickFilters.filter(filterKey => isQuickFilterAvailable(filterKey));
        advancedFilterBtns.forEach(button => {
            const filterKey = button.getAttribute('data-quick-filter');
            const active = currentFilterState.quickFilters.includes(filterKey);
            const available = isQuickFilterAvailable(filterKey);
            button.classList.toggle('active', active);
            button.classList.toggle('is-unavailable', !available);
            button.toggleAttribute('disabled', !available);
            button.setAttribute('aria-disabled', String(!available));
            button.setAttribute('aria-pressed', String(active));
        });
        if (finderDetails && advancedFilterBtns.length > 0) {
            const hasSelectedDetail = Array.from(advancedFilterBtns).some(button => button.classList.contains('active'));
            if (hasSelectedDetail) finderDetails.open = true;
        }
    }

    function syncAreaLocalPanel(selectedCity) {
        if (!areaLocalPanel || !areaLocalButtons || !areaLocalPanelTitle || !areaLocalPanelNote) return;

        const scoped = getScopedStudiosForAreaFilter(selectedCity);
        const isExactCity = selectedCity !== 'all' && !cityRegionMap[selectedCity];

        if (!isExactCity || scoped.length === 0) {
            areaLocalPanel.hidden = true;
            areaLocalButtons.innerHTML = '';
            currentFilterState.area = 'all';
            return;
        }

        const areaCounts = scoped.reduce((acc, studio) => {
            const area = studio.area || '';
            if (!area) return acc;
            acc[area] = (acc[area] || 0) + 1;
            return acc;
        }, {});

        const areaEntries = Object.entries(areaCounts)
            .sort((a, b) => {
                const countDiff = b[1] - a[1];
                if (countDiff !== 0) return countDiff;
                return a[0].localeCompare(b[0], 'ja');
            })
            .slice(0, 6);

        const validAreas = new Set(areaEntries.map(([area]) => area));
        if (!validAreas.has(currentFilterState.area)) {
            currentFilterState.area = 'all';
        }

        areaLocalPanel.hidden = areaEntries.length === 0;
        areaLocalPanelTitle.textContent = `${selectedCity}の近いエリア`;
        areaLocalPanelNote.textContent = '家や学校、職場に近い場所が決まっているなら、周辺まで絞ると続けやすさを見やすくなります。';
        areaLocalButtons.innerHTML = `
            <button class="filter-btn area-local-btn ${currentFilterState.area === 'all' ? 'active' : ''}" type="button" data-area="all">近いエリアは未選択</button>
            ${areaEntries.map(([area, count]) => `
                <button class="filter-btn area-local-btn ${currentFilterState.area === area ? 'active' : ''}" type="button" data-area="${area}">${area}<span class="filter-count">${count}</span></button>
            `).join('')}
        `;
    }

    function syncCategoryStatus(selectedCategory) {
        if (!categoryStatusTitle || !categoryStatusCopy) return;

        if (selectedCategory === 'all') {
            categoryStatusTitle.textContent = '全体を表示中';
            categoryStatusCopy.textContent = 'まずは気になるジャンルを選ぶと、結果を絞り込めます。';
            return;
        }

        const label = getCategoryLabel(selectedCategory) || selectedCategory;
        const hasSubFilters = ['Dance', 'Programming', 'Gymnastics', 'Swimming'].includes(selectedCategory);
        const hasChosenCategory = selectedCategory !== 'all';

        if (areaSection) {
            areaSection.classList.toggle('is-ready', hasChosenCategory);
        }

        if (areaNote) {
            areaNote.textContent = hasChosenCategory
                ? '次にエリアを選ぶと、近い候補だけに絞れます。'
                : 'まずジャンルを選ぶと、次のエリア選択が分かりやすくなります。';
        }

        categoryStatusTitle.textContent = `${label}で絞り込み中`;
        categoryStatusCopy.textContent = hasSubFilters
            ? '必要なら下の条件も選んで、さらに絞り込めます。'
            : 'このままエリアを選ぶか、検索結果を見ると比較しやすいです。';
    }

    function syncSubfilterStatus(selectedCategory) {
        if (!subfilterStatus || !subfilterStatusTitle || !subfilterStatusCopy) return;

        if (selectedCategory === 'Dance') {
            subfilterStatus.hidden = false;
            subfilterStatusTitle.textContent = '追加で絞る';
            subfilterStatusCopy.textContent = 'ダンスの中で、K-POPやキッズ対応などの条件を足したいときだけ使えます。';
            return;
        }

        if (selectedCategory === 'Programming') {
            subfilterStatus.hidden = false;
            subfilterStatusTitle.textContent = '追加で絞る';
            subfilterStatusCopy.textContent = 'プログラミングの中で、マイクラやロボット系まで絞りたいときだけ使えます。';
            return;
        }

        if (selectedCategory === 'Gymnastics') {
            subfilterStatus.hidden = false;
            subfilterStatusTitle.textContent = '追加で絞る';
            subfilterStatusCopy.textContent = '体操の中で、キッズ専用やアクロバットなどを追加で絞れます。';
            return;
        }

        if (selectedCategory === 'Swimming') {
            subfilterStatus.hidden = false;
            subfilterStatusTitle.textContent = '追加で絞る';
            subfilterStatusCopy.textContent = '水泳の中で、ベビー対応やキッズ対応まで絞りたいときだけ使えます。';
            return;
        }

        subfilterStatus.hidden = true;
    }

    function syncAreaSelection(selectedCity) {
        const activeRegion = cityRegionMap[selectedCity]
            ? selectedCity
            : Object.keys(cityRegionMap).find(region => cityRegionMap[region].includes(selectedCity)) || 'all';

        if (selectedCity === 'all' || cityRegionMap[selectedCity]) {
            currentFilterState.area = 'all';
        }

        if (areaCityPanel) {
            areaCityPanel.hidden = activeRegion === 'all';
        }

        if (areaCityPanelHead) {
            areaCityPanelHead.hidden = activeRegion === 'all';
        }

        if (areaCityPanelTitle) {
            areaCityPanelTitle.textContent = activeRegion === 'all'
                ? '市町を選ぶ'
                : `${activeRegion}の市町を選ぶ`;
        }

        areaCityGroups.forEach(group => {
            group.hidden = activeRegion === 'all' || group.getAttribute('data-region-cities') !== activeRegion;
        });

        if (areaStepRegion) {
            areaStepRegion.classList.add('is-active');
        }

        if (areaStepCity) {
            areaStepCity.classList.toggle('is-active', activeRegion !== 'all');
        }

        if (areaStepNear) {
            areaStepNear.classList.toggle('is-active', selectedCity !== 'all' && !cityRegionMap[selectedCity]);
        }

        if (areaStatusTitle && areaStatusCopy) {
            if (selectedCity === 'all') {
                areaStatusTitle.textContent = 'すべてのエリア';
                areaStatusCopy.textContent = '都道府県を1つ選んでください。';
            } else if (cityRegionMap[selectedCity]) {
                areaStatusTitle.textContent = `選択中：${selectedCity}`;
                areaStatusCopy.textContent = `このまま検索できます。さらに絞る場合は、下の市町を選んでください。`;
            } else {
                areaStatusTitle.textContent = `選択中：${selectedCity}`;
                areaStatusCopy.textContent = `このエリアの教室を表示します。`;
            }
        }

        cityBtns.forEach(button => {
            const buttonCity = button.getAttribute('data-city');
            const isDetailButton = button.classList.contains('city-detail-btn');
            if (isDetailButton) {
                const isActive = buttonCity === selectedCity;
                button.classList.toggle('active', isActive);
                button.setAttribute('aria-pressed', String(isActive));
            } else {
                const isActive = buttonCity === selectedCity || (selectedCity !== 'all' && buttonCity === activeRegion);
                button.classList.toggle('active', isActive);
                button.setAttribute('aria-pressed', String(isActive));
            }
        });

        if (areaOtherPrefectures) {
            const selectedOtherPrefecture = areaOtherPrefectures.querySelector(`.city-btn[data-city="${selectedCity}"]`);
            if (selectedOtherPrefecture) areaOtherPrefectures.open = true;
        }

        syncAreaLocalPanel(selectedCity);
    }

    function syncAudienceButtons() {
        const selectedAudience = currentFilterState.quickFilters.includes('kids')
            ? 'kids'
            : currentFilterState.quickFilters.includes('adult')
                ? 'adult'
                : 'all';

        audienceBtns.forEach(button => {
            const active = button.getAttribute('data-audience') === selectedAudience;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    }

    if (categoryExpandBtn && categoryFilterRow) {
        categoryExpandBtn.addEventListener('click', () => {
            const expanded = categoryFilterRow.classList.toggle('is-expanded');
            categoryExpandBtn.setAttribute('aria-expanded', String(expanded));
            categoryExpandBtn.textContent = expanded ? '人気ジャンルだけに戻す' : 'ほかのジャンルを見る';
        });
    }

    if (danceSubfilterExpandBtn && danceFilters) {
        danceSubfilterExpandBtn.addEventListener('click', () => {
            const expanded = danceFilters.classList.toggle('is-expanded');
            danceSubfilterExpandBtn.setAttribute('aria-expanded', String(expanded));
            danceSubfilterExpandBtn.textContent = expanded ? '人気条件だけに戻す' : 'ほかの条件も見る';
        });
    }

    if (finderResultsCtaBtn) {
        finderResultsCtaBtn.addEventListener('click', () => {
            scrollToResultsZone();
        });
    }

    audienceBtns.forEach(button => {
        button.addEventListener('click', () => {
            const audience = button.getAttribute('data-audience') || 'all';
            const preservedFilters = currentFilterState.quickFilters.filter(filterKey => !audienceQuickFilters.has(filterKey));
            currentFilterState.quickFilters = audience === 'all'
                ? preservedFilters
                : [...preservedFilters, audience];
            syncAudienceButtons();
            syncHeroQuickSearchControls();
            scheduleApplyFilters();
        });
    });

    // 1. Category Buttons
    categoryBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.getAttribute('data-category') === currentFilterState.category));
        btn.addEventListener('click', () => {
            categoryBtns.forEach(b => {
                b.classList.remove('active');
                b.setAttribute('aria-pressed', 'false');
            });
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');

            if (btn.classList.contains('category-btn-extra') && categoryFilterRow && categoryExpandBtn) {
                categoryFilterRow.classList.add('is-expanded');
                categoryExpandBtn.setAttribute('aria-expanded', 'true');
                categoryExpandBtn.textContent = '人気ジャンルだけに戻す';
            }

            const cat = btn.getAttribute('data-category');
            currentFilterState.category = cat;
            syncHeroQuickSearchControls();
            syncAudienceButtons();
            syncCategoryStatus(cat);
            syncSubfilterStatus(cat);

            // Hide all sub-filters first
            if (danceFilters) danceFilters.style.display = 'none';
            if (progFilters) progFilters.style.display = 'none';

            const gymFilters = document.getElementById('sub-filters-gym');
            if (gymFilters) gymFilters.style.display = 'none';

            const swimFilters = document.getElementById('sub-filters-swim');
            if (swimFilters) swimFilters.style.display = 'none';

            // Show relevant sub-filters
            if (cat === 'Dance') {
                if (danceFilters) danceFilters.style.display = 'flex';
                if (danceSubfilterExpandBtn) danceSubfilterExpandBtn.hidden = false;
            } else if (cat === 'Programming') {
                if (progFilters) progFilters.style.display = 'flex';
                if (danceSubfilterExpandBtn) danceSubfilterExpandBtn.hidden = true;
            } else if (cat === 'Gymnastics') {
                if (gymFilters) gymFilters.style.display = 'flex';
                if (danceSubfilterExpandBtn) danceSubfilterExpandBtn.hidden = true;
            } else if (cat === 'Swimming') {
                if (swimFilters) swimFilters.style.display = 'flex';
                if (danceSubfilterExpandBtn) danceSubfilterExpandBtn.hidden = true;
            } else if (danceSubfilterExpandBtn) {
                danceSubfilterExpandBtn.hidden = true;
            }

            // Reset sub-filter state
            currentFilterState.subFilter = 'all';
            if (danceFilters) {
                danceFilters.classList.remove('is-expanded');
            }
            if (danceSubfilterExpandBtn) {
                danceSubfilterExpandBtn.setAttribute('aria-expanded', 'false');
                danceSubfilterExpandBtn.textContent = 'ほかの条件も見る';
            }
            subFilterGroups.forEach(group => {
                group.querySelectorAll('.sub-btn').forEach(button => {
                    button.classList.remove('active');
                    if (button.getAttribute('data-filter') === 'all') {
                        button.classList.add('active');
                    }
                });
            });

            syncAreaSelection(currentFilterState.city);
            scheduleApplyFilters();
        });
    });

    // 2. Sub-category Buttons (HIPHOP, Kids, Parking)
    subBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', String(btn.classList.contains('active')));
        btn.addEventListener('click', () => {
            const parent = btn.closest('.filters');
            if (parent) {
                parent.querySelectorAll('.sub-btn').forEach(button => {
                    button.classList.remove('active');
                    button.setAttribute('aria-pressed', 'false');
                });
            }
            btn.classList.add('active');
            btn.setAttribute('aria-pressed', 'true');

            currentFilterState.subFilter = btn.getAttribute('data-filter');
            syncAreaSelection(currentFilterState.city);
            scheduleApplyFilters();
        });
    });

    // 3. City Buttons
    cityBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            currentFilterState.city = btn.getAttribute('data-city');
            syncHeroQuickSearchControls();
            syncAreaSelection(currentFilterState.city);
            scheduleApplyFilters();
        });
    });

    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            currentFilterState.sort = sortSelect.value;
            scheduleApplyFilters();
        });
    }

    advancedFilterBtns.forEach(button => {
        button.setAttribute('aria-pressed', 'false');
        button.addEventListener('click', () => {
            if (button.disabled) return;
            const filterKey = button.getAttribute('data-quick-filter');
            if (!filterKey) return;
            if (!isQuickFilterAvailable(filterKey)) return;

            const active = currentFilterState.quickFilters.includes(filterKey);
            currentFilterState.quickFilters = active
                ? currentFilterState.quickFilters.filter(item => item !== filterKey)
                : [...currentFilterState.quickFilters, filterKey];

            syncAdvancedFilterButtons();
            syncHeroQuickSearchControls();
            syncAreaSelection(currentFilterState.city);
            scheduleApplyFilters();
        });
    });

    if (clearFiltersBtn) {
        clearFiltersBtn.addEventListener('click', () => {
            currentFilterState = {
                category: 'all',
                subFilter: 'all',
                city: 'all',
                area: 'all',
                searchQuery: '',
                quickFilters: [],
                sort: 'recommended'
            };

            const searchInput = document.getElementById('search-input');
            if (searchInput) searchInput.value = '';
            syncSearchInputs('');
            if (sortSelect) sortSelect.value = 'recommended';
            syncHeroQuickSearchControls();
            syncAudienceButtons();

            categoryBtns.forEach(button => {
                const active = button.getAttribute('data-category') === 'all';
                button.classList.toggle('active', active);
                button.setAttribute('aria-pressed', String(active));
            });

            cityBtns.forEach(button => {
                const active = button.getAttribute('data-city') === 'all';
                button.classList.toggle('active', active);
                button.setAttribute('aria-pressed', String(active));
            });

            subFilterGroups.forEach(group => {
                group.style.display = 'none';
                group.querySelectorAll('.sub-btn').forEach(button => {
                    const active = button.getAttribute('data-filter') === 'all';
                    button.classList.toggle('active', active);
                    button.setAttribute('aria-pressed', String(active));
                });
            });

            syncAdvancedFilterButtons();
            syncAreaSelection('all');
            syncCategoryStatus('all');
            syncSubfilterStatus('all');
            scheduleApplyFilters();
        });
    }

    categoryBtns.forEach(button => {
        const active = button.getAttribute('data-category') === currentFilterState.category;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });
    syncCategoryStatus(currentFilterState.category);
    syncSubfilterStatus(currentFilterState.category);
    syncAdvancedFilterButtons();
    syncAudienceButtons();
    syncAreaSelection(currentFilterState.city);

    if (areaLocalButtons) {
        areaLocalButtons.addEventListener('click', (event) => {
            const button = event.target.closest('.area-local-btn');
            if (!button) return;
            currentFilterState.area = button.getAttribute('data-area') || 'all';
            syncAreaSelection(currentFilterState.city);
            scheduleApplyFilters();
        });
    }
}

function syncHeroQuickSearchControls() {
    const citySelect = document.getElementById('hero-quick-city');
    const categorySelect = document.getElementById('hero-quick-category');
    const audience = currentFilterState.quickFilters.includes('kids')
        ? 'kids'
        : currentFilterState.quickFilters.includes('adult')
            ? 'adult'
            : 'all';

    if (citySelect && Array.from(citySelect.options).some(option => option.value === currentFilterState.city)) {
        citySelect.value = currentFilterState.city;
    }

    if (categorySelect && Array.from(categorySelect.options).some(option => option.value === currentFilterState.category)) {
        categorySelect.value = currentFilterState.category;
    }

    const audienceInput = document.querySelector(`input[name="hero-quick-audience"][value="${audience}"]`);
    if (audienceInput) audienceInput.checked = true;

    document.querySelectorAll('.finder-audience-btn').forEach(button => {
        const active = button.getAttribute('data-audience') === audience;
        button.classList.toggle('active', active);
        button.setAttribute('aria-pressed', String(active));
    });
}

function initHeroKeywordSearch() {
    const form = document.getElementById('hero-keyword-search');
    const input = document.getElementById('hero-keyword-input');
    if (!form || !input) return;

    input.value = currentFilterState.searchQuery || '';

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const query = input.value.toLowerCase().trim();
        currentFilterState.searchQuery = query;
        syncSearchInputs(query);
        scheduleApplyFilters();
        window.requestAnimationFrame(scrollToResultsZone);
    });
}

function initHeroQuickSearch() {
    const form = document.getElementById('hero-quick-search');
    const citySelect = document.getElementById('hero-quick-city');
    const categorySelect = document.getElementById('hero-quick-category');
    if (!form || !citySelect || !categorySelect) return;

    syncHeroQuickSearchControls();

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        const audienceInput = form.querySelector('input[name="hero-quick-audience"]:checked');
        const audience = audienceInput ? audienceInput.value : 'all';
        const preservedFilters = currentFilterState.quickFilters.filter(filterKey => !audienceQuickFilters.has(filterKey));
        currentFilterState.quickFilters = audience === 'all'
            ? preservedFilters
            : [...preservedFilters, audience];

        const categoryButton = document.querySelector(`.category-btn[data-category="${categorySelect.value}"]`);
        const cityButton = document.querySelector(`.city-btn[data-city="${citySelect.value}"]`);

        if (categoryButton) categoryButton.click();
        if (cityButton) cityButton.click();

        syncHeroQuickSearchControls();
        scheduleApplyFilters();
        window.requestAnimationFrame(scrollToResultsZone);
    });
}

const searchableCityCoordinates = {
    '松山市': [33.8392, 132.7657], '松前町': [33.7875, 132.7113], '東温市': [33.7908, 132.8717], '伊予市': [33.7575, 132.7039],
    '今治市': [34.0662, 132.9978], '新居浜市': [33.9603, 133.2834], '西条市': [33.9195, 133.1812], '四国中央市': [33.9808, 133.5492], '宇和島市': [33.2233, 132.5606],
    '高松市': [34.3428, 134.0466], '丸亀市': [34.2894, 133.7977], '坂出市': [34.3163, 133.8605], '宇多津町': [34.3104, 133.8255], '観音寺市': [34.1277, 133.6613], '三豊市': [34.1825, 133.7151], 'さぬき市': [34.3252, 134.1722], '東かがわ市': [34.2430, 134.3586],
    '徳島市': [34.0703, 134.5548], '鳴門市': [34.1726, 134.6089], '阿南市': [33.9218, 134.6595], '藍住町': [34.1266, 134.4958], '北島町': [34.1255, 134.5469], '松茂町': [34.1338, 134.5801],
    '高知市': [33.5597, 133.5311],
    '岡山市': [34.6551, 133.9195],
    '横浜市青葉区': [35.5608, 139.5372],
    '文京区': [35.7081, 139.7522],
    '長岡市': [37.4463, 138.8513]
};

function getCoordinateDistanceSquared(latitude, longitude, coordinates) {
    const latitudeDelta = latitude - coordinates[0];
    const longitudeScale = Math.cos(latitude * Math.PI / 180);
    const longitudeDelta = (longitude - coordinates[1]) * longitudeScale;
    return latitudeDelta * latitudeDelta + longitudeDelta * longitudeDelta;
}

function initNearbyCitySearch() {
    const button = document.getElementById('hero-nearby-btn');
    const status = document.getElementById('hero-nearby-status');
    const citySelect = document.getElementById('hero-quick-city');
    if (!button || !status || !citySelect) return;

    button.addEventListener('click', () => {
        if (!navigator.geolocation) {
            status.textContent = 'この端末では現在地を利用できません。市町を選んで検索してください。';
            return;
        }

        button.disabled = true;
        status.textContent = '現在地を確認しています…';
        navigator.geolocation.getCurrentPosition(position => {
            const { latitude, longitude } = position.coords;
            const nearestCity = Object.entries(searchableCityCoordinates).reduce((nearest, entry) => {
                const distance = getCoordinateDistanceSquared(latitude, longitude, entry[1]);
                return !nearest || distance < nearest.distance ? { city: entry[0], distance } : nearest;
            }, null)?.city;

            if (nearestCity && Array.from(citySelect.options).some(option => option.value === nearestCity)) {
                citySelect.value = nearestCity;
                status.textContent = `${nearestCity}を選びました。ジャンルや対象を選んで検索できます。`;
            }
            button.disabled = false;
        }, () => {
            status.textContent = '現在地を取得できませんでした。端末の位置情報設定を確認するか、市町を選んでください。';
            button.disabled = false;
        }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    });
}

function initLearningDiagnosis() {
    const toggle = document.getElementById('learning-diagnosis-toggle');
    const form = document.getElementById('learning-diagnosis-form');
    if (!toggle || !form) return;

    toggle.addEventListener('click', () => {
        const expanded = form.hidden;
        form.hidden = !expanded;
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.textContent = expanded ? '診断を閉じる' : '簡易診断をはじめる';
    });

    form.addEventListener('submit', event => {
        event.preventDefault();
        const audience = document.getElementById('diagnosis-audience')?.value || 'all';
        const category = document.getElementById('diagnosis-category')?.value || 'all';
        const priority = document.getElementById('diagnosis-priority')?.value || 'all';
        const diagnosisPriorityFilters = ['free_trial', 'beginner', 'parking', 'weekend'];
        const preservedFilters = currentFilterState.quickFilters.filter(filterKey => !audienceQuickFilters.has(filterKey) && !diagnosisPriorityFilters.includes(filterKey));
        currentFilterState.quickFilters = audience === 'all' ? preservedFilters : [...preservedFilters, audience];
        if (priority !== 'all') currentFilterState.quickFilters.push(priority);
        currentFilterState.category = category;
        currentFilterState.city = document.getElementById('hero-quick-city')?.value || 'all';
        syncHeroQuickSearchControls();
        scheduleApplyFilters();
        window.requestAnimationFrame(scrollToResultsZone);
    });
}

function scrollToResultsZone() {
    const resultsGrid = document.getElementById('studios-grid');
    const resultsZone = document.getElementById('results-zone');
    const firstResultCard = resultsGrid ? resultsGrid.querySelector('.card') : null;
    const target = firstResultCard || resultsGrid || resultsZone;
    if (!target) return;

    const top = target.getBoundingClientRect().top + window.scrollY - 96;
    window.scrollTo({
        top: Math.max(top, 0),
        behavior: 'smooth'
    });
}

function getFilteredStudios(ignoredFilter = '') {
    let filtered = window.studiosData;

    // Apply Search Filter
    if (currentFilterState.searchQuery && ignoredFilter !== 'searchQuery') {
        const query = currentFilterState.searchQuery;
        const queryTerms = query.split(/[\s\u3000]+/).filter(Boolean);
        filtered = filtered.filter(s => {
            const regionLabel = Object.keys(cityRegionMap).find(region => cityRegionMap[region].includes(s.city)) || '';
            const categoryLabel = getCategoryLabel(s.category);
            const listingType = getListingType(s);
            const listingTypeLabel = getListingTypeLabel(s);
            const genreLabels = s.genres.map(genre => filterLabelMap[genre] || genre).join(' ');
            const learningNeeds = Array.isArray(s.learningNeeds) ? s.learningNeeds : [];
            const decisionFactors = Array.isArray(s.decisionFactors) ? s.decisionFactors : [];
            const learningNeedLabels = learningNeeds.map(need => filterLabelMap[need] || need).join(' ');
            const decisionFactorLabels = decisionFactors.map(factor => filterLabelMap[factor] || factor).join(' ');
            const checkpoints = Array.isArray(s.checkpoints) ? s.checkpoints.join(' ') : '';
            // Search in visible user-facing fields
            const text = [
                s.name,
                s.description,
                s.fitSummary,
                s.city,
                s.area,
                s.access,
                categoryLabel,
                s.category,
                listingType,
                listingTypeLabel,
                s.genres.join(' '),
                genreLabels,
                learningNeeds.join(' '),
                learningNeedLabels,
                decisionFactors.join(' '),
                decisionFactorLabels,
                checkpoints,
                regionLabel
            ].join(' ').toLowerCase();
            return queryTerms.every(term => text.includes(term));
        });
    }

    // Apply Category Filter
    if (currentFilterState.category !== 'all' && ignoredFilter !== 'category') {
        filtered = filtered.filter(s => s.category === currentFilterState.category);
    }

    // Apply Sub-filter (Features or Genres)
    if (currentFilterState.subFilter !== 'all' && ignoredFilter !== 'subFilter') {
        const sf = currentFilterState.subFilter;
        if (sf === 'parking') {
            filtered = filtered.filter(s => s.features.parking);
        } else if (sf === 'Kids') {
            filtered = filtered.filter(s => s.features.kidsClass);
        } else {
            filtered = filtered.filter(s => s.genres.includes(sf));
        }
    }

    // Apply City Filter
    if (currentFilterState.city !== 'all' && ignoredFilter !== 'city') {
        const regionCities = cityRegionMap[currentFilterState.city];
        filtered = filtered.filter(s => regionCities ? regionCities.includes(s.city) : s.city === currentFilterState.city);
    }

    if (currentFilterState.area !== 'all' && ignoredFilter !== 'area') {
        filtered = filtered.filter(s => s.area === currentFilterState.area);
    }

    currentFilterState.quickFilters.forEach(filterKey => {
        if (ignoredFilter === `quick:${filterKey}`) return;
        filtered = filtered.filter(studio => matchesQuickFilter(studio, filterKey));
    });

    return filtered;
}

function isInitialFilterState() {
    return currentFilterState.category === 'all'
        && currentFilterState.subFilter === 'all'
        && currentFilterState.city === 'all'
        && currentFilterState.area === 'all'
        && currentFilterState.searchQuery === ''
        && currentFilterState.quickFilters.length === 0
        && currentFilterState.sort === 'recommended';
}

function getInitialFeaturedStudios(data) {
    const categoryCounts = data.reduce((counts, studio) => {
        counts[studio.category] = (counts[studio.category] || 0) + 1;
        return counts;
    }, {});
    return sortStudios(data, 'recommended')
        .sort((a, b) => (categoryCounts[b.category] || 0) - (categoryCounts[a.category] || 0))
        .slice(0, 12);
}

function getRelaxationSuggestions() {
    const labels = {
        category: currentFilterState.category !== 'all' ? (filterLabelMap[currentFilterState.category] || currentFilterState.category) : '',
        subFilter: currentFilterState.subFilter !== 'all' ? (filterLabelMap[currentFilterState.subFilter] || currentFilterState.subFilter) : '',
        city: currentFilterState.city !== 'all' ? currentFilterState.city : '',
        area: currentFilterState.area !== 'all' ? currentFilterState.area : '',
        searchQuery: currentFilterState.searchQuery ? `キーワード「${currentFilterState.searchQuery}」` : ''
    };
    currentFilterState.quickFilters.forEach(key => {
        labels[`quick:${key}`] = filterLabelMap[key] || key;
    });
    const fallbackOrder = [
        ...currentFilterState.quickFilters.map(key => `quick:${key}`),
        'area', 'subFilter', 'category', 'city', 'searchQuery'
    ];
    const candidates = [...new Set([...recentFilterChanges].reverse().concat(fallbackOrder))];
    return candidates
        .filter(key => labels[key])
        .map(key => ({ key, label: labels[key], count: getFilteredStudios(key).length }))
        .filter(item => item.count > 0)
        .slice(0, 3);
}

function bindRelaxationActions(scope) {
    scope.querySelectorAll('[data-relax-filter]').forEach(button => {
        button.addEventListener('click', () => {
            const key = button.getAttribute('data-relax-filter');
            if (key === 'category') document.querySelector('.category-btn[data-category="all"]')?.click();
            else if (key === 'subFilter') document.querySelector('.sub-btn[data-filter="all"]')?.click();
            else if (key === 'city') document.querySelector('.city-btn[data-city="all"]')?.click();
            else if (key === 'area') {
                currentFilterState.area = 'all';
                scheduleApplyFilters();
            } else if (key === 'searchQuery') {
                currentFilterState.searchQuery = '';
                syncSearchInputs('');
                scheduleApplyFilters();
            } else if (key?.startsWith('quick:')) {
                document.querySelector(`[data-quick-filter="${key.slice(6)}"]`)?.click();
            }
        });
    });
}

/**
 * Applies the current filter state to the studios data
 */
function applyFilters() {
    rememberFilterChanges();
    const allMatches = getFilteredStudios();
    const initial = isInitialFilterState();
    const filtered = initial
        ? getInitialFeaturedStudios(allMatches)
        : sortStudios(allMatches, currentFilterState.sort);

    runSafely('renderStudios(applyFilters)', () => renderStudios(filtered));
    runSafely('updateResultsMeta(applyFilters)', () => updateResultsMeta(filtered, { initial, totalCount: allMatches.length }));
}

function sortStudios(data, sortKey) {
    const sorted = [...data];

    const beginnerRank = { '◎': 3, '〇': 2, '△': 1 };
    const recommendedScore = (studio) => {
        let score = 0;
        score += beginnerRank[studio.features?.beginnerFriendly] || 0;
        if (studio.features?.kidsClass) score += 2;
        if (studio.features?.parking) score += 1;
        if (studio.pricing?.minPrice > 0) score += 1;
        return score;
    };

    switch (sortKey) {
        case 'beginner':
            return sorted.sort((a, b) => {
                const diff = (beginnerRank[b.features?.beginnerFriendly] || 0) - (beginnerRank[a.features?.beginnerFriendly] || 0);
                return diff || recommendedScore(b) - recommendedScore(a);
            });
        case 'kids':
            return sorted.sort((a, b) => {
                const diff = Number(Boolean(b.features?.kidsClass)) - Number(Boolean(a.features?.kidsClass));
                return diff || recommendedScore(b) - recommendedScore(a);
            });
        case 'price':
            return sorted.sort((a, b) => {
                const aKnown = a.pricing?.minPrice > 0;
                const bKnown = b.pricing?.minPrice > 0;
                if (aKnown !== bKnown) return Number(bKnown) - Number(aKnown);
                if (aKnown && bKnown) return a.pricing.minPrice - b.pricing.minPrice;
                return recommendedScore(b) - recommendedScore(a);
            });
        case 'area':
            return sorted.sort((a, b) => {
                const cityDiff = (a.city || '').localeCompare(b.city || '', 'ja');
                if (cityDiff !== 0) return cityDiff;
                return (a.area || '').localeCompare(b.area || '', 'ja');
            });
        case 'recommended':
        default:
            return sorted.sort((a, b) => recommendedScore(b) - recommendedScore(a));
    }
}

function updateResultsMeta(filtered, options = {}) {
    const resultsZone = document.getElementById('results-zone');
    const summary = document.getElementById('results-summary');
    const chipContainer = document.getElementById('active-filter-chips');
    const filterBar = document.getElementById('active-filter-bar');
    const clearFiltersBtn = document.getElementById('clear-filters-btn');
    const finderResultsCta = document.getElementById('finder-results-cta');
    const finderResultsCtaBtn = document.getElementById('finder-results-cta-btn');
    const finderResultsCount = document.getElementById('finder-results-count');
    const guidePanel = document.getElementById('results-guide-panel');
    const guideTitle = document.getElementById('results-guide-title');
    const guideLinks = document.getElementById('results-guide-links');
    const explainPanel = document.getElementById('results-explain-panel');
    const explainTitle = document.getElementById('results-explain-title');
    const explainCopy = document.getElementById('results-explain-copy');
    const explainChips = document.getElementById('results-explain-chips');
    const startPathPanel = document.getElementById('start-path-panel');
    const activeChips = [];

    if (currentFilterState.category !== 'all') activeChips.push(filterLabelMap[currentFilterState.category] || currentFilterState.category);
    if (currentFilterState.subFilter !== 'all') activeChips.push(filterLabelMap[currentFilterState.subFilter] || currentFilterState.subFilter);
    if (currentFilterState.city !== 'all') activeChips.push(currentFilterState.city);
    if (currentFilterState.area !== 'all') activeChips.push(currentFilterState.area);
    currentFilterState.quickFilters.forEach(filterKey => {
        activeChips.push(filterLabelMap[filterKey] || filterKey);
    });
    if (currentFilterState.searchQuery) activeChips.push(`"${currentFilterState.searchQuery}"`);

    const isUsingSearch = activeChips.length > 0 || currentFilterState.searchQuery.length > 0;
    if (resultsZone) resultsZone.hidden = false;

    if (summary) {
        const scopeParts = [];
        if (currentFilterState.city !== 'all') scopeParts.push(currentFilterState.city);
        if (currentFilterState.area !== 'all') scopeParts.push(currentFilterState.area);
        if (currentFilterState.category !== 'all') {
            scopeParts.push(filterLabelMap[currentFilterState.category] || currentFilterState.category);
        }
        const scopeText = scopeParts.length > 0 ? scopeParts.join(' / ') : '掲載地域全体';
        const lowCountHint = filtered.length > 0 && filtered.length <= 2
            ? ' 少ないときは条件を広げると見つけやすくなります。'
            : '';
        summary.textContent = options.initial
            ? `掲載数の多いジャンルと比較情報が揃った教室から${filtered.length}件を表示しています。条件を選ぶと全国の掲載${options.totalCount || filtered.length}件から絞り込めます。`
            : `${filtered.length}件表示中。${scopeText}で、自分に合う学びを選ぶための対象・料金・体験・通いやすさを確認できます。${lowCountHint}`;
    }

    const sortExplainMap = {
        recommended: {
            title: '条件に合う順の見方',
            copy: '初心者の始めやすさ、キッズ対応、駐車場、料金公開など、選ぶときに役立つ情報が揃った候補を上にしています。',
            chips: ['初心者の始めやすさ', 'キッズ対応', '駐車場あり', '料金公開あり']
        },
        beginner: {
            title: '初心者向け順の見方',
            copy: '初心者歓迎の強さを優先しつつ、比較しやすい候補が上に来るように並べています。',
            chips: ['初心者歓迎 ◎', '初心者歓迎 ○', 'キッズ対応', '料金公開あり']
        },
        kids: {
            title: 'キッズ対応順の見方',
            copy: '子ども向けクラスがある教室を優先し、その中で始めやすさや通いやすさも見ています。',
            chips: ['キッズクラスあり', '初心者歓迎', '駐車場あり', '料金公開あり']
        },
        price: {
            title: '料金がわかる順の見方',
            copy: '料金公開がある教室を優先し、その中では最安料金が低い順に並べています。',
            chips: ['料金公開あり', '最安料金', '比較しやすさ']
        },
        area: {
            title: 'エリア名順の見方',
            copy: '市町名とエリア名の並びで見やすく整理しています。地域ごとの候補をまとめて見たいときに向いています。',
            chips: ['市町名', 'エリア名']
        }
    };
    const explain = sortExplainMap[currentFilterState.sort] || sortExplainMap.recommended;
    if (explainPanel && explainTitle && explainCopy && explainChips) {
        const shouldShowExplainPanel = filtered.length > 0 && currentFilterState.sort !== 'recommended';
        explainPanel.hidden = !shouldShowExplainPanel;
        if (shouldShowExplainPanel) {
            explainTitle.textContent = explain.title;
            explainCopy.textContent = explain.copy;
            explainChips.innerHTML = explain.chips.map(chip => `<span class="results-explain-chip">${chip}</span>`).join('');
        }
        if (!shouldShowExplainPanel) {
            resultsPanelState.explain = false;
            const explainBody = document.getElementById('results-explain-body');
            const explainButton = document.getElementById('results-explain-toggle');
            if (explainBody) explainBody.hidden = true;
            if (explainButton) explainButton.setAttribute('aria-expanded', 'false');
        }
    }

    if (chipContainer && filterBar) {
        chipContainer.innerHTML = activeChips.map(chip => `<span class="active-filter-chip">${chip}</span>`).join('');
        filterBar.hidden = activeChips.length === 0;
    }

    if (guidePanel && guideTitle && guideLinks) {
        const guides = getRecommendedGuides();
        if (guides.length > 0) {
            const isLowCount = filtered.length > 0 && filtered.length <= 2;
            guideTitle.textContent = isLowCount
                ? '候補が少ないときに広げたい特集'
                : (currentFilterState.city !== 'all'
                    ? `${currentFilterState.city}で合わせて見たい特集`
                    : '合わせて見たい特集');
            guideLinks.innerHTML = guides.map(guide => `
                <a class="results-guide-link" href="${guide.href}">
                    <strong>${guide.title}</strong>
                    <span>${guide.description}</span>
                </a>
            `).join('');
            guidePanel.hidden = false;
            if (!resultsPanelState.guideTouched) {
                resultsPanelState.guide = isLowCount;
            }
        } else {
            guideLinks.innerHTML = '';
            guidePanel.hidden = true;
        }
    }

    if (clearFiltersBtn) {
        clearFiltersBtn.style.display = activeChips.length > 0 ? 'inline-flex' : 'none';
    }

    if (finderResultsCta && finderResultsCtaBtn) {
        const shouldShow = activeChips.length > 0 || currentFilterState.searchQuery.length > 0;
        finderResultsCta.hidden = !shouldShow;
        if (shouldShow) {
            if (finderResultsCount) finderResultsCount.textContent = filtered.length > 0
                ? `該当する教室 ${filtered.length}件`
                : '条件を1つ広げると候補があります';
            finderResultsCtaBtn.textContent = filtered.length > 0 ? '検索結果を見る' : '広げ方を見る';
        } else {
            if (finderResultsCount) finderResultsCount.textContent = `${options.totalCount || filtered.length}件掲載中`;
            finderResultsCtaBtn.textContent = '検索結果を見る';
        }
    }

    if (startPathPanel) {
        const shouldShowStartPath = !isUsingSearch || filtered.length <= 2;
        startPathPanel.hidden = !shouldShowStartPath;
    }

    syncResultsPanelStates();
}

function getRecommendedGuides() {
    if (['徳島県', '徳島市'].includes(currentFilterState.city)) {
        return [{
            href: '/recommendations/tokushima-lessons/',
            title: '徳島県の習い事ガイド',
            description: '徳島・鳴門・阿南の英会話、ピアノ、ダンス、プログラミングから探せます。'
        }];
    }
    const isKagawaScope = ['香川県', '高松市', '丸亀市', '坂出市', '宇多津町'].includes(currentFilterState.city);
    if (isKagawaScope) {
        if (currentFilterState.city === '香川県') {
            return [{
                href: '/recommendations/kagawa-lessons/',
                title: '香川県の習い事ガイド',
                description: '高松・丸亀・坂出・宇多津を起点に、地域、ジャンル、対象から習い事を探せます。'
            }];
        }
        if (currentFilterState.city === '丸亀市') {
            return [{
                href: '/recommendations/marugame-lessons/',
                title: '丸亀市の習い事12教室ガイド',
                description: '英会話、ピアノ、プログラミング、ダンス、そろばんを比較できます。'
            }];
        }
        if (currentFilterState.city === '坂出市') {
            return [{
                href: '/recommendations/sakaide-lessons/',
                title: '坂出市の習い事8教室ガイド',
                description: '英会話、ピアノ、プログラミング、ダンス、そろばんを比較できます。'
            }];
        }
        if (currentFilterState.city === '宇多津町') {
            return [{ href: '/recommendations/utazu-lessons/', title: '宇多津町の習い事7教室ガイド', description: '英語、ピアノ、プログラミング、ダンスを生活動線から比較できます。' }];
        }
        return [{
            href: '/recommendations/takamatsu-adult-english/',
            title: '高松の大人向け英会話3校舎',
            description: '駅近、車での通いやすさ、料金、オンラインとの違いを比較できます。'
        }];
    }

    const cityGuideMap = {
        中予: { href: '/recommendations/ehime-local-lessons/', title: '中予から見たい特集', description: '松山、松前町、東温市、伊予市の入口から探せます。' },
        東予: { href: '/recommendations/ehime-local-lessons/', title: '東予から見たい特集', description: '今治、新居浜、西条市、四国中央市の入口から探せます。' },
        南予: { href: '/recommendations/ehime-local-lessons/', title: '南予から見たい特集', description: '宇和島市を中心に南予側の入口から探せます。' },
        '今治市': { href: '/recommendations/imabari-lessons/', title: '今治の習い事おすすめ3選', description: '今治エリアの入口記事から広く比較できます。' },
        '新居浜市': { href: '/recommendations/niihama-lessons/', title: '新居浜の習い事おすすめ3選', description: '新居浜エリアでまず候補を広く見たい方向けです。' },
        '松前町': { href: '/recommendations/masaki-lessons/', title: '松前町の習い事おすすめ3選', description: '松前町で探し始める人向けの地域特集です。' },
        '東温市': { href: '/recommendations/toon-english/', title: '東温市の英会話教室おすすめ1選', description: '東温市でまず見やすい地域特化記事です。' },
        '伊予市': { href: '/recommendations/iyo-programming/', title: '伊予市の子ども向けプログラミング教室比較', description: '対象、教材、時間、アクセスから2教室を比較できます。' },
        '四国中央市': { href: '/recommendations/shikokuchuo-english/', title: '四国中央市の英会話教室おすすめ2選', description: '四国中央市の地域特化記事へ進めます。' },
        '西条市': { href: '/recommendations/saijo-dance/', title: '西条市のダンス教室おすすめ1選', description: '西条市で初心者にも見やすい地域記事です。' },
        '宇和島市': { href: '/recommendations/uwajima-swimming/', title: '宇和島市のスイミングスクールおすすめ1選', description: '宇和島市の地域特化記事へ進めます。' }
    };
    const ageGuide = { href: '/recommendations/ehime-age-lessons/', title: '愛媛の年齢別習い事ガイド', description: '幼児から小学生まで年齢目安で入口を見比べられます。' };

    const quickGuideMap = {
        kids: { href: '/recommendations/ehime-kids-lessons/', title: '愛媛の子ども向け習い事ガイド', description: '幼児・小学生向けの入口をまとめています。' },
        adult: { href: '/recommendations/ehime-adult-lessons/', title: '愛媛の大人向け習い事ガイド', description: '学び直しや趣味から始めたい方向けです。' },
        beginner: { href: '/recommendations/ehime-beginner-lessons/', title: '愛媛の初心者向け習い事ガイド', description: '初めてでも始めやすい記事をまとめています。' },
        parking: { href: '/recommendations/ehime-local-lessons/', title: '愛媛の地域別習い事ガイド', description: '通いやすい地域から比較しやすい入口です。' }
    };
    const trialGuide = { href: '/recommendations/ehime-trial-lessons/', title: '愛媛の体験しやすい習い事ガイド', description: '無料体験や見学から入りやすい記事をまとめています。' };
    const priceGuide = { href: '/recommendations/ehime-price-lessons/', title: '愛媛の料金が見やすい習い事ガイド', description: '月謝や費用感から探しやすい記事をまとめています。' };

    const categoryGuideMap = {
        Dance: { href: '/recommendations/matsuyama-dance/', title: '松山のダンス教室おすすめ5選', description: 'ダンスを詳しく比較したい方向けです。' },
        Piano: { href: '/recommendations/matsuyama-piano/', title: '松山のピアノ教室おすすめ5選', description: 'ピアノを子ども・大人で比較できます。' },
        Programming: { href: '/recommendations/matsuyama-programming/', title: '松山のプログラミング教室おすすめ5選', description: '教材や通いやすさで比較できます。' },
        Fitness: { href: '/recommendations/matsuyama-fitness/', title: '松山のスポーツジムおすすめ3選', description: '初心者向けのジム比較に進めます。' },
        Boxing: { href: '/recommendations/matsuyama-boxing/', title: '松山のボクシングジムおすすめ2選', description: '初心者向けと通いやすさの比較に進めます。' },
        Yoga: { href: '/recommendations/matsuyama-yoga-pilates/', title: '松山のヨガ・ピラティスおすすめ2選', description: '初心者向けと通いやすさの比較に進めます。' },
        English: { href: '/recommendations/matsuyama-english/', title: '松山の英会話教室おすすめ3選', description: '子ども・大人を含めて英会話を比較できます。' },
        CramSchool: { href: '/recommendations/matsuyama-cram-school/', title: '松山の学習塾おすすめ3選', description: '学習塾を通いやすさで比較できます。' },
        Calligraphy: { href: '/recommendations/matsuyama-calligraphy/', title: '松山の書道教室おすすめ3選', description: '書道を子ども・大人で見比べられます。' },
        Soroban: { href: '/recommendations/matsuyama-soroban/', title: '松山のそろばん教室おすすめ3選', description: 'そろばんを通いやすさで比較できます。' }
    };

    const guides = [];
    const seen = new Set();

    const pushGuide = (guide) => {
        if (!guide || seen.has(guide.href)) return;
        seen.add(guide.href);
        guides.push(guide);
    };

    if (currentFilterState.city !== 'all') {
        pushGuide(cityGuideMap[currentFilterState.city]);
    }

    currentFilterState.quickFilters.forEach(filterKey => {
        pushGuide(quickGuideMap[filterKey]);
    });

    if (currentFilterState.quickFilters.includes('kids')) {
        pushGuide(ageGuide);
        pushGuide(trialGuide);
    }

    if (currentFilterState.sort === 'price') {
        pushGuide(priceGuide);
    }

    if (['Swimming', 'Gymnastics', 'Programming', 'English'].includes(currentFilterState.category)) {
        pushGuide(ageGuide);
        pushGuide(trialGuide);
    }

    if (currentFilterState.sort === 'beginner') {
        pushGuide(quickGuideMap.beginner);
    }

    pushGuide(categoryGuideMap[currentFilterState.category]);

    if (guides.length === 0) {
        pushGuide({ href: '/recommendations/ehime-local-lessons/', title: '愛媛の地域別習い事ガイド', description: 'まずは住んでいる地域に近い特集から探せます。' });
        pushGuide(ageGuide);
        pushGuide(trialGuide);
        pushGuide(priceGuide);
        pushGuide({ href: '/recommendations/ehime-kids-lessons/', title: '愛媛の子ども向け習い事ガイド', description: '子ども向けの入口をまとめています。' });
    }

    return guides.slice(0, 2);
}

function getRecommendedGuidesForStudio(studio) {
    if (!studio) return [];
    if (studio.city === '丸亀市') {
        return [{
            href: '/recommendations/marugame-lessons/',
            title: '丸亀市の習い事12教室ガイド',
            description: '丸亀市の5ジャンルを、対象、料金、体験、通いやすさから比較できます。'
        }];
    }
    if (studio.city === '坂出市') {
        return [{
            href: '/recommendations/sakaide-lessons/',
            title: '坂出市の習い事8教室ガイド',
            description: '坂出市の5ジャンルを、対象、体験、通いやすさから比較できます。'
        }];
    }
    if (studio.city === '宇多津町') {
        return [{ href: '/recommendations/utazu-lessons/', title: '宇多津町の習い事7教室ガイド', description: '宇多津町の4ジャンルを、対象、体験、通いやすさから比較できます。' }];
    }
    if (studio.city === '高松市') {
        if (studio.category !== 'English') return [];
        return [{
            href: '/recommendations/takamatsu-adult-english/',
            title: '高松の大人向け英会話3校舎',
            description: '高松市内の英会話を、立地、料金、体験から比較できます。'
        }];
    }

    const guides = [];
    const seen = new Set();
    const ageGuide = { href: '/recommendations/ehime-age-lessons/', title: '愛媛の年齢別習い事ガイド', description: '年齢目安から近い入口を選びたいときに便利です。' };
    const pushGuide = (guide) => {
        if (!guide || seen.has(guide.href)) return;
        seen.add(guide.href);
        guides.push(guide);
    };

    const cityGuideMap = {
        '今治市': { href: '/recommendations/imabari-lessons/', title: '今治の習い事おすすめ3選', description: '今治エリアの入口記事から広く比較できます。' },
        '新居浜市': { href: '/recommendations/niihama-lessons/', title: '新居浜の習い事おすすめ3選', description: '新居浜エリアでまず候補を広く見たい方向けです。' },
        '松前町': { href: '/recommendations/masaki-lessons/', title: '松前町の習い事おすすめ3選', description: '松前町で探し始める人向けの地域特集です。' },
        '東温市': { href: '/recommendations/toon-english/', title: '東温市の英会話教室おすすめ1選', description: '東温市でまず見やすい地域特化記事です。' },
        '伊予市': { href: '/recommendations/iyo-programming/', title: '伊予市の子ども向けプログラミング教室比較', description: '対象、教材、時間、アクセスから2教室を比較できます。' },
        '四国中央市': { href: '/recommendations/shikokuchuo-english/', title: '四国中央市の英会話教室おすすめ2選', description: '四国中央市の地域特化記事へ進めます。' },
        '西条市': { href: '/recommendations/saijo-dance/', title: '西条市のダンス教室おすすめ1選', description: '西条市で比較しやすい地域特集です。' },
        '宇和島市': { href: '/recommendations/uwajima-swimming/', title: '宇和島市のスイミングスクールおすすめ1選', description: '宇和島市の地域特化記事へ進めます。' }
    };

    const categoryGuideMap = {
        Dance: { href: '/recommendations/matsuyama-dance/', title: '松山のダンス教室おすすめ5選', description: 'ダンス全体を詳しく比較したい方向けです。' },
        Piano: { href: '/recommendations/matsuyama-piano/', title: '松山のピアノ教室おすすめ5選', description: '子ども・大人を含めてピアノを比較できます。' },
        Programming: { href: '/recommendations/matsuyama-programming/', title: '松山のプログラミング教室おすすめ5選', description: '教材や通いやすさで比較できます。' },
        Fitness: { href: '/recommendations/matsuyama-fitness/', title: '松山のスポーツジムおすすめ3選', description: '初心者向けのジム比較に進めます。' },
        Boxing: { href: '/recommendations/matsuyama-boxing/', title: '松山のボクシングジムおすすめ2選', description: '初心者向けと通いやすさの比較に進めます。' },
        Yoga: { href: '/recommendations/matsuyama-yoga-pilates/', title: '松山のヨガ・ピラティスおすすめ2選', description: '初心者向けと通いやすさの比較に進めます。' },
        English: { href: '/recommendations/matsuyama-english/', title: '松山の英会話教室おすすめ3選', description: '子ども・大人を含めて英会話を比較できます。' },
        CramSchool: { href: '/recommendations/matsuyama-cram-school/', title: '松山の学習塾おすすめ3選', description: '学習塾を通いやすさで比較できます。' },
        Calligraphy: { href: '/recommendations/matsuyama-calligraphy/', title: '松山の書道教室おすすめ3選', description: '書道を子ども・大人で見比べられます。' },
        Soroban: { href: '/recommendations/matsuyama-soroban/', title: '松山のそろばん教室おすすめ3選', description: 'そろばんを通いやすさで比較できます。' },
        Swimming: { href: '/recommendations/ehime-beginner-lessons/', title: '愛媛の初心者向け習い事ガイド', description: '初めてでも始めやすい習い事の入口へ進めます。' },
        Gymnastics: { href: '/recommendations/ehime-kids-lessons/', title: '愛媛の子ども向け習い事ガイド', description: '子ども向けの入口から広く比較できます。' },
        Cooking: { href: '/recommendations/ehime-adult-lessons/', title: '愛媛の大人向け習い事ガイド', description: '大人向けの趣味・学び直し記事をまとめています。' },
        Yoga: { href: '/recommendations/ehime-adult-lessons/', title: '愛媛の大人向け習い事ガイド', description: '大人向けの始めやすい候補をまとめています。' },
        Art: { href: '/recommendations/ehime-kids-lessons/', title: '愛媛の子ども向け習い事ガイド', description: '子ども向けの表現系習い事もまとめています。' }
    };

    pushGuide(cityGuideMap[studio.city]);
    pushGuide(categoryGuideMap[studio.category]);

    if (studio.features?.kidsClass) {
        pushGuide(ageGuide);
        pushGuide({ href: '/recommendations/ehime-trial-lessons/', title: '愛媛の体験しやすい習い事ガイド', description: '子どもの初回比較を補助的に見たいときに向いています。' });
        pushGuide({ href: '/recommendations/ehime-kids-lessons/', title: '愛媛の子ども向け習い事ガイド', description: '子ども向けの入口を補助的に広げられます。' });
    }

    if (studio.features?.adultClass) {
        pushGuide({ href: '/recommendations/ehime-adult-lessons/', title: '愛媛の大人向け習い事ガイド', description: '大人向け・学び直しの入口を補助的に見られます。' });
    }

    if (['◎', '〇'].includes(studio.features?.beginnerFriendly)) {
        pushGuide({ href: '/recommendations/ehime-beginner-lessons/', title: '愛媛の初心者向け習い事ガイド', description: '初めてでも始めやすい候補を補助的にまとめています。' });
        pushGuide({ href: '/recommendations/ehime-trial-lessons/', title: '愛媛の体験しやすい習い事ガイド', description: '無料体験や見学を補助的に見たい方向けです。' });
    }

    if (studio.pricing?.minPrice > 0) {
        pushGuide({ href: '/recommendations/ehime-price-lessons/', title: '愛媛の料金が見やすい習い事ガイド', description: '料金公開や費用感を補助的に比較したい方向けです。' });
    }

    return guides.slice(0, 1);
}

/**
 * Modal Logic for Studio Details
 */
function initModal() {
    if (!document.getElementById('studio-modal')) {
        const modalHtml = `
            <div id="studio-modal" class="modal-overlay">
                <div class="modal-content">
                    <button class="modal-close" id="modal-close-btn">&times;</button>
                    <div id="modal-body-content"></div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHtml);

        const overlay = document.getElementById('studio-modal');
        const closeBtn = document.getElementById('modal-close-btn');

        const closeModal = () => overlay.classList.remove('active');

        closeBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') closeModal();
        });
    }
}

function getStudioShareUrl(studioId) {
    const url = new URL(window.location.origin + window.location.pathname);
    url.searchParams.set('school', studioId);
    url.hash = 'results-zone';
    return url.toString();
}

function openDirectStudio() {
    const studioId = new URLSearchParams(window.location.search).get('school');
    if (!studioId || !window.studiosData.some(studio => studio.id === studioId)) return;
    openModal(studioId);
}

async function copyStudioShareUrl(studioId, button) {
    const shareUrl = getStudioShareUrl(studioId);
    try {
        await navigator.clipboard.writeText(shareUrl);
    } catch (error) {
        const input = document.createElement('textarea');
        input.value = shareUrl;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
    }
    button.textContent = '教室URLをコピーしました';
    window.setTimeout(() => {
        button.textContent = 'この教室のURLをコピー';
    }, 2400);
}

function openModal(studioId) {
    const studio = window.studiosData.find(s => s.id === studioId);
    if (!studio) return;

    const modalBody = document.getElementById('modal-body-content');
    const overlay = document.getElementById('studio-modal');

    const listingType = getListingType(studio);
    const listingTypeTag = listingType === 'school' ? '' : `<span class="tag">${getListingTypeLabel(studio)}</span>`;
    const genreTags = `${listingTypeTag}${studio.genres.map(g => `<span class="tag">${g}</span>`).join('')}`;

    // Feature formatting
    const features = [];
    const parkingCapacity = getParkingCapacity(studio);
    if (parkingCapacity === 'large') {
        features.push('🚗 駐車場広め');
    } else if (parkingCapacity === 'standard') {
        features.push('🚗 駐車場あり');
    }
    if (hasWeekendOpen(studio)) features.push('🗓️ 土日利用OK');
    if (hasFemaleTeacher(studio)) features.push('👩 女性講師');
    if (studio.features.kidsClass) features.push('👶 キッズ対応');
    if (studio.features.adultClass) features.push('🧑 大人対応');
    if (studio.features.beginnerFriendly) features.push(`🔰 初心者歓迎: ${studio.features.beginnerFriendly}`);

    const pricingSummary = formatPricingSummary(studio.pricing);
    const trialStatus = getTrialStatus(studio);
    const parkingStatus = getParkingStatusLabel(studio);
    const audienceSummary = getAudienceSummary(studio.features);
    const featureSummary = getCardFeatureSummary(studio);
    const commuteSummary = getCommuteSummary(studio);
    const quickStatusMarkup = getQuickStatusMarkup(studio);
    const verificationMarkup = getVerificationMarkup(studio, 'modal-verification-block');
    const locationNoteMarkup = getLocationNoteMarkup(studio, 'location-note location-note-modal');
    const curatorLabelMarkup = getCuratorLabelMarkup(studio, 'curator-label-row curator-label-row-modal');
    const localAreaCueMarkup = getLocalAreaCueMarkup(studio, 'local-area-cue local-area-cue-modal');
    const experienceReportMarkup = getExperienceReportMarkup(studio);
    const reviewTrendMarkup = getReviewTrendMarkup(studio);
    const modalPricingDetail = getModalPricingDetail(studio);
    const featureDetail = features.length > 0 ? features.join(' / ') : '特徴案内は未掲載';
    const relatedGuides = getRecommendedGuidesForStudio(studio);
    const compareButtonLabel = isComparedStudio(studio.id) ? '比較メモから外す' : '比較メモに入れる';
    const compareButtonDisabled = !isComparedStudio(studio.id) && compareMemoIds.length >= COMPARE_MEMO_LIMIT ? 'disabled' : '';
    const favoriteButtonLabel = isFavoriteStudio(studio.id) ? '保存を外す' : 'あとで見返す';
    const modalPhotos = [
        { src: studio.imageUrl, alt: studio.imageAlt || studio.name },
        ...(Array.isArray(studio.gallery) ? studio.gallery : [])
    ];
    const mediaMarkup = modalPhotos.length > 1 ? `
        <div class="modal-photo-slider" aria-label="${studio.name}の教室・授業風景">
            <div class="modal-photo-track" tabindex="0">
                ${modalPhotos.map((image, index) => `
                    <figure class="modal-photo-slide">
                        <img src="${image.src}" alt="${image.alt || `${studio.name}の授業風景`}" class="modal-img" ${index > 0 ? 'loading="lazy"' : ''} decoding="async">
                    </figure>
                `).join('')}
            </div>
            <button class="modal-photo-nav modal-photo-prev" type="button" aria-label="前の写真を見る">‹</button>
            <button class="modal-photo-nav modal-photo-next" type="button" aria-label="次の写真を見る">›</button>
            <span class="modal-photo-counter" aria-live="polite">1 / ${modalPhotos.length}</span>
        </div>
    ` : `<img src="${studio.imageUrl}" alt="${studio.imageAlt || studio.name}" class="modal-img">`;
    const relatedGuideMarkup = relatedGuides.length > 0 ? `
            <details class="modal-detail-toggle modal-guide-toggle">
                <summary>近い特集も見る</summary>
                <div class="modal-detail-body">
                    <div class="modal-guide-links">
                        ${relatedGuides.map(guide => `
                            <a class="modal-guide-link" href="${guide.href}">
                                <strong>${guide.title}</strong>
                                <span>${guide.description}</span>
                            </a>
                        `).join('')}
                    </div>
                </div>
            </details>
    ` : '';

    modalBody.innerHTML = `
        <div>${mediaMarkup}</div>
        <div class="modal-body">
            <div class="modal-head">
                <div class="tags modal-genre-tags">${genreTags}</div>
                <h2 class="modal-title">${studio.name}</h2>
                ${curatorLabelMarkup}
                ${localAreaCueMarkup}
                <div class="modal-location-badges">
                    <span class="badge modal-location-badge">${studio.city} ${studio.area}</span>
                    <span class="modal-access-text">${studio.access}</span>
                </div>
                ${locationNoteMarkup}
            </div>

            <div class="modal-quickview-head">
                <span class="results-kicker">QUICK VIEW</span>
                <strong>パッと見たい3項目</strong>
            </div>

            <div class="modal-quickview-grid">
                <div class="modal-quickview-item">
                    <span class="modal-summary-label">月謝・費用感</span>
                    <strong>${pricingSummary}</strong>
                </div>
                <div class="modal-quickview-item">
                    <span class="modal-summary-label">駐車場</span>
                    <strong>${parkingStatus}</strong>
                </div>
                <div class="modal-quickview-item">
                    <span class="modal-summary-label">体験</span>
                    <strong>${trialStatus}</strong>
                </div>
            </div>

            <div class="modal-summary-grid">
                <div class="modal-summary-card modal-summary-card-primary">
                    <span class="modal-summary-label">対象</span>
                    <strong>${audienceSummary}</strong>
                </div>
                <div class="modal-summary-card">
                    <span class="modal-summary-label">料金</span>
                    <strong>${pricingSummary}</strong>
                </div>
                <div class="modal-summary-card">
                    <span class="modal-summary-label">通学</span>
                    <strong>${commuteSummary}</strong>
                </div>
            </div>

            <div class="modal-quick-status-wrap">
                ${quickStatusMarkup}
            </div>
            ${verificationMarkup}
            <div class="card-meta-chips modal-feature-chips">${featureSummary}</div>

            <div class="modal-action-row">
                ${studio.link
                    ? `<a href="${studio.link}" target="_blank" rel="noopener noreferrer" class="btn btn-primary modal-primary-btn">${getOfficialActionLabel(studio)}</a>`
                    : '<span class="btn btn-primary modal-primary-btn" aria-disabled="true">問い合わせ先は準備中</span>'}
                <div class="modal-secondary-actions">
                    <button class="btn btn-outline modal-share-btn" type="button" data-modal-share-id="${studio.id}">この教室のURLをコピー</button>
                    <button class="btn btn-outline modal-favorite-btn" type="button" data-modal-favorite-id="${studio.id}">${favoriteButtonLabel}</button>
                    <button class="btn btn-outline modal-compare-btn" type="button" data-modal-studio-id="${studio.id}" ${compareButtonDisabled}>${compareButtonLabel}</button>
                </div>
            </div>

            <details class="modal-detail-toggle">
                <summary>さらに詳しく見る</summary>
                <div class="modal-detail-body">
                    <p class="modal-desc">${studio.description}</p>
                    <ul class="modal-info-list">
                        <li class="modal-info-item">
                            <span class="modal-info-label">料金</span>
                            <span>${modalPricingDetail}</span>
                        </li>
                        ${studio.target ? `
                        <li class="modal-info-item">
                            <span class="modal-info-label">対象年齢</span>
                            <span>${studio.target}</span>
                        </li>` : ''}
                        ${studio.schedule ? `
                        <li class="modal-info-item">
                            <span class="modal-info-label">レッスン日時</span>
                            <span>${studio.schedule}</span>
                        </li>` : ''}
                        ${studio.phone ? `
                        <li class="modal-info-item">
                            <span class="modal-info-label">電話番号</span>
                            <span><a href="tel:${studio.phone}">${studio.phone}</a></span>
                        </li>` : ''}
                        <li class="modal-info-item">
                            <span class="modal-info-label">アクセス</span>
                            <span>${studio.access}</span>
                        </li>
                        <li class="modal-info-item">
                            <span class="modal-info-label">特徴</span>
                            <span>${featureDetail}</span>
                        </li>
                    </ul>
                </div>
            </details>
            ${experienceReportMarkup}
            ${reviewTrendMarkup}
            ${relatedGuideMarkup}
        </div>
    `;

    const modalCompareBtn = modalBody.querySelector('.modal-compare-btn');

    const photoTrack = modalBody.querySelector('.modal-photo-track');
    const photoPrev = modalBody.querySelector('.modal-photo-prev');
    const photoNext = modalBody.querySelector('.modal-photo-next');
    const photoCounter = modalBody.querySelector('.modal-photo-counter');
    if (photoTrack && photoPrev && photoNext && photoCounter) {
        const slides = Array.from(photoTrack.querySelectorAll('.modal-photo-slide'));
        const updatePhotoControls = () => {
            const width = photoTrack.clientWidth || 1;
            const index = Math.max(0, Math.min(slides.length - 1, Math.round(photoTrack.scrollLeft / width)));
            photoCounter.textContent = `${index + 1} / ${slides.length}`;
            photoPrev.disabled = index === 0;
            photoNext.disabled = index === slides.length - 1;
        };
        const movePhoto = direction => {
            photoTrack.scrollBy({ left: direction * photoTrack.clientWidth, behavior: 'smooth' });
        };
        photoPrev.addEventListener('click', () => movePhoto(-1));
        photoNext.addEventListener('click', () => movePhoto(1));
        photoTrack.addEventListener('scroll', updatePhotoControls, { passive: true });
        updatePhotoControls();
    }

    if (modalCompareBtn) {
        modalCompareBtn.addEventListener('click', () => toggleCompareMemo(studio.id));
    }

    const modalFavoriteBtn = modalBody.querySelector('.modal-favorite-btn');
    if (modalFavoriteBtn) {
        modalFavoriteBtn.addEventListener('click', () => toggleFavorite(studio.id));
    }

    const modalShareBtn = modalBody.querySelector('.modal-share-btn');
    if (modalShareBtn) {
        modalShareBtn.addEventListener('click', () => copyStudioShareUrl(studio.id, modalShareBtn));
    }

    initImageFallbacks(modalBody);

    overlay.classList.add('active');
}
