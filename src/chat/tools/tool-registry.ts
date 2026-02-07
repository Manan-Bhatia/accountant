import { OllamaTool } from '../ollama.service';

export const ACCOUNT_TOOLS: OllamaTool[] = [
  {
    type: 'function',
    function: {
      name: 'create_account',
      description: 'Create a new account for tracking money (e.g., wallet, savings, bank account)',
      parameters: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Name of the account (e.g., "wallet", "savings", "checking")',
          },
          currency: {
            type: 'string',
            description: 'Currency code (e.g., "USD", "INR"). Defaults to user default currency.',
          },
        },
        required: ['name'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_accounts',
      description: 'Get all accounts for the user',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_account_balance',
      description: 'Get the current balance of a specific account',
      parameters: {
        type: 'object',
        properties: {
          account_name: {
            type: 'string',
            description: 'Name of the account to check balance',
          },
        },
        required: ['account_name'],
      },
    },
  },
];

export const TRANSACTION_TOOLS: OllamaTool[] = [
  {
    type: 'function',
    function: {
      name: 'record_expense',
      description: 'Record an expense/spending transaction. Money goes out of an account.',
      parameters: {
        type: 'object',
        properties: {
          amount: {
            type: 'number',
            description: 'Amount spent',
          },
          from_account: {
            type: 'string',
            description: 'Name of the account money is taken from',
          },
          category: {
            type: 'string',
            description: 'Category of expense (e.g., "Food", "Transport", "Entertainment")',
          },
          note: {
            type: 'string',
            description: 'Additional note or description',
          },
          date: {
            type: 'string',
            description: 'Date of transaction in ISO format (YYYY-MM-DD). Defaults to today.',
          },
        },
        required: ['amount', 'from_account'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'record_income',
      description: 'Record an income transaction. Money comes into an account.',
      parameters: {
        type: 'object',
        properties: {
          amount: {
            type: 'number',
            description: 'Amount received',
          },
          to_account: {
            type: 'string',
            description: 'Name of the account money goes into',
          },
          category: {
            type: 'string',
            description: 'Category of income (e.g., "Salary", "Freelance", "Investment")',
          },
          note: {
            type: 'string',
            description: 'Additional note or description',
          },
          date: {
            type: 'string',
            description: 'Date of transaction in ISO format (YYYY-MM-DD). Defaults to today.',
          },
        },
        required: ['amount', 'to_account'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'transfer',
      description: 'Transfer money between two accounts',
      parameters: {
        type: 'object',
        properties: {
          amount: {
            type: 'number',
            description: 'Amount to transfer',
          },
          from_account: {
            type: 'string',
            description: 'Name of the source account',
          },
          to_account: {
            type: 'string',
            description: 'Name of the destination account',
          },
          note: {
            type: 'string',
            description: 'Additional note or description',
          },
          date: {
            type: 'string',
            description: 'Date of transaction in ISO format (YYYY-MM-DD). Defaults to today.',
          },
        },
        required: ['amount', 'from_account', 'to_account'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_transactions',
      description: 'List transactions with optional filters',
      parameters: {
        type: 'object',
        properties: {
          account: {
            type: 'string',
            description: 'Filter by account name',
          },
          category: {
            type: 'string',
            description: 'Filter by category name',
          },
          from_date: {
            type: 'string',
            description: 'Filter transactions from this date (YYYY-MM-DD)',
          },
          to_date: {
            type: 'string',
            description: 'Filter transactions until this date (YYYY-MM-DD)',
          },
          limit: {
            type: 'number',
            description: 'Maximum number of transactions to return',
          },
        },
      },
    },
  },
];

export const ANALYTICS_TOOLS: OllamaTool[] = [
  {
    type: 'function',
    function: {
      name: 'get_balance_summary',
      description: 'Get total balance across all accounts',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_spending_by_category',
      description: 'Get spending breakdown by category',
      parameters: {
        type: 'object',
        properties: {
          from_date: {
            type: 'string',
            description: 'Start date for analysis (YYYY-MM-DD)',
          },
          to_date: {
            type: 'string',
            description: 'End date for analysis (YYYY-MM-DD)',
          },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_category_totals',
      description: 'Get income and expense totals by category',
      parameters: {
        type: 'object',
        properties: {
          from_date: {
            type: 'string',
            description: 'Start date for analysis (YYYY-MM-DD)',
          },
          to_date: {
            type: 'string',
            description: 'End date for analysis (YYYY-MM-DD)',
          },
        },
      },
    },
  },
];

export const RECURRING_TOOLS: OllamaTool[] = [
  {
    type: 'function',
    function: {
      name: 'create_recurring_template',
      description: 'Create a recurring transaction template that can be executed on demand',
      parameters: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Name/trigger phrase for the template (e.g., "rent", "salary")',
          },
          amount: {
            type: 'number',
            description: 'Amount for the transaction',
          },
          from_account: {
            type: 'string',
            description: 'Source account name (for expenses/transfers)',
          },
          to_account: {
            type: 'string',
            description: 'Destination account name (for income/transfers)',
          },
          category: {
            type: 'string',
            description: 'Category for the transaction',
          },
          schedule_description: {
            type: 'string',
            description: 'Human-readable schedule description (e.g., "2nd of every month")',
          },
        },
        required: ['name', 'amount'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'list_recurring_templates',
      description: 'List all recurring transaction templates',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'execute_recurring_template',
      description: 'Execute a recurring template to create a transaction',
      parameters: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Name of the recurring template to execute',
          },
        },
        required: ['name'],
      },
    },
  },
];

export const CATEGORY_TOOLS: OllamaTool[] = [
  {
    type: 'function',
    function: {
      name: 'list_categories',
      description: 'List all existing categories',
      parameters: {
        type: 'object',
        properties: {},
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'create_category',
      description: 'Create a new category',
      parameters: {
        type: 'object',
        properties: {
          name: {
            type: 'string',
            description: 'Name of the category',
          },
        },
        required: ['name'],
      },
    },
  },
];

export const ALL_TOOLS: OllamaTool[] = [
  ...ACCOUNT_TOOLS,
  ...TRANSACTION_TOOLS,
  ...ANALYTICS_TOOLS,
  ...RECURRING_TOOLS,
  ...CATEGORY_TOOLS,
];
