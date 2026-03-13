import { describe, expect, it } from 'vitest';
import { exchangeTokens } from './tokens';

describe('exchangeTokens', () => {
  it('matches the currently agreed exchange mockup tokens', () => {
    expect(exchangeTokens.colors).toMatchObject({
      accent: '#168ACD',
      accentHover: '#168ACD',
      textPrimary: '#161616',
      textMuted: '#7A7A7A',
      pageBackground: '#FFFFFF',
      surface: '#FFFFFF',
      divider: '#DBDBDB',
      border: '#DBDBDB',
      statusMuted: '#7A7A7A',
      error: '#d32f2f',
    });

    expect(exchangeTokens.typography.fontFamily).toBe('Roboto, sans-serif');
    expect(exchangeTokens.typography.label).toMatchObject({
      fontSize: '35px',
      fontWeight: 700,
      lineHeight: '35px',
    });
    expect(exchangeTokens.typography.amount.fontSize).toBe('49px');
    expect(exchangeTokens.typography.amount.lineHeight).toBe('49px');
    expect(exchangeTokens.typography.amount.fontWeight).toBe(700);
    expect(exchangeTokens.typography.percent.fontSize).toBe('14px');
    expect(exchangeTokens.typography.percent.lineHeight).toBe('14px');
    expect(exchangeTokens.typography.percent.fontWeight).toBe(600);

    expect(exchangeTokens.spacing).toMatchObject({
      fieldDividerTop: '0px',
      fieldDividerBottom: '8px',
      controlGap: '8px',
      shellPaddingX: '18px',
      shellPaddingXWide: '48px',
      shellPaddingTop: '5px',
      shellPaddingBottom: '22px',
      sectionGap: '50px',
      statusMarginTop: '12px',
    });

    expect(exchangeTokens.geometry).toMatchObject({
      percentButtonWidth: '79px',
      percentButtonHeight: '28px',
      percentButtonRadius: '12px',
      progressSegmentHeight: '28px',
      progressSegmentRadius: '12px',
      borderWidth: '1px',
      fieldBorderRadius: '0px',
      fieldPaddingX: '22px',
      fieldPaddingY: '8px',
      fieldLabelGap: '13px',
    });

    expect(exchangeTokens.breakpoints).toMatchObject({
      stackedMax: '999px',
      rowMin: '1000px',
      wideMin: '1400px',
      mockupReference: '380px',
    });
  });
});
