// One release window, independent of the visitor's timezone.
(() => {
  const start = Date.parse('2026-12-20T00:00:00+09:00');
  const newYear = Date.parse('2027-01-01T00:00:00+09:00');
  const end = Date.parse('2027-01-16T00:00:00+09:00');
  // Caption, alt text, attribution, original, greeting and crop focus.
  const photos = {
    signal: [
      "동해",
      "수평선 위로 떠오른 태양과 붉은 물결",
      "Clementina · CC BY-SA 3.0",
      "https://commons.wikimedia.org/wiki/File:Full-orbed_sunrise_over_East_Sea_in_South_Korea.JPG",
      "새로운 시장, 새로운 기회가 떠오릅니다.",
      "56% 45%"
    ],
    expert: [
      "슬로베니아 비셰브니크",
      "눈 덮인 산과 운해 위로 떠오르는 해",
      "Dreamy Pixel · CC BY 4.0",
      "https://commons.wikimedia.org/wiki/File:Winter_sunrise_in_the_mountains_of_Vi%C5%A1evnik.jpg",
      "당신의 전문성이 더욱 빛나는 한 해.",
      "64% 34%"
    ],
    home: [
      "미국 플로리다",
      "구름 사이로 솟은 아침 해와 해변의 파도",
      "BeccaCheney · CC BY-SA 4.0",
      "https://commons.wikimedia.org/wiki/File:Ocean_Sunrise.jpg",
      "당신의 이야기가 새롭게 시작됩니다.",
      "43% 52%"
    ],
    news: [
      "서울 종로의 일출",
      "서울 도심 너머로 고개를 내민 2018년 첫 일출",
      "Jeon Han · Republic of Korea · CC BY-SA 2.0",
      "https://commons.wikimedia.org/wiki/File:First_sunrise_of_2018_in_Seoul%2C_South_Korea_%2824550249877%29.jpg",
      "세상의 첫 소식, 희망찬 아침.",
      "38% 84%"
    ],
    trend: [
      "서울의 새해 아침",
      "서울의 빌딩과 능선 위로 떠오른 2018년 첫 일출",
      "Jeon Han · Republic of Korea · CC BY-SA 2.0",
      "https://commons.wikimedia.org/wiki/File:First_sunrise_of_2018_in_Seoul%2C_South_Korea_%2824550246547%29.jpg",
      "2027년, 변화의 흐름을 먼저 만나다.",
      "34% 55%"
    ],
    jokes: [
      "마이애미 해변",
      "일출을 배경으로 바다 위를 나는 새들",
      "Tjharikrishnan · CC BY-SA 4.0",
      "https://commons.wikimedia.org/wiki/File:Miami_Beach_Sunrise.jpg",
      "새해에도 웃을 일이 해처럼 뜨길!",
      "51% 48%"
    ],
    money: [
      "동해의 윤슬",
      "동해에 비친 아침 햇살이 만든 황금빛 물길",
      "Clementina · CC BY-SA 3.0",
      "https://commons.wikimedia.org/wiki/File:September_East_Sea_sunrise.JPG",
      "든든한 내일을 준비하는 한 해.",
      "48% 38%"
    ],
    stock: [
      "뉴욕 맨해튼",
      "뉴욕의 마천루 뒤로 번지는 일출의 빛",
      "Anthony Quintano · CC BY 2.0",
      "https://commons.wikimedia.org/wiki/File:Sunrise_at_One_World_Trade_Center_from_Liberty_State_Park%2C_Lower_Manhattan%2C_New_York_City%2C_U.S.A.jpg",
      "새로운 한 해, 더 현명한 투자.",
      "45% 60%"
    ],
  };
  let timer;
  function render() {
    clearTimeout(timer);
    const now = Date.now();
    const edition = now < start || now >= end ? '' :
      now < newYear ? 'GOODBYE 2026 · WELCOME 2027' : 'HAPPY NEW YEAR 2027';
    for (const slot of document.querySelectorAll('[data-sunrise-slot]')) {
      const service = slot.dataset.sunriseSlot;
      const hero = slot.closest('[data-holiday-hero]');
      const kicker = hero?.querySelector('.kh-kicker');
      if (!kicker || !photos[service] || hero.dataset.edition === edition) continue;
      hero.dataset.edition = edition;
      kicker.hidden = !edition;
      kicker.replaceChildren();
      if (!edition) {
        slot.replaceChildren();
        continue;
      }
      const [place, alt, credit, url, message, focus] = photos[service];
      const greeting = document.createElement('span');
      greeting.className = 'kh-greeting';
      greeting.textContent = message;
      kicker.append(edition, greeting);
      if (slot.firstElementChild) continue;
      const scene = document.createElement('figure');
      scene.className = 'kh-scene';
      scene.style.setProperty('--focus', focus);
      const image = new Image();
      image.alt = alt;
      image.fetchPriority = 'high';
      image.src = '/assets/pics/sunrise/' + service + '.webp';
      const caption = document.createElement('figcaption');
      const label = document.createElement('span');
      label.textContent = place;
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = credit + ' ↗';
      link.setAttribute('aria-label', '사진 원본과 이용 조건 · ' + credit);
      caption.append(label, link);
      scene.append(image, caption);
      slot.append(scene);
    }
    const next = [start, newYear, end].find(t => t > now);
    if (next) timer = setTimeout(render, Math.min(next - now, 86400000));
  }
  render();
  window.addEventListener('pageshow', render);
  document.addEventListener('visibilitychange', render);
})();
