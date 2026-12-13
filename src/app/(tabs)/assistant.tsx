
import * as SecureStore from 'expo-secure-store';

import React, { useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ActivityIndicator,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Mic, Send } from 'lucide-react-native';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';
import { ChatBubble } from '@/components/ChatBubble';
import { useExpenses } from '@/context/ExpenseContext';

import {
  sendChatMessage,
  getChatHistory,
  type ChatHistoryCursor,
} from '@/services/assistant';

interface ChatMessage {
  id: string;
  text: string;
  isUser: boolean;
}

const SUGGESTIONS = [
  'How much did I spend this month?',
  'Add ₹500 for food.',
  'Show my remaining budget.',
  'What is my highest expense?',
  'Show my recent transactions.',
];

export default function AssistantScreen() {
  const { refreshDashboard, refreshBudgets } = useExpenses();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      text: "Hi! I'm your SmartExp AI assistant. How can I help you?",
      isUser: false,
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);

  // Pagination states
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);

  const [nextCursor, setNextCursor] =
    useState<ChatHistoryCursor | null>(null);

  // Refs
  const listRef = useRef<FlatList<ChatMessage>>(null);
  const idCounterRef = useRef(0);

  const loadingOlderRef = useRef(false);
  const shouldScrollToBottomRef = useRef(false);

  const userStartedScrollingRef = useRef(false);

  // Initial history loading
  useEffect(() => {
    const loadChatHistory = async () => {
      try {
        const token = await SecureStore.getItemAsync('access_token');

        if (!token) {
          throw new Error('Please login again.');
        }

        const history = await getChatHistory(token);

        // console.log(
        //   'INITIAL HISTORY RESPONSE:',
        //   JSON.stringify(history, null, 2)
        // );

        // console.log('NEXT CURSOR:', history.next_cursor);

        const formattedMessages: ChatMessage[] =
          history.messages.map((message) => ({
            id: String(message.id),
            text: message.content ?? '',
            isUser: message.role.toUpperCase() === 'USER',
          }));

        setHasMore(history.has_more);
        setNextCursor(history.next_cursor);

        shouldScrollToBottomRef.current = true;

        setMessages(
          formattedMessages.length > 0
            ? formattedMessages
            : [
                {
                  id: 'welcome',
                  text: "Hi! I'm your SmartExp AI assistant. How can I help you?",
                  isUser: false,
                },
              ]
        );
      } catch (error) {
        console.log('Chat History Error:', error);
      } finally {
        setHistoryLoading(false);
      }
    };

    loadChatHistory();
  }, []);

  // Load older messages
  const loadOlderMessages = async () => {
    if (
      !hasMore ||
      !nextCursor ||
      loadingOlderRef.current ||
      historyLoading
    ) {
      return;
    }

    loadingOlderRef.current = true;
    setLoadingOlder(true);

    try {
      const token = await SecureStore.getItemAsync('access_token');

      if (!token) {
        throw new Error('Please login again.');
      }

      const history = await getChatHistory(token, nextCursor);

      // console.log('CURSOR BEFORE API CALL:', nextCursor);

      // if (
      //   !nextCursor?.before_created_at ||
      //   !Number.isInteger(nextCursor?.before_id)
      // ) {
      //   console.log('Invalid cursor. Skipping API request.');
      //   return;
      // }

      const olderMessages: ChatMessage[] =
        history.messages.map((message) => ({
          id: String(message.id),
          text: message.content ?? '',
          isUser: message.role.toUpperCase() === 'USER',
        }));

      setMessages((previous) => {
        const existingIds = new Set(
          previous.map((message) => message.id)
        );

        const uniqueOlderMessages = olderMessages.filter(
          (message) => !existingIds.has(message.id)
        );

        return [...uniqueOlderMessages, ...previous];
      });

      setHasMore(history.has_more);
      setNextCursor(history.next_cursor);
    } catch (error) {
      console.log('Older Messages Error:', error);
    } finally {
      loadingOlderRef.current = false;
      setLoadingOlder(false);
    }
  };

  // Send message
  const sendMessage = async (textToSend?: string) => {
    const query = (textToSend ?? input).trim();

    if (!query || loading || historyLoading) return;

    setInput('');

    const userMsg: ChatMessage = {
      id: `u-${++idCounterRef.current}`,
      text: query,
      isUser: true,
    };

    shouldScrollToBottomRef.current = true;
    setMessages((prev) => [...prev, userMsg]);

    setLoading(true);

    try {
      const token = await SecureStore.getItemAsync('access_token');

      if (!token) {
        throw new Error('Please login again.');
      }

      const data = await sendChatMessage(token, {
        message: query,
      });

      const aiMsg: ChatMessage = {
        id: `a-${++idCounterRef.current}`,
        text: data.reply,
        isUser: false,
      };

      shouldScrollToBottomRef.current = true;
      setMessages((prev) => [...prev, aiMsg]);

      const actions = Array.isArray(data.actions) ? data.actions : [];
      const expenseAdded = actions.includes('add_expense');
      const incomeAdded = actions.includes('add_income');
      const budgetChanged =
        actions.includes('set_budget') ||
        actions.includes('update_budget') ||
        actions.includes('delete_budget');

      // Refresh expense analytics and transactions after successful transaction tools.
      if (expenseAdded || incomeAdded) {
        await refreshDashboard('Monthly');
      }

      // Expense creation affects budget status; budget tools affect budget definitions.
      // Refresh once after the backend reports the corresponding successful actions.
      if (expenseAdded || budgetChanged) {
        await refreshBudgets();
      }
    } catch (error) {
      const errorMsg: ChatMessage = {
        id: `a-${++idCounterRef.current}`,
        text:
          error instanceof Error
            ? error.message
            : 'Unable to connect to the assistant.',
        isUser: false,
      };

      shouldScrollToBottomRef.current = true;
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <View style={styles.header}>
          <Text style={styles.title}>SmartExp Assistant</Text>
        </View>

        {historyLoading ? (
          <View style={styles.historyLoading}>
            <ActivityIndicator
              size="large"
              color={Colors.green}
            />
            <Text style={styles.historyLoadingText}>
              Loading your conversations...
            </Text>
          </View>
        ) : (
          <>
            {loadingOlder && (
              <View style={styles.loadingOlder}>
                <ActivityIndicator color={Colors.green} size="small" />
              </View>
            )}

            <FlatList
              ref={listRef}
              data={messages}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.chatContent}
              showsVerticalScrollIndicator={false}

              maintainVisibleContentPosition={{
                minIndexForVisible: 0,
              }}

              onScrollBeginDrag={() => {
                userStartedScrollingRef.current = true;
              }}

              onScroll={({ nativeEvent }) => {
                if (
                  userStartedScrollingRef.current &&
                  nativeEvent.contentOffset.y <= 50
                ) {
                  loadOlderMessages();
                }
              }}

              onContentSizeChange={() => {
                if (shouldScrollToBottomRef.current) {
                  requestAnimationFrame(() => {
                    listRef.current?.scrollToEnd({
                      animated: false,
                    });

                    shouldScrollToBottomRef.current = false;
                  });
                }
              }}

              initialNumToRender={20}
              maxToRenderPerBatch={10}
              windowSize={7}

              renderItem={({ item }) => (
                <ChatBubble
                  text={item.text}
                  isUser={item.isUser}
                />
              )}
            />
          </>
        )}

        {loading && (
          <View style={styles.loading}>
            <ActivityIndicator color={Colors.green} />
            <Text style={styles.loadingText}>Thinking...</Text>
          </View>
        )}

        <View style={styles.suggestionsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.suggestionsRow}
          >
            {SUGGESTIONS.map((s) => (
              <Pressable
                key={s}
                style={styles.chip}
                disabled={loading || historyLoading}
                onPress={() => sendMessage(s)}
              >
                <Text style={styles.chipText}>{s}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            placeholder="Ask or add an expense..."
            placeholderTextColor={Colors.dim}
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => sendMessage()}
            returnKeyType="send"
            editable={!loading && !historyLoading}
          />

          <Pressable
            style={styles.micBtn}
            accessibilityLabel="Voice input placeholder"
          >
            <Mic size={20} color={Colors.dim} />
          </Pressable>

          <Pressable
            style={styles.sendBtn}
            disabled={loading || historyLoading}
            onPress={() => sendMessage()}
          >
            <Send size={18} color={Colors.bg} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.bg,
  },
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.line,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 20,
    color: Colors.text,
  },
  chatContent: {
    padding: Spacing.md,
    paddingBottom: Spacing.sm,
  },
  loading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
  },
  loadingText: {
    color: Colors.dim,
    fontSize: 13,
  },
  loadingOlder: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  suggestionsWrap: {
    paddingVertical: 6,
  },
  suggestionsRow: {
    paddingHorizontal: Spacing.md,
    gap: 8,
  },
  chip: {
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    borderRadius: Radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    color: Colors.dim,
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.line,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: Radius.input,
    borderWidth: 1,
    borderColor: Colors.line,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.text,
  },
  micBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  historyLoading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  historyLoadingText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    color: Colors.dim,
  },
});
