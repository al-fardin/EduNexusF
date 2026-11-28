ALTER TABLE classroom_shared_message_themes DROP CONSTRAINT IF EXISTS classroom_shared_message_themes_theme_check;
ALTER TABLE classroom_shared_message_themes ADD CONSTRAINT classroom_shared_message_themes_theme_check CHECK(theme IN (
  'violet','lavender','ocean','sage','rose','midnight',
  'deep-sea','cloud-nine','midnight-clouds','blue-nebula','rose-tide','pink-pals','forest-hush','lavender-peaks',
  'little-thoughts','after-hours','study-club','neon-notes','botanical-ink','candy-hearts','coffee-break','paper-planes',
  'music-room','moon-cats','citrus-grove','tidal-sketch','sketchbook','city-lights','soft-orbits','daydream'
));
ALTER TABLE conversation_shared_message_themes DROP CONSTRAINT IF EXISTS conversation_shared_message_themes_theme_check;
ALTER TABLE conversation_shared_message_themes ADD CONSTRAINT conversation_shared_message_themes_theme_check CHECK(theme IN (
  'violet','lavender','ocean','sage','rose','midnight',
  'deep-sea','cloud-nine','midnight-clouds','blue-nebula','rose-tide','pink-pals','forest-hush','lavender-peaks',
  'little-thoughts','after-hours','study-club','neon-notes','botanical-ink','candy-hearts','coffee-break','paper-planes',
  'music-room','moon-cats','citrus-grove','tidal-sketch','sketchbook','city-lights','soft-orbits','daydream'
));
