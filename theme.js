// 저장해 둔 테마를 화면이 그려지기 전에 적용한다. 값이 없으면 기기 설정을 따른다.
(() => {
  const root = document.documentElement, dark = matchMedia('(prefers-color-scheme: dark)');
  let mode = 'system'; try { mode = localStorage.getItem('toolbox.theme') || 'system'; } catch {}
  const apply = () => { if (mode === 'system') delete root.dataset.theme; else root.dataset.theme = mode; document.querySelector('meta[name=theme-color]').content = (mode === 'system' ? dark.matches : mode === 'dark') ? '#0e0e10' : '#f7f7f8'; };
  dark.addEventListener('change', apply); apply();
  window.toolboxTheme = { get: () => mode, set: m => { mode = m; try { localStorage.setItem('toolbox.theme', m); } catch {} apply(); } };
})();
