/** A Nextcloud prompt is historical once its canonical interaction is terminal. */
export function completedNextcloudLocalPrompt(a: string): string {
  return `(${a}.kind = 'nextcloud_local_prompt'
    AND ${a}.conversation_id IS NOT NULL
    AND ${a}.status IN ('issued', 'processed', 'expired')
    AND jsonb_typeof(${a}.payload) = 'object'
    AND ${a}.payload->>'publicationId' ~ '^[0-9a-f-]{36}$'
    AND ${a}.payload->>'interactionId' ~ '^[0-9a-f-]{36}$'
    AND ${a}.payload->>'sessionGeneration' ~ '^[0-9]+$'
    AND ${a}.payload->>'expiresAt' IS NOT NULL
    AND ${a}.provider_action_id = 'nextcloud-local:prompt:' || (${a}.payload->>'publicationId')
    AND EXISTS (
      SELECT 1
      FROM issue_thread_interactions interaction
      JOIN chat_publications publication
        ON publication.id::text = ${a}.payload->>'publicationId'
       AND publication.company_id = ${a}.company_id
       AND publication.endpoint_id = ${a}.endpoint_id
       AND publication.conversation_id = ${a}.conversation_id
       AND publication.issue_id = interaction.issue_id
       AND publication.payload->>'interactionId' = interaction.id::text
      JOIN chat_conversations conversation
        ON conversation.id = ${a}.conversation_id
       AND conversation.company_id = ${a}.company_id
       AND conversation.endpoint_id = ${a}.endpoint_id
       AND conversation.issue_id = interaction.issue_id
      WHERE interaction.id::text = ${a}.payload->>'interactionId'
        AND interaction.company_id = ${a}.company_id
        AND interaction.kind IN ('ask_user_questions', 'request_confirmation')
        AND interaction.status IN ('answered', 'accepted', 'rejected', 'cancelled', 'expired')
        AND interaction.resolved_at IS NOT NULL
        AND conversation.session_generation::text = ${a}.payload->>'sessionGeneration'
        AND (
          ${a}.result IS NULL
          OR (
            ${a}.result->>'interactionId' = interaction.id::text
            AND (
              ${a}.result->>'interactionStatus' IS NULL
              OR ${a}.result->>'interactionStatus' = interaction.status
            )
          )
          OR ${a}.result->>'code' IN (
            'interaction_resolved_elsewhere',
            'interaction_resolved_by_sibling_action',
            'interaction_superseded_before_publication'
          )
        )
    ))`;
}
