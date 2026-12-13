import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Markdown, { type MarkdownStyleMap } from '@ronradtke/react-native-markdown-display';

import { Colors, Fonts, Radius, Spacing } from '@/constants/theme';

interface ChatBubbleProps {
  text: string;
  isUser: boolean;
}

export function ChatBubble({ text, isUser }: ChatBubbleProps) {
  return (
    <View style={[styles.row, isUser ? styles.rowUser : styles.rowAi]}>
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleAi]}>
        {isUser ? (
          <Text style={styles.text}>{text}</Text>
        ) : (
          <Markdown style={markdownStyles}>
            {text}
          </Markdown>
        )}
      </View>
    </View>
  );
}

const markdownStyles: MarkdownStyleMap = {
  body: {
    color: Colors.text,
    fontFamily: Fonts.regular,
    fontSize: 15,
    lineHeight: 21,
    flexShrink: 1,
  },
  paragraph: {
    marginTop: 0,
    marginBottom: Spacing.sm,
    flexWrap: 'wrap',
  },
  heading1: {
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontWeight: 'bold',
    fontSize: 21,
    lineHeight: 27,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  heading2: {
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontWeight: 'bold',
    fontSize: 19,
    lineHeight: 25,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  heading3: {
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontWeight: 'bold',
    fontSize: 17,
    lineHeight: 23,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  heading4: {
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontWeight: 'bold',
    fontSize: 16,
    lineHeight: 22,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  heading5: {
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontWeight: 'bold',
    fontSize: 15,
    lineHeight: 21,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  heading6: {
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontWeight: 'bold',
    fontSize: 15,
    lineHeight: 21,
    marginTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  strong: {
    color: Colors.text,
    fontFamily: Fonts.bold,
    fontWeight: 'bold',
  },
  em: {
    color: Colors.text,
    fontStyle: 'italic',
  },
  link: {
    color: Colors.green,
    textDecorationLine: 'underline',
  },
  code_inline: {
    color: Colors.text,
    backgroundColor: Colors.bg,
    fontFamily: Fonts.mono,
    fontSize: 14,
    paddingHorizontal: 4,
    borderRadius: 4,
  },
  code_block: {
    color: Colors.text,
    backgroundColor: Colors.bg,
    fontFamily: Fonts.mono,
    fontSize: 13,
    lineHeight: 19,
  },
  fence: {
    borderColor: Colors.line,
    borderWidth: 1,
    borderRadius: Radius.input,
    marginVertical: Spacing.xs,
    overflow: 'hidden',
  },
  fence_header: {
    backgroundColor: Colors.bg,
    borderBottomColor: Colors.line,
  },
  fence_code: {
    backgroundColor: Colors.bg,
    padding: Spacing.sm,
  },
  fence_token: {
    fontFamily: Fonts.mono,
    fontSize: 13,
    lineHeight: 19,
  },
  bullet_list: {
    marginVertical: Spacing.xs,
  },
  ordered_list: {
    marginVertical: Spacing.xs,
  },
  list_item: {
    marginVertical: 2,
  },
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    marginBottom: Spacing.sm,
  },
  rowUser: {
    justifyContent: 'flex-end',
  },
  rowAi: {
    justifyContent: 'flex-start',
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    borderRadius: Radius.card,
  },
  bubbleUser: {
    backgroundColor: '#E8E8E7',
  },
  bubbleAi: {
    backgroundColor: Colors.card,
  },
  text: {
    fontFamily: Fonts.regular,
    fontSize: 15,
    color: Colors.text,
    lineHeight: 21,
  },
});
