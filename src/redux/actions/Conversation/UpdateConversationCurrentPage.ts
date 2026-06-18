import {UPDATE_CONVERSATION_CURRENT_PAGE} from '../../actionTypes/conversation.actions.types';

export const updateConversationCurrentPage = (data: number) => ({
  payload: data,
  type: UPDATE_CONVERSATION_CURRENT_PAGE,
});
