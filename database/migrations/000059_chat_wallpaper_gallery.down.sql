-- Preserve the shared preference row when rolling back an expanded wallpaper.
UPDATE classroom_shared_message_themes SET theme='violet' WHERE theme NOT IN ('violet','lavender','ocean','sage','rose','midnight');
UPDATE conversation_shared_message_themes SET theme='violet' WHERE theme NOT IN ('violet','lavender','ocean','sage','rose','midnight');
ALTER TABLE classroom_shared_message_themes DROP CONSTRAINT classroom_shared_message_themes_theme_check;
ALTER TABLE classroom_shared_message_themes ADD CONSTRAINT classroom_shared_message_themes_theme_check CHECK(theme IN ('violet','lavender','ocean','sage','rose','midnight'));
ALTER TABLE conversation_shared_message_themes DROP CONSTRAINT conversation_shared_message_themes_theme_check;
ALTER TABLE conversation_shared_message_themes ADD CONSTRAINT conversation_shared_message_themes_theme_check CHECK(theme IN ('violet','lavender','ocean','sage','rose','midnight'));
