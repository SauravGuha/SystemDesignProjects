export interface ConversationResponse {
  id: string;
  conversationType: string;
  name: string;
  createdAt: string;
  createdBy: string;
  directConversationUser1Id: string;
  directConversationUser2Id: string;
  conversationMemberResponses: ConversationMemberResponse[];
}

export interface ConversationMemberResponse {
  userId: string;
  joinedAt: string;
  leftAt: string;
}

export interface Message {
  id: string;
  senderId: string;
  clientMessageId: string;
  content: string;
  createdAt: string;
}
