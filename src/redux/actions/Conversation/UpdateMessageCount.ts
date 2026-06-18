import {UPDATE_CONVERSATION_MESSAGECOUNT} from '../../actionTypes/conversation.actions.types';

export const UpdateMessageCount = (conversationId: number) => ({
  payload: conversationId,
  type: UPDATE_CONVERSATION_MESSAGECOUNT,
});
