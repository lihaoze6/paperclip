import { and, eq } from "drizzle-orm";
import { chatActions, chatConversations, chatEndpoints, chatPublications, issueThreadInteractions, issues, type Db } from "@paperclipai/db";
import type { AskUserQuestionsAnswer, AskUserQuestionsInteraction, AskUserQuestionsQuestion, IssueThreadInteraction } from "@paperclipai/shared";
import { issueThreadInteractionService } from "../../issue-thread-interactions.js";
import { nativeChatConfirmation } from "../../chat-interaction-publications.js";
import { validateNativeQuestionResponseInput } from "../../native-runtime/native-question-bridge.js";
import { logActivity } from "../../activity-log.js";
import { forbidden, unprocessable } from "../../../errors.js";
import type { createChatInboundAuthority } from "../inbound/authorization.js";
import type { ChatSdkMessageCallbackEvent } from "../../chat-sdk-runtime.js";
import type { RuntimeContext } from "../runtime-types.js";
import type { questionResponseDeliveryService } from "../../question-response-delivery.js";
import type { PublicationTransportInput } from "../publications/types.js";
import { NextcloudLocalAdapter } from "./adapter.js";

export function parseNextcloudAnswer(question: AskUserQuestionsQuestion, input: string, textOnly = false): AskUserQuestionsAnswer {
  const value = input.trim();
  if (value === "skip") return { questionId: question.id, optionIds: [] };
  if (textOnly || question.options.length === 0) return { questionId: question.id, optionIds: [], otherText: input };
  const parts = question.selectionMode === "multi" ? value.split(",").map(part => part.trim()) : [value];
  const selected = parts.map(part => /^\d+$/.test(part) ? question.options[Number(part) - 1]
    : question.options.find(option => option.id === part || option.label === part));
  if (selected.every(option => option && !option.freeText)) return { questionId: question.id, optionIds: selected.map(option => option!.id) };
  const custom = question.options.find(option => option.freeText);
  if (custom || question.allowOther) return { questionId: question.id, optionIds: custom ? [custom.id] : [], otherText: input };
  throw unprocessable("Choose an option number or label shown in the prompt");
}

/** Provider text controls are correlated with an issued, actually published prompt. */
export async function publishNextcloudLocalInteraction(db: Db, input: PublicationTransportInput, adapter: NextcloudLocalAdapter, text: string) {
  if (!input.payload.interactionId) return adapter.publish(input.conversation.externalThreadId, text, input.publication.id);
  const interaction = (await issueThreadInteractionService(db).listForIssue(input.publication.issueId)).find(row => row.id === input.payload.interactionId);
  if (!interaction || interaction.status !== "pending" || (interaction.kind !== "ask_user_questions" && !nativeChatConfirmation(interaction)))
    return adapter.publish(input.conversation.externalThreadId, text, input.publication.id);
  const reference = input.publication.id;
  const expiresAt = new Date(Date.now() + 24 * 60 * 60_000).toISOString();
  const actionIssued = await db.transaction(async (tx) => {
    const [lockedConversation] = await tx.select({
      id: chatConversations.id,
      sessionGeneration: chatConversations.sessionGeneration,
    })
      .from(chatConversations)
      .where(and(
        eq(chatConversations.id, input.conversation.id),
        eq(chatConversations.companyId, input.endpoint.companyId),
        eq(chatConversations.endpointId, input.endpoint.id),
      ))
      .for("update");
    if (!lockedConversation || lockedConversation.sessionGeneration !== input.conversation.sessionGeneration) return false;
    const [locked] = await tx.select({ id: issueThreadInteractions.id, status: issueThreadInteractions.status })
      .from(issueThreadInteractions)
      .where(and(
        eq(issueThreadInteractions.id, interaction.id),
        eq(issueThreadInteractions.companyId, input.endpoint.companyId),
        eq(issueThreadInteractions.issueId, input.publication.issueId),
      ))
      .for("update");
    if (!locked || locked.status !== "pending") return false;
    await tx.insert(chatActions).values({ companyId: input.endpoint.companyId, endpointId: input.endpoint.id, conversationId: input.conversation.id,
      kind: "nextcloud_local_prompt", providerActionId: `nextcloud-local:prompt:${reference}`, status: "issued",
      payload: { version: 1, interactionId: interaction.id, publicationId: reference, sessionGeneration: input.conversation.sessionGeneration, expiresAt },
    }).onConflictDoNothing();
    return true;
  });
  if (!actionIssued) return adapter.publish(input.conversation.externalThreadId, text, input.publication.id);
  if (interaction.kind === "ask_user_questions") {
    const questions = interaction.payload.questions;
    text = `${interaction.payload.title ?? "Questions"}\n\n${questions.map((question, index) => {
      const options = question.options.map((option, i) => `${i + 1}. ${option.label}`).join("\n");
      return `${index + 1}. ${question.prompt}${question.helpText ? `\n${question.helpText}` : ""}${options ? `\n${options}` : ""}\n/answer ${reference}.${index + 1} <answer>`;
    }).join("\n\n")}\n\nUse comma-separated option numbers for multiple choices, or write a custom answer when offered.${questions.length > 1 ? `\nSave each answer, then send /submit ${reference}` : ""}`;
  } else text = `${text}\n\n/answer ${reference} accept\n/answer ${reference} reject <reason>`;
  return adapter.publish(input.conversation.externalThreadId, text, input.publication.id);
}

type Authority = ReturnType<typeof createChatInboundAuthority>;
export function createNextcloudLocalInteractions(db: Db, options: Pick<Authority, "ensurePrincipal" | "requireCurrentExternalActionAuthorization"> & {
  questionResponses: Pick<ReturnType<typeof questionResponseDeliveryService>, "deliver">;
}) {
  return async function handle(event: ChatSdkMessageCallbackEvent, context: RuntimeContext): Promise<boolean> {
    const command = /^\/(answer|submit)\s+([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})(?:\.(\d+))?(?:\s+([\s\S]+))?$/i.exec(event.message.text.trim());
    if (!command) return /^\/(answer|submit)\b/i.test(event.message.text.trim());
    if (event.message.author.isMe || event.message.author.isBot || event.message.author.isSystem) return true;
    const adapter = context.endpointRuntime?.getProviderAdapter();
    if (!(adapter instanceof NextcloudLocalAdapter)) throw new Error("nextcloud-local interaction runtime unavailable");
    const [publication] = await db.select().from(chatPublications).where(and(eq(chatPublications.id, command[2]), eq(chatPublications.endpointId, event.endpointId), eq(chatPublications.state, "published")));
    if (!publication) return true;
    const [conversation] = await db.select().from(chatConversations).where(and(eq(chatConversations.companyId, publication.companyId), eq(chatConversations.id, publication.conversationId), eq(chatConversations.endpointId, event.endpointId)));
    if (!conversation || conversation.externalThreadId !== event.thread.id || !["active", "waiting"].includes(conversation.state)) return true;
    const [action] = await db.select().from(chatActions).where(and(eq(chatActions.companyId, publication.companyId), eq(chatActions.endpointId, event.endpointId), eq(chatActions.providerActionId, `nextcloud-local:prompt:${command[2]}`), eq(chatActions.status, "issued")));
    if (!action || action.payload.sessionGeneration !== conversation.sessionGeneration || Date.parse(String(action.payload.expiresAt)) <= Date.now()
      || event.message.metadata.dateSent.getTime() < action.createdAt.getTime()) return true;
    const [endpoint] = await db.select().from(chatEndpoints).where(and(eq(chatEndpoints.companyId, publication.companyId), eq(chatEndpoints.id, event.endpointId)));
    if (!endpoint || endpoint.provider !== "nextcloud-local") return true;
    const principal = await options.ensurePrincipal(endpoint, event.message.author, event.message.raw);
    if (!principal.userId || principal.linkedDenied) return true;
    const userId = principal.userId;
    const authorize = async (tx: Parameters<Authority["requireCurrentExternalActionAuthorization"]>[0]) => {
      await options.requireCurrentExternalActionAuthorization(tx, { endpointId: endpoint.id, conversationId: conversation.id, expectedUserId: userId, principalId: principal.principal.id, runtimeContext: context });
      const [current] = await tx.select().from(chatConversations).where(eq(chatConversations.id, conversation.id));
      if (current?.sessionGeneration !== action.payload.sessionGeneration) throw forbidden("nextcloud-local task generation changed");
    };
    const service = issueThreadInteractionService(db);
    const interaction = (await service.listForIssue(publication.issueId)).find(row => row.id === action.payload.interactionId && row.status === "pending");
    const [issue] = await db.select().from(issues).where(and(eq(issues.companyId, endpoint.companyId), eq(issues.id, publication.issueId)));
    if (!interaction || !issue) return true;
    const mutation = {
      beforeResolveInTransaction: authorize,
      afterResolveInTransaction: async (tx: Parameters<typeof authorize>[0], resolved: IssueThreadInteraction) => {
        const claimed = await tx.update(chatActions).set({ status: "processed", principalId: principal.principal.id,
          result: { interactionId: resolved.id, interactionStatus: resolved.status }, updatedAt: new Date() })
          .where(and(eq(chatActions.id, action.id), eq(chatActions.status, "issued"))).returning({ id: chatActions.id });
        if (!claimed.length) throw forbidden("nextcloud-local prompt is already resolved");
        await logActivity(tx as unknown as Db, { companyId: endpoint.companyId, actorType: "user", actorId: userId,
          action: "issue.thread_interaction_answered", entityType: "issue", entityId: issue.id,
          details: { source: "external_chat", provider: "nextcloud-local", interactionId: interaction.id, endpointId: endpoint.id, conversationId: conversation.id } });
      },
    };
    try {
      if (interaction.kind === "ask_user_questions") {
        const draftKey = `draft:${action.id}:${principal.principal.id}`;
        let draft = await adapter.state.read<Record<string, AskUserQuestionsAnswer>>(draftKey) ?? {};
        if (command[1].toLowerCase() === "answer") {
          const question = interaction.payload.questions[Number(command[3] ?? "1") - 1];
          if (!question || command[4] === undefined) throw unprocessable("Specify a question number and answer");
          const textOnly = interaction.payload.questionSet?.questions.find(row => row.id === question.id)?.answerMode === "text";
          const answer = parseNextcloudAnswer(question, command[4], textOnly);
          await db.transaction(authorize);
          draft = await adapter.state.update<Record<string, AskUserQuestionsAnswer>>(draftKey, current => ({ ...current, [question.id]: answer }));
          if (interaction.payload.questions.length > 1) {
            await adapter.publish(event.thread.id, `Answer saved. Send /submit ${command[2]} when all answers are ready.`, `notice:${event.message.id}`);
            return true;
          }
        }
        const answers = Object.values(draft);
        await validateNativeQuestionResponseInput(interaction as AskUserQuestionsInteraction, { answers });
        const answered = await service.answerQuestions(issue, interaction.id, { answers }, { userId }, mutation);
        await options.questionResponses.deliver(answered.id);
      } else if (nativeChatConfirmation(interaction) && command[1].toLowerCase() === "answer") {
        const decision = /^(accept|reject)(?:\s+([\s\S]+))?$/i.exec(command[4] ?? "");
        if (!decision) throw unprocessable("Reply accept or reject followed by a reason");
        if (decision[1].toLowerCase() === "accept") await service.acceptInteraction(issue, interaction.id, {}, { userId }, mutation);
        else await service.rejectInteraction(issue, interaction.id, { reason: decision[2] }, { userId }, mutation);
      }
    } catch (error) {
      if (error && typeof error === "object" && "status" in error && [403, 404, 409].includes(Number(error.status))) return true;
      if (error && typeof error === "object" && "status" in error && [400, 422].includes(Number(error.status))) {
        await adapter.publish(event.thread.id, `Answer was not submitted. Check the question and answer format, then retry /answer ${command[2]}.`, `notice:${event.message.id}`);
        return true;
      }
      throw error;
    }
    return true;
  };
}
