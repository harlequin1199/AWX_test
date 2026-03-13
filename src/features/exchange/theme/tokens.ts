export const exchangeTokens = {
  colors: {
    accent: '#0EA5E9',
    accentHover: '#0095DA',
    textPrimary: '#1F2937',
    textMuted: '#6B7280',
    pageBackground: '#FFFFFF',
    surface: '#FFFFFF',
    divider: '#E5E7EB',
    border: '#D1D5DB',
    statusMuted: 'rgba(31, 41, 55, 0.58)',
    error: '#B83A3A',
  },
  typography: {
    fontFamily: 'Inter, system-ui, sans-serif',
    label: {
      fontSize: '28px',
      fontWeight: 600,
      lineHeight: 1.1,
    },
    amount: {
      fontSize: '42px',
      fontWeight: 700,
      lineHeight: 1,
    },
    percent: {
      fontSize: '15px',
      fontWeight: 500,
      lineHeight: 1,
    },
  },
  spacing: {
    fieldDividerTop: '16px',
    fieldDividerBottom: '12px',
    controlGap: '8px',
    shellPaddingX: '20px',
    shellPaddingTop: '24px',
    shellPaddingBottom: '24px',
    sectionGap: '48px',
    statusMarginTop: '12px',
  },
  geometry: {
    percentButtonWidth: '76px',
    percentButtonHeight: '36px',
    percentButtonRadius: '18px',
  },
  states: {
    disabledOpacity: 0.82,
  },
} as const;
