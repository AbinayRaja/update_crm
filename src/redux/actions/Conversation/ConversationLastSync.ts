import {CONVERSATION_LAST_SYNC_DATE} from '../../actionTypes/conversation.actions.types';

export const conversationLastSync = (data: string) => ({
  payload: data,
  type: CONVERSATION_LAST_SYNC_DATE,
});


