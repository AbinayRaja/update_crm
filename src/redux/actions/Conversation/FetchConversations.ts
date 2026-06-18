import {
  FETCH_CONVERSATION_COMPLETED,
  FETCH_CONVERSATION_ERROR,
  FETCH_CONVERSATION_STARTED,
} from '../../actionTypes/conversation.actions.types';

export const fetchConversationStart = () => ({
  type: FETCH_CONVERSATION_STARTED,
});

export const fetchConversationSuccess = (data: any) => ({
  payload: data,
  type: FETCH_CONVERSATION_COMPLETED,
});

export const fetchConversationFailure = () => ({
  type: FETCH_CONVERSATION_ERROR,
});



