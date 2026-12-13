import { Category, Transaction } from '@/context/ExpenseContext';

export interface ParsedExpense {
  amount: number;
  category: Category;
  description: string;
}

export interface AssistantReply {
  text: string;
  confirmExpense?: ParsedExpense;
}

export interface AssistantContextData {
  transactions: Transaction[];
  totalExpenses: number;
  remainingBudget: number;
  totalBudget: number;
}

const CATEGORY_KEYWORDS: Record<Category, string[]> = {
  Food: ['food', 'dinner', 'lunch', 'breakfast', 'coffee', 'snack', 'tea', 'meal', 'restaurant', 'pizza'],
  Travel: ['travel', 'cab', 'uber', 'ola', 'metro', 'bus', 'train', 'flight', 'fuel', 'petrol', 'auto'],
  Shopping: ['shopping', 'clothes', 'shoes', 'sneakers', 'amazon', 'flipkart', 'mall', 'shirt'],
  Entertainment: ['movie', 'netflix', 'spotify', 'game', 'concert', 'cinema', 'popcorn'],
  Recharge: ['recharge', 'mobile', 'data', 'plan', 'wifi', 'broadband', 'jio', 'airtel'],
  Bills: ['bill', 'electricity', 'water', 'rent', 'gas', 'emi', 'insurance'],
};

function detectCategory(text: string): Category {
  const lower = text.toLowerCase();
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS) as [Category, string[]][]) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return category;
    }
  }
  return 'Food';
}

function extractDescription(text: string): string {
  const forMatch = text.match(/\bfor\s+([a-zA-Z0-9\s]+)$/i);
  if (forMatch && forMatch[1]) {
    const clean = forMatch[1].trim();
    return clean.charAt(0).toUpperCase() + clean.slice(1);
  }
  return 'Expense';
}

/**
 * Phase 1 local assistant interface.
 * Designed behind askAssistant() so a real LLM backend can replace it later.
 */
export async function askAssistant(
  message: string,
  data: AssistantContextData
): Promise<AssistantReply> {
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  // 1. Check if user wants to add an expense (e.g. "Add ₹500 for dinner")
  const amountMatch = trimmed.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d+)?)/i);
  if (
    amountMatch &&
    (lower.includes('add') || lower.includes('spent') || lower.includes('paid') || lower.includes('for'))
  ) {
    const amount = Number(amountMatch[1]);
    if (amount > 0) {
      const category = detectCategory(trimmed);
      const description = extractDescription(trimmed);
      return {
        text: `Got it! Please confirm this expense:`,
        confirmExpense: { amount, category, description },
      };
    }
  }

  // 2. "How much did I spend this month?"
  if (lower.includes('spend') || lower.includes('spent')) {
    const catTotals: Partial<Record<Category, number>> = {};
    for (const tx of data.transactions) {
      if (tx.type === 'expense') {
        catTotals[tx.category] = (catTotals[tx.category] ?? 0) + tx.amount;
      }
    }
    const breakdown = Object.entries(catTotals)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cat, amt]) => `${cat}: ₹${amt.toLocaleString('en-IN')}`)
      .join(' • ');

    return {
      text: `You've spent ₹${data.totalExpenses.toLocaleString('en-IN')} this month.${
        breakdown ? `\nTop categories: ${breakdown}` : ''
      }`,
    };
  }

  // 3. "Show my remaining budget."
  if (lower.includes('budget') || lower.includes('remaining')) {
    if (data.remainingBudget >= 0) {
      return {
        text: `You have ₹${data.remainingBudget.toLocaleString('en-IN')} remaining out of your ₹${data.totalBudget.toLocaleString('en-IN')} monthly budget.`,
      };
    }
    return {
      text: `You've exceeded your ₹${data.totalBudget.toLocaleString('en-IN')} budget by ₹${Math.abs(
        data.remainingBudget
      ).toLocaleString('en-IN')}.`,
    };
  }

  // 4. "What is my highest expense?"
  if (lower.includes('highest') || lower.includes('biggest')) {
    const expenses = data.transactions.filter((t) => t.type === 'expense');
    if (expenses.length === 0) {
      return { text: 'You have no expenses recorded yet.' };
    }
    const highest = expenses.reduce((max, t) => (t.amount > max.amount ? t : max), expenses[0]);
    return {
      text: `Your highest expense is "${highest.title}" (${highest.category}) for ₹${highest.amount.toLocaleString('en-IN')}.`,
    };
  }

  // 5. "Show my recent transactions."
  if (lower.includes('recent') || lower.includes('transactions')) {
    const recent = data.transactions.slice(0, 4);
    if (recent.length === 0) {
      return { text: 'No recent transactions found.' };
    }
    const lines = recent
      .map(
        (t) =>
          `• ${t.title} (${t.category}): ${t.type === 'income' ? '+' : '-'}₹${t.amount.toLocaleString('en-IN')}`
      )
      .join('\n');
    return { text: `Here are your recent transactions:\n${lines}` };
  }

  return {
    text: `I can help you log expenses (e.g. "Add ₹500 for dinner") or answer questions about your spending, budget, and recent transactions.`,
  };
}
