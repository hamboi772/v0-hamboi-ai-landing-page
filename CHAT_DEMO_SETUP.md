# Chat Demo setup

The Chat Demo uses the signed-in Supabase account for saved conversation identity. Saved conversations are isolated by row-level security; the API does not accept a browser-supplied user ID.

## Enable saved conversations

In the Supabase SQL Editor, run `scripts/004_saved_chat_conversations.sql` once. This creates the private conversation table and its per-user RLS policy. The existing AI provider environment variables continue to power response generation.

The current Chat Demo signs in through the existing wellness auth gate. Email confirmation must be completed before sign-in if confirmation is enabled for the project.

## Behavior

- Conversations are saved after each assistant response.
- New titles are based on the first user message and can be renamed.
- Account display name and assistant nickname are stored in Supabase user metadata.
- Guests and existing mobile/voice chat callers can still use the voice-chat generation endpoint, but only authenticated Chat Demo conversations are persisted.
