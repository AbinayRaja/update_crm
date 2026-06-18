import {UPDATE_RTU_CONVERSATION_MESSAGECOUNT} from '../../actionTypes/rtu.actions.types';

export const UpdateRtuMessageCount = (conversationId: number) => ({
  payload: conversationId,
  type: UPDATE_RTU_CONVERSATION_MESSAGECOUNT,
});
