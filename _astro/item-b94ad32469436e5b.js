
  (() => {
    const requested = new URLSearchParams(location.search).get('theme');
    let choice;
    try {
      choice = localStorage.getItem('theme');
    } catch {}
    if (['light', 'dark', 'system'].includes(requested)) {
      choice = requested;
      try {
        if (choice === 'system') localStorage.removeItem('theme');
        else localStorage.setItem('theme', choice);
      } catch {}
    }
    const root = document.documentElement;
    const mode = choice === 'light' || choice === 'dark' ? choice : 'system';
    root.dataset.themeMode = mode;
    root.dataset.theme = mode === 'system'
      ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode;
  })();
