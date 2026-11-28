const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {loadComponent}=require('./helpers/classroom-component-render.cjs');
const catalog=loadComponent('lib/chat-themes.ts',{});

test('all 30 wallpaper IDs agree across the frontend, API and database constraints',()=>{
 const ids=catalog.chatThemes.map(theme=>theme.id);assert.equal(ids.length,30);assert.equal(new Set(ids).size,30);
 const go=fs.readFileSync('../backend/internal/messaging/settings.go','utf8').split('func validTheme')[1].split('func (h *Handler) Theme')[0];
 const backend=[...go.matchAll(/"([a-z-]+)"/g)].map(match=>match[1]);assert.deepEqual([...ids].sort(),backend.sort());
 const sql=fs.readFileSync('../database/migrations/000059_chat_wallpaper_gallery.up.sql','utf8');
 const database=[...new Set([...sql.matchAll(/'([a-z-]+)'/g)].map(match=>match[1]))];assert.deepEqual([...ids].sort(),database.sort());
});

test('scene files are local WebP assets and every wallpaper renders safe decorative art',()=>{
 const {ChatWallpaper}=loadComponent('components/messaging/chat-background-art.tsx',{'@/lib/chat-themes':catalog});
 for(const theme of catalog.chatThemes){
  const html=renderToStaticMarkup(React.createElement(ChatWallpaper,{theme:theme.id}));assert.match(html,/aria-hidden="true"/);
  if(theme.image){assert.match(theme.image,/^\/chat-wallpapers\/[a-z-]+\.webp$/);const bytes=fs.readFileSync(path.join('public',theme.image));assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.ok(bytes.length<300*1024)}
  assert.doesNotMatch(html,/<script|https?:|onerror=/);
 }
 assert.equal(catalog.chatThemes.filter(theme=>theme.image).length,8);
});

test('unknown or URL-like themes fall back to a catalog theme without CSS injection',()=>{
 assert.equal(catalog.themeById('https://example.invalid/a.png').id,'violet');
 assert.equal(JSON.stringify(catalog.chatThemeStyle('url(javascript:bad)')),JSON.stringify(catalog.chatThemeStyle('violet')));
});

test('message day labels group dates using the local calendar',()=>{
 const {messageDayLabel}=loadComponent('components/messaging/message-utils.ts',{}),now=new Date(2026,10,28,10);
 assert.equal(messageDayLabel(new Date(2026,10,28,1).toISOString(),now),'Today');
 assert.equal(messageDayLabel(new Date(2026,10,27,23).toISOString(),now),'Yesterday');
 assert.notEqual(messageDayLabel(new Date(2026,10,26,12).toISOString(),now),'Yesterday');
});
