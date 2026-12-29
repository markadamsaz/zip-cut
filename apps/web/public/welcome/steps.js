// Zip Cut's own steps. The look and the key step come from intro.js. src/main/zip.ts answers ask().
(async () => {
  const { el, svg, know, connected, link, keyStep } = Intro;
  // Electron puts its own words in front of an error. People only need the rest.
  const ask = (act, value = '') => window.zip(act, value).catch((e) => { throw new Error(String(e.message || e).replace(/^Error invoking remote method '[^']*': (Error: )?/, '')); });
  // The editor reads its AI settings from this same place (stores/ai-connection-store.ts). The key itself is never here.
  const SAVED = 'openreel-ai-connection', OPENROUTER = 'https://openrouter.ai/api/v1', FIRST = 'anthropic/claude-haiku-5.5';
  const chosen = () => { try { const s = JSON.parse(localStorage.getItem(SAVED)); return s?.baseUrl === OPENROUTER && s.keyFor?.baseUrl === OPENROUTER ? s.model : ''; } catch { return ''; } };
  const choose = (model) => localStorage.setItem(SAVED, JSON.stringify({ provider: 'compatible', baseUrl: OPENROUTER, model, keyFor: { provider: 'compatible', baseUrl: OPENROUTER } }));
  let state = await ask('state'), poll = 0, checked = false, asking = false;
  const refresh = async () => { const now = await ask('state'), changed = JSON.stringify(now) !== JSON.stringify(state); state = now; return changed; };
  // The intro skips a redraw while Zip is walking in, so try again once he has arrived.
  const redraw = () => { if (Intro.redraw() === false) setTimeout(redraw, 150); };
  const online = () => state.key && !!chosen();

  const brain = keyStep('Zip Cut', { has: online, open: (url) => ask('open', url),
    save: async (key) => { const problem = await ask('key', key); if (problem) throw new Error(problem); choose(chosen() || FIRST); await refresh(); } });
  Object.assign(brain, {
    title: () => (online() ? 'Zip has a brain' : 'Give Zip a brain'),
    text: () => (online() ? 'Next, pick the AI model he uses.' : 'With one, you can tell him what to change and he edits for you. You can skip this. Everything else works without it.'),
  });

  // The Mac shows its own question. Say so while it is open, and show the answer as soon as it comes.
  async function allowMic() {
    asking = true; redraw();
    try { await ask('mic'); } finally { asking = false; await refresh(); }
    if (Intro.step === 'mic') { redraw(); if (state.mic === 'on') Intro.zip('big_jump'); }
  }
  const micRow = () => el('div', { cls: 'allow' }, el('span', {}, el('b', { textContent: 'Microphone' }),
    el('small', { textContent: asking ? 'Your Mac is asking. Click Allow in its window.' : state.mic === 'off' ? 'It is off. Turn on Zip Cut in System Settings, then come back.' : 'So you can record your voice over a video' })),
    state.mic === 'on' ? el('div', { cls: 'ok' }, svg('M5 12.5l4.5 4.5L19 7.5'), 'On')
      : el('button', { cls: 'go small', type: 'button', disabled: asking, textContent: asking ? 'Waiting' : state.mic === 'off' ? 'Open Settings' : 'Allow', ariaLabel: `${state.mic === 'off' ? 'Open Settings for' : 'Allow'} Microphone`, onclick: allowMic }));

  Intro.start({
    at: state.at, still: matchMedia('(prefers-reduced-motion: reduce)').matches, moved: (id) => ask('at', id),
    steps: [
      { id: 'meet', move: 'big_jump', title: 'Meet Zip', text: 'He is your video editor. No subscription, no watermark.', next: 'Show me how' },
      { id: 'how', move: 'hop', title: 'Drop it in. Cut it. Share it.', text: 'Add your clips, trim them on the timeline, and press Export.',
        card: () => [el('div', { cls: 'card reel', ariaHidden: 'true' },
          el('div', { cls: 'track' }, el('i', { cls: 'a' }), el('i', { cls: 'b' }), el('i', { cls: 'c' }), el('u')),
          el('div', { cls: 'track words' }, el('i', { textContent: 'Your' }), el('i', { textContent: 'words' }), el('i', { textContent: 'on screen' })),
          el('div', { cls: 'track sound' }, el('i')))] },
      { id: 'promise', move: 'look_around', title: 'A quick promise', text: 'Four things to know before you start.',
        card: () => [el('div', { cls: 'card' },
          know(['Your videos and projects stay on this Mac. Mark never gets them.', 'Only use videos, music, photos and faces you have the right to use.', 'If you connect an online AI, it gets what it needs to edit, like your words, file names and sometimes still pictures from your video.', 'AI and captions make mistakes. Watch the whole video before you post it, and keep your original files.']),
          el('div', { cls: 'read' }, link('Terms of Service', () => ask('read', 'terms')), link('Privacy Policy', () => ask('read', 'privacy')))),
        !state.agreed && el('label', { cls: 'agree' }, el('input', { type: 'checkbox', checked, onchange: (e) => { checked = e.target.checked; document.querySelector('.next').disabled = !checked; } }), el('span', { textContent: 'I am 18 or older, and I agree to the Terms of Service and Privacy Policy.' }))],
        next: () => (state.agreed ? 'Next' : 'I agree'), locked: () => !state.agreed, disabled: () => !state.agreed && !checked,
        proceed: async () => { if (!state.agreed) { await ask('agree', state.version); await refresh(); } } },
      brain,
      { id: 'model', move: 'hop', absent: () => !online(), title: 'Pick any AI model', text: 'A good low-cost one is already picked. Keep it, or search every model on OpenRouter.',
        card: () => [el('div', { cls: 'card' }, modelList({ kind: 'text',
          // He edits by using tools, so only show models that can.
          load: async () => JSON.parse(await ask('models')).data.filter((m) => m.supported_parameters?.includes('tools')),
          current: async () => chosen(), choose: async (id) => choose(id), picked: () => Intro.zip('hop') }))] },
      { id: 'sent', move: 'look_around', title: 'What Zip sends, and to whom', text: () => (online() ? 'Only when you ask the AI for something.' : 'Your videos stay on this Mac.'),
        card: () => [el('div', { cls: 'card' }, el('p', { cls: 'sent', textContent: online()
          ? `What you type to AI assist goes to OpenRouter, with details of your project: clip names, timing, and the words in your captions and titles. If it needs to see a moment of your video, it gets still pictures. OpenRouter passes these to the company that runs ${chosen()}.`
          : 'You have no online AI connected, so your videos, words and projects are not sent to anyone. You can add one any time in AI assist.' }),
          el('p', { cls: 'fine', textContent: 'Captions are made on this Mac. The first time, Zip Cut downloads a free speech model from Hugging Face.' }))],
        next: 'I understand', enter: async () => { if (await refresh()) redraw(); } },
      { id: 'mic', move: 'look_around', title: () => (state.mic === 'on' ? 'Zip can record your voice' : 'Want to record your voice?'),
        text: () => (state.mic === 'on' ? '' : 'Only needed for voice-overs. Your Mac asks before any app can do this.'),
        card: () => [el('div', { cls: 'card' }, micRow(), el('p', { cls: 'fine', textContent: 'He only listens while you are recording.' }))],
        next: () => (state.mic === 'on' ? 'Next' : ''), later: 'Do this later',
        enter: () => { clearInterval(poll); poll = setInterval(async () => { if (await refresh() && Intro.step === 'mic') redraw(); }, 1000); },
        leave: () => clearInterval(poll) },
      { id: 'done', move: 'wave', title: "You're all set", text: 'Pick a shape for your video and drop in a clip.',
        card: () => [el('div', { cls: 'card' }, know(['Vertical is for TikTok, Reels and Shorts. Horizontal is for YouTube.', 'Your work saves by itself as you go.', 'Press Export at the top right when it is ready.']))], next: 'Open Zip Cut' },
    ],
    finish: () => ask('finish'),
  });
})();
