// Added to every game by build.py: the strip back to the home page, and a link on copied results.
{
  const css = document.createElement('style');
  css.textContent = `html{height:calc(100% - 40px)!important;margin-top:40px!important}
#dgbar{position:fixed;inset:0 0 auto;height:40px;z-index:50;background:#14371f;display:flex}
#dgbar a{display:flex;align-items:center;padding:0 16px;color:#fbf3dc;font:700 19px/1 Rokkitt,Rockwell,Georgia,serif;text-decoration:none;letter-spacing:0}
#dgbar a:hover{text-decoration:underline}#dgbar a:focus-visible{outline:3px solid #ffc83d;outline-offset:-4px}`;
  const font = document.createElement('link'); font.rel = 'stylesheet'; font.href = 'https://fonts.googleapis.com/css2?family=Rokkitt:wght@700&display=swap';
  document.head.append(font, css);
  const bar = document.createElement('nav'); bar.id = 'dgbar';
  bar.innerHTML = '<a href="../">← Try Again Tomorrow</a>';
  document.body.prepend(bar);
  // Results that carry no link get this game's address, so a friend can tap through.
  const cb = navigator.clipboard;
  if (cb && cb.writeText) {
    const copy = cb.writeText.bind(cb), here = location.origin + location.pathname;
    try { cb.writeText = t => copy(/https?:\/\//.test(t) ? t : t + '\n' + here); } catch (e) {}
  }
}
