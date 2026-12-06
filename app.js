(function () {
  'use strict';

  var phone = document.getElementById('phone');
  if (!phone) return;

  /* ---------- 移动端等比适配 ---------- */
  var BASE_W = 455;
  var BASE_H = 950;

  function fitPhone() {
    var scale = Math.min(window.innerWidth / BASE_W, window.innerHeight / BASE_H, 1);
    phone.style.transform = 'scale(' + scale + ')';
  }

  fitPhone();
  window.addEventListener('resize', fitPhone, { passive: true });
  window.addEventListener('orientationchange', fitPhone, { passive: true });

  /* ---------- 元素引用 ---------- */
  var views = {
    home: document.getElementById('view-home'),
    chat: document.getElementById('view-chat'),
    history: document.getElementById('view-history')
  };
  var homeInput = document.getElementById('home-input');
  var chatInput = document.getElementById('chat-input');
  var chatMessages = document.getElementById('chat-messages');
  var homeChat = document.getElementById('home-chat');
  var homeChatMessages = document.getElementById('home-chat-messages');
  var homeChatPullHint = document.getElementById('home-chat-pull-hint');
  var historyLink = document.querySelector('.history-link');
  var topicsSection = document.getElementById('topics-section');
  var promptBubble = document.getElementById('prompt-bubble');
  var historyList = document.getElementById('history-list');
  var toast = document.getElementById('toast');

  var CHAR_AVATAR = 'assets/CodeBuddyAssets/73_477/avatar_01_nav_character.png';
  var avatarSrc = CHAR_AVATAR;

  /* ---------- 模拟数据 ---------- */
  var TOPIC_GROUPS = [
    [
      { name: '被治愈了', desc: '想听点暖心的话', icon: '19.svg', decor: '18.svg', sentence: '我今天有点难过，想听点暖心的话' },
      { name: '最近有点累', desc: '陪我放松一下', icon: '20.svg', decor: '21.svg', sentence: '我最近有点累，陪我放松一下吧' },
      { name: 'Citywalk', desc: '发现附近的小惊喜', icon: '22.svg', decor: '23.svg', sentence: '想去 Citywalk，帮我发现附近的小惊喜' }
    ],
    [
      { name: '分享件开心事', desc: '想找人分享喜悦', icon: 'icon_topic_04_share.png', iconW: 39, iconH: 40, decor: '18.svg', sentence: '我今天遇到一件开心的事，想和你分享' },
      { name: '缓解焦虑', desc: '心里有点慌', icon: 'icon_topic_05_anxiety.png', iconW: 50, iconH: 36, decor: '21.svg', sentence: '我最近有点焦虑，能陪我聊聊吗' },
      { name: '周末去哪玩', desc: '找个地方放松', icon: 'icon_topic_06_weekend.png', iconW: 44, iconH: 38, decor: '23.svg', sentence: '周末想出去玩，有什么推荐吗' }
    ],
    [
      { name: '找个树洞', desc: '想倾诉一下', icon: 'icon_topic_07_listen.png', iconW: 43, iconH: 40, decor: '18.svg', sentence: '我想找个树洞，跟你说点心里话' },
      { name: '提升专注力', desc: '总是分心', icon: 'icon_topic_08_focus.png', iconW: 39, iconH: 40, decor: '21.svg', sentence: '我总是分心，怎么才能更专注' },
      { name: '推荐本好书', desc: '想充电一下', icon: 'icon_topic_09_book.png', iconW: 51, iconH: 30, decor: '23.svg', sentence: '有什么好书推荐吗，想充电一下' }
    ]
  ];

  var CHARACTERS = [
    { name: '芒小果', greeting: 'HI~我是芒小果', subtitle: '今天心情咋样，陪你唠唠呀~', tags: ['ENFP', '小太阳', '脑洞达人'] },
    { name: '小星', greeting: 'HI~我是小星', subtitle: '很高兴认识你，想聊点什么？', tags: ['INFJ', '夜猫子', '梦想家'] },
    { name: '阿橘', greeting: 'HI~我是阿橘', subtitle: '有什么想聊的，我都在~', tags: ['ESFP', '吃货', '行动派'] }
  ];

  var REPLIES = [
    '听起来你的心情有点低落呢。别担心，我在这里陪着你。要不要和我说说今天发生了什么？',
    '抱抱你～ 累了就先停下来歇一歇，喝杯热茶，听听喜欢的音乐。你已经很棒了。',
    '偶尔放松一下是给自己充电。可以试试深呼吸三次，把注意力放回当下，慢慢来。',
    'Citywalk 是个很不错的主意！换一条没走过的路，看看街角的小店，说不定会有小惊喜。',
    '我在认真听你说。你现在最想聊的是什么？无论是开心的事还是烦恼，都可以告诉我。',
    '给自己一点温柔的空间吧。你已经走了很远，值得好好被治愈一下。'
  ];

  var HISTORY = [
    { title: '被治愈了', preview: '给自己一点温柔的空间吧，你已经很棒了。', date: '05/20', messages: [
      { role: 'user', text: '被治愈了' },
      { role: 'ai', text: '今天有没有遇到让你觉得温暖的小事？有时候一杯热饮、一缕阳光，就足够治愈一整天。' }
    ]},
    { title: '最近有点累', preview: '累了就先停下来歇一歇，听听喜欢的音乐。', date: '05/18', messages: [
      { role: 'user', text: '最近有点累' },
      { role: 'ai', text: '辛苦了。累的时候不用强迫自己，先好好休息一下吧。' }
    ]},
    { title: 'Citywalk', preview: '换一条路走走，说不定会有小惊喜。', date: '05/15', messages: [
      { role: 'user', text: 'Citywalk' },
      { role: 'ai', text: '找一条没走过的小路，看看街角的咖啡店和书店，慢慢发现附近的小惊喜。' }
    ]},
    { title: '今晚睡不着', preview: '试试深呼吸，把注意力放回呼吸上。', date: '05/12', messages: [
      { role: 'user', text: '今晚睡不着' },
      { role: 'ai', text: '先放下手机，做三次深呼吸。如果思绪很乱，可以和我聊聊，慢慢就放松了。' }
    ]}
  ];

  /* ---------- 状态 ---------- */
  var currentView = 'home';
  var conversation = [];
  var toastTimer = null;
  var currentTopicGroup = 0;
  var currentCharacter = 0;

  /* ---------- 更早的消息（点击/下拉加载） ---------- */
  var OLDER_MESSAGES = [];
  HISTORY.forEach(function (item) {
    item.messages.forEach(function (m) { OLDER_MESSAGES.push(m); });
  });
  var olderIndex = OLDER_MESSAGES.length;

  /* ---------- 话题与角色渲染 ---------- */
  var topicCards = document.querySelectorAll('.topic-card');

  function updateTopicContent() {
    var group = TOPIC_GROUPS[currentTopicGroup];
    topicCards.forEach(function (card, i) {
      var topic = group[i];
      card.setAttribute('data-topic', topic.name);
      var icon = card.querySelector('.topic-card__icon');
      var name = card.querySelector('.topic-card__name');
      var desc = card.querySelector('.topic-card__desc');
      if (icon) {
        icon.src = 'assets/CodeBuddyAssets/73_477/' + topic.icon;
        if (topic.iconW) {
          icon.style.width = topic.iconW + 'px';
          icon.style.height = topic.iconH + 'px';
        } else {
          icon.style.width = '';
          icon.style.height = '';
        }
      }
      if (name) name.textContent = topic.name;
      if (desc) desc.textContent = topic.desc;
    });
  }

  function renderTopics() {
    topicCards.forEach(function (card) {
      card.classList.remove('is-switching');
    });
    void topicCards[0].offsetWidth;
    topicCards.forEach(function (card) {
      card.classList.add('is-switching');
    });
    setTimeout(updateTopicContent, 170);
  }

  function renderCharacter() {
    var c = CHARACTERS[currentCharacter];
    var switchBtn = document.querySelector('.character-switch');
    var avatarImg = document.querySelector('.character-switch__inner img:first-child');
    var nameEl = document.querySelector('.character-switch__name');
    var titleEl = document.querySelector('.hero__title');
    var subtitleEl = document.querySelector('.hero__subtitle');
    var tagEls = document.querySelectorAll('.hero__tags .tag');

    if (avatarImg) avatarImg.src = CHAR_AVATAR;
    if (nameEl) nameEl.textContent = c.name;
    if (switchBtn) switchBtn.setAttribute('aria-label', '切换角色，当前' + c.name);
    if (titleEl) titleEl.textContent = c.greeting;
    if (subtitleEl) subtitleEl.textContent = c.subtitle;
    tagEls.forEach(function (el, i) {
      if (c.tags[i]) el.textContent = c.tags[i];
    });
  }

  /* ---------- 加载更早的消息 ---------- */
  function loadOlderMessages() {
    if (olderIndex <= 0) {
      showToast('没有更早的消息了');
      return;
    }
    var end = olderIndex;
    var start = Math.max(0, end - 2);
    var batch = OLDER_MESSAGES.slice(start, end);
    olderIndex = start;

    var el = homeChatMessages;
    var oldHeight = el.scrollHeight;
    var oldTop = el.scrollTop;
    for (var i = batch.length - 1; i >= 0; i--) {
      var m = batch[i];
      var row = document.createElement('div');
      row.className = 'message message--' + (m.role === 'user' ? 'user' : 'ai');
      row.style.animation = 'none';
      if (m.role === 'ai') {
        var av = document.createElement('img');
        av.className = 'message__avatar';
        av.src = avatarSrc;
        av.alt = '';
        row.appendChild(av);
      }
      var bubble = document.createElement('div');
      bubble.className = 'message__bubble';
      bubble.textContent = m.text;
      row.appendChild(bubble);
      el.insertBefore(row, el.firstChild);
    }
    el.scrollTop = oldTop + (el.scrollHeight - oldHeight);
  }

  /* ---------- 视图切换 ---------- */
  function showView(name) {
    Object.keys(views).forEach(function (key) {
      views[key].hidden = key !== name;
    });
    currentView = name;
    if (name === 'chat') {
      scrollChatToBottom();
    }
  }

  function goHistory() {
    enterHomeChat();
    loadOlderMessages();
  }

  function goHome() {
    resetHomeChat();
    showView('home');
  }

  /* ---------- Toast ---------- */
  function showToast(text) {
    toast.textContent = text;
    toast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.hidden = true;
    }, 1600);
  }

  /* ---------- 消息渲染 ---------- */
  var homeChatActive = false;

  function activeMessages() {
    return homeChatActive ? homeChatMessages : chatMessages;
  }

  function addMessage(role, text, animate) {
    var row = document.createElement('div');
    row.className = 'message message--' + (role === 'user' ? 'user' : 'ai');
    if (animate === false) row.style.animation = 'none';

    if (role === 'ai') {
      var avatar = document.createElement('img');
      avatar.className = 'message__avatar';
      avatar.src = avatarSrc;
      avatar.alt = '';
      row.appendChild(avatar);
    }

    var bubble = document.createElement('div');
    bubble.className = 'message__bubble';
    bubble.textContent = text;
    if (role === 'ai' && animate !== false) bubble.classList.add('message__typing');
    row.appendChild(bubble);

    activeMessages().appendChild(row);
    scrollChatToBottom();
    return bubble;
  }

  function scrollChatToBottom() {
    var el = activeMessages();
    el.scrollTop = el.scrollHeight;
  }

  function enterHomeChat() {
    if (homeChatActive) return;
    homeChatActive = true;
    topicsSection.hidden = true;
    promptBubble.hidden = true;
    if (historyLink) historyLink.hidden = true;
    homeChat.hidden = false;

    // 将固定的引导消息作为第一条消息插入消息流，随后续消息一起滚动
    var row = document.createElement('div');
    row.className = 'message message--ai';
    row.style.animation = 'none';
    var avatar = document.createElement('img');
    avatar.className = 'message__avatar';
    avatar.src = avatarSrc;
    avatar.alt = '';
    var bubble = document.createElement('div');
    bubble.className = 'message__bubble';
    bubble.textContent = '今天想聊点什么？';
    row.appendChild(avatar);
    row.appendChild(bubble);
    homeChatMessages.insertBefore(row, homeChatMessages.firstChild);
  }

  function resetHomeChat() {
    homeChatActive = false;
    homeChatMessages.innerHTML = '';
    olderIndex = OLDER_MESSAGES.length;
    homeChat.hidden = true;
    topicsSection.hidden = false;
    promptBubble.hidden = false;
    if (historyLink) historyLink.hidden = false;
  }

  function pickReply(text) {
    if (/累|疲|困|加班/.test(text)) return REPLIES[1];
    if (/睡|失眠|晚安/.test(text)) return REPLIES[4];
    if (/走|散步|街|citywalk/i.test(text)) return REPLIES[3];
    if (/治愈|难过|伤心|哭/.test(text)) return REPLIES[0];
    return REPLIES[Math.floor(Math.random() * REPLIES.length)];
  }

  /* ---------- 发送流程 ---------- */
  function sendMessage(text) {
    text = (text || '').trim();
    if (!text) return;

    if (currentView === 'home') {
      enterHomeChat();
    }

    conversation.push({ role: 'user', text: text });
    addMessage('user', text);

    var input = currentView === 'chat' ? chatInput : homeInput;
    input.value = '';
    updateSendButton(input);

    var reply = pickReply(text);
    var bubble = addMessage('ai', '');
    bubble.classList.add('message__typing');

    setTimeout(function () {
      bubble.classList.remove('message__typing');
      typeText(bubble, reply, 0);
    }, 600);
  }

  function typeText(el, text, index) {
    if (index >= text.length) {
      conversation.push({ role: 'ai', text: text });
      return;
    }
    el.textContent += text.charAt(index);
    scrollChatToBottom();
    setTimeout(function () {
      typeText(el, text, index + 1);
    }, 24);
  }

  /* ---------- 历史页 ---------- */
  function renderHistory() {
    historyList.innerHTML = '';
    HISTORY.forEach(function (item) {
      var li = document.createElement('li');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item';

      var icon = document.createElement('img');
      icon.className = 'history-item__icon';
      icon.src = avatarSrc;
      icon.alt = '';

      var body = document.createElement('span');
      body.className = 'history-item__body';
      var title = document.createElement('span');
      title.className = 'history-item__title';
      title.textContent = item.title;
      var preview = document.createElement('span');
      preview.className = 'history-item__preview';
      preview.textContent = item.preview;
      body.appendChild(title);
      body.appendChild(preview);

      var date = document.createElement('span');
      date.className = 'history-item__date';
      date.textContent = item.date;

      btn.appendChild(icon);
      btn.appendChild(body);
      btn.appendChild(date);
      btn.addEventListener('click', function () {
        openConversation(item);
      });

      li.appendChild(btn);
      historyList.appendChild(li);
    });
  }

  function openConversation(item) {
    conversation = [];
    homeChatActive = false;
    chatMessages.innerHTML = '';
    item.messages.forEach(function (m) {
      conversation.push(m);
      addMessage(m.role, m.text, false);
    });
    showView('chat');
  }

  /* ---------- 事件绑定 ---------- */
  function updateSendButton(input) {
    var composer = input.closest('.composer');
    if (!composer) return;
    var btn = composer.querySelector('.composer__send');
    if (!btn) return;
    if (input.value.trim()) {
      btn.classList.add('is-active');
    } else {
      btn.classList.remove('is-active');
    }
  }

  [homeInput, chatInput].forEach(function (input) {
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage(input.value);
      }
    });
    input.addEventListener('input', function () {
      updateSendButton(input);
    });
    updateSendButton(input);
  });

  document.querySelectorAll('[data-action]').forEach(function (el) {
    el.addEventListener('click', function () {
      var action = el.getAttribute('data-action');

      if (action === 'back') {
        if (currentView === 'home') {
          if (homeChatActive) {
            resetHomeChat();
          } else {
            showToast('已经在首页了');
          }
        } else {
          goHome();
        }
      } else if (action === 'history') {
        goHistory();
      } else if (action === 'switch') {
        currentCharacter = (currentCharacter + 1) % CHARACTERS.length;
        renderCharacter();
        showToast('已切换到 ' + CHARACTERS[currentCharacter].name);
      } else if (action === 'more') {
        showToast('更多功能开发中');
      } else if (action === 'refresh') {
        currentTopicGroup = (currentTopicGroup + 1) % TOPIC_GROUPS.length;
        renderTopics();
        if (!el.classList.contains('is-spinning')) {
          el.classList.add('is-spinning');
          setTimeout(function () {
            el.classList.remove('is-spinning');
          }, 500);
        }
      } else if (action === 'send') {
        sendMessage(homeInput.value);
      } else if (action === 'send-chat') {
        sendMessage(chatInput.value);
      }
    });
  });

  topicCards.forEach(function (card, index) {
    card.addEventListener('click', function () {
      var topic = TOPIC_GROUPS[currentTopicGroup][index];
      homeInput.value = topic.sentence;
      updateSendButton(homeInput);
      homeInput.focus();
    });
  });

  /* ---------- 下拉聊天区加载更早消息（触摸 + 鼠标） ---------- */
  var pullStartY = 0;
  var isPulling = false;
  var PULL_THRESHOLD = 60;

  function onPullStart(y) {
    if (homeChatMessages.scrollTop <= 0) {
      pullStartY = y;
      isPulling = true;
    }
  }

  function onPullMove(y) {
    if (!isPulling || !homeChatPullHint) return;
    var delta = y - pullStartY;
    if (delta > 0 && homeChatMessages.scrollTop <= 0) {
      homeChatPullHint.classList.add('is-visible');
      homeChatPullHint.textContent = delta >= PULL_THRESHOLD
        ? '↑ 释放加载更早消息' : '↓ 下拉加载更早消息';
    }
  }

  function onPullEnd(y) {
    if (!isPulling) return;
    var delta = y - pullStartY;
    if (homeChatPullHint) homeChatPullHint.classList.remove('is-visible');
    if (delta >= PULL_THRESHOLD && homeChatMessages.scrollTop <= 0) {
      loadOlderMessages();
    }
    pullStartY = 0;
    isPulling = false;
  }

  homeChatMessages.addEventListener('touchstart', function (e) {
    onPullStart(e.touches[0].clientY);
  }, { passive: true });
  homeChatMessages.addEventListener('touchmove', function (e) {
    onPullMove(e.touches[0].clientY);
  }, { passive: true });
  homeChatMessages.addEventListener('touchend', function (e) {
    onPullEnd(e.changedTouches[0].clientY);
  }, { passive: true });

  homeChatMessages.addEventListener('mousedown', function (e) {
    onPullStart(e.clientY);
  });
  homeChatMessages.addEventListener('mousemove', function (e) {
    onPullMove(e.clientY);
  });
  document.addEventListener('mouseup', function (e) {
    onPullEnd(e.clientY);
  });
})();
