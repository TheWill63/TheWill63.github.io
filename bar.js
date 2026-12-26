// Added to every game by build.py: the button back to the home page, and a link on copied results.
{
  const css = document.createElement('style');
  css.textContent = `#dgbar{position:fixed;left:env(safe-area-inset-left,0px);top:env(safe-area-inset-top,0px);z-index:50}
#dgbar a{display:flex;align-items:center;height:34px;min-width:40px;justify-content:center;box-sizing:border-box;color:#fbf3dc;background:#14371f;border-radius:0 0 8px 0;font:700 17px/1 Rokkitt,Rockwell,Georgia,serif;text-decoration:none;letter-spacing:0;white-space:nowrap}
#dgbar svg{width:18px;height:18px;flex:none}#dgbar span{display:none}
#dgbar a:focus-visible{outline:3px solid #ffc83d;outline-offset:-3px}
@media(hover:hover){#dgbar a:hover,#dgbar a:focus-visible{padding:0 12px 0 9px;gap:7px}#dgbar a:hover span,#dgbar a:focus-visible span{display:inline}}`;
  // Room beside the button for what each game keeps in that corner.
  const room = {
    'daily-dodge': ':root{--corner:48px}#dgbar a{border-radius:0;font:400 24px/1 "Jersey 10",sans-serif}#dgbar svg{display:none}#dgbar a::before{content:"";width:2px;height:2px;margin:-14px 14px 0 0;color:#fbf3dc;box-shadow:'
      + ['8 0', '6 2', '8 2', '4 4', '6 4', '8 4', '10 4', '12 4', '14 4', '2 6', '4 6', '6 6', '8 6', '10 6', '12 6', '14 6', '4 8', '6 8', '8 8', '10 8', '12 8', '14 8', '6 10', '8 10', '8 12'].map(q => q.replace(' ', 'px ') + 'px').join() + '}',
    'beast-of-the-day': '@media(max-width:700px){header{padding-left:50px!important}}',
    'here-lies': '#hud{left:52px!important}',
    'long-walk': 'header{padding-left:52px!important}',
    'chemle': '@media(max-width:1270px){header{padding-left:48px!important}}',
  };
  css.textContent += room[location.pathname.split('/').filter(Boolean).pop()] || '';
  const font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Rokkitt:wght@700&display=swap';
  document.head.append(font, css);
  const bar = document.createElement('nav'); bar.id = 'dgbar';
  bar.innerHTML = '<a href="../" aria-label="Back to Try Again Tomorrow" title="Try Again Tomorrow"><svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="square" aria-hidden="true"><path d="M15 9H4M8.5 4 3.5 9l5 5"/></svg><span>Try Again Tomorrow</span></a>';
  document.body.prepend(bar);
  // Results that carry no link get this game's address, so a friend can tap through.
  const cb = navigator.clipboard;
  if (cb && cb.writeText) {
    const copy = cb.writeText.bind(cb), here = location.origin + location.pathname;
    try { cb.writeText = t => copy(/https?:\/\//.test(t) ? t : t + '\n' + here); } catch (e) {}
  }
}
