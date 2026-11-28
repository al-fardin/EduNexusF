# Shared chat wallpapers and messaging layout — 2026-11-28

## Result

Messaging has 30 shared background choices: eight local image wallpapers and
22 vector pattern themes. The six existing theme IDs remain valid. The new
collection includes turquoise sea, cloud skies, night clouds, a teal nebula,
pink shoreline, cute pink characters, forest/mountain scenes, monochrome
doodles, technology symbols, stationery, botanical art, hearts and other motifs.

The background picker has category filters, name search, a chat preview and an
explicit Apply action. Previewing or cancelling does not save or notify the
other participant. Conversation overrides can return to the shared class
background. Theme changes continue to use existing membership checks, shared
database rows and realtime/polling updates.

Desktop messaging uses a class selector above the conversation list and gives
the conversation more space. Phones retain separate class/list/chat stages,
compact controls and back navigation. Messages have date dividers and shorter
time labels. The composer grows with its draft. Conversation tools and teacher
permissions remain available in collapsible sections of settings. Short mobile
viewports prioritize the gallery and Apply action over the large preview.

## Artwork and implementation

- Built-in `image_gen` generated eight original raster wallpapers using the
  supplied screenshot as visual direction. No CLI fallback or external stock
  image URLs were used.
- Optimized copies are saved in `frontend/public/chat-wallpapers/*.webp`.
  The eight images total approximately 1 MB; each is below 300 KB. Generated
  originals were retained in the tool's default generated-images directory.
- Exact prompt components, filenames and generation mode are recorded in
  `frontend/public/chat-wallpapers/artwork.json`. Concatenate its prefix, each
  asset's prompt and suffix to reproduce the complete prompt set.
- Vector drawings live in `chat-background-art.tsx`; theme labels, safe asset
  paths and paired light/dark colors live in `lib/chat-themes.ts`.
- Migration `000059_chat_wallpaper_gallery` expands both shared-theme check
  constraints without changing existing selections or message content. It was
  applied transactionally to the local original and isolated test databases.
  Its down migration maps expanded choices to Violet before restoring the old
  allowlist. Normal deployments must apply migration 59 with the new API/UI.
- The local API was rebuilt/restarted on 8080. Frontend remains on 3000.

## Verification

- Frontend lint, TypeScript and all 129 tests passed; production build generated
  all 32 static pages and existing dynamic routes.
- Full messaging integration tests and `go vet` passed against the separate
  `edunexus_features` database. Tests saved/read every wallpaper across both
  participants for class and conversation scopes. Unauthorized users and
  arbitrary URL-like themes remain rejected; existing permissions, attachments,
  reactions and conversation tests passed.
- Catalog tests check agreement between frontend IDs, API allowlist and SQL
  constraints, local WebP files, safe rendering/fallback and day grouping.
- Chrome checks in both themes covered 30 choices, category/search filtering,
  preview without mutation, Cancel, Apply, inheritance reset, growing composer,
  mobile back navigation and 320/390/820/1440-pixel layouts. No horizontal page
  overflow or client runtime errors occurred.
- Additional 390 × 560 checks verified visible wallpaper choices, reachable
  Apply controls and accessible teacher permissions. All eight local image
  assets loaded. Screenshots were visually inspected.
- Browser UI checks used intercepted fixture API responses so real messages,
  class selections and wallpaper preferences were not edited by QA. Shared
  persistence/authorization was verified separately against the real test DB.
  Physical Android APK testing was not performed in this change.

## Use

Open Messages, select a class/conversation and choose the palette icon. Select a
background, inspect the preview and choose **Apply background**. Use **Use class
background** to remove a conversation-specific override.
