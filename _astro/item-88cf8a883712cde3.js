
  (() => {
    const requested = new URLSearchParams(location.search).get('theme');
    let choice;
    try {
      if (requested === 'light' || requested === 'dark') localStorage.setItem('theme', requested);
      choice = localStorage.getItem('theme');
    } catch {}
    if (requested === 'light' || requested === 'dark') choice = requested;
    document.documentElement.dataset.theme = choice === 'light' || choice === 'dark'
      ? choice : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  })();
