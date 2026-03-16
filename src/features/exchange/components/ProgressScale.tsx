import { useRef, useState } from 'react';
import { Box, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { exchangeTokens } from '../theme/tokens';

const percentStops = [25, 50, 75, 100] as const;

type ProgressScaleProps = {
  ariaLabel: string;
  percent: string;
  onSelectPercent: (percent: number) => void;
  onPreviewPercent?: (percent: number) => void;
  onPreviewEnd?: () => void;
  disabled?: boolean;
  animatedStop?: number | null;
  animationToken?: number;
  previewPercent?: string | null;
};

function percentFromClientX(clientX: number, rect: DOMRect | Pick<DOMRect, 'left' | 'width'>) {
  if (rect.width <= 0) {
    return 0;
  }

  const relativeX = Math.min(rect.width, Math.max(0, clientX - rect.left));
  return (relativeX / rect.width) * 100;
}

function getPointerClientX(event: {
  clientX: number;
  pageX?: number;
  screenX?: number;
  x?: number;
  nativeEvent?: {
    clientX?: number;
    pageX?: number;
    screenX?: number;
    x?: number;
  };
}): number {
  const candidates = [
    event.clientX,
    event.pageX,
    event.x,
    event.nativeEvent?.clientX,
    event.nativeEvent?.pageX,
    event.nativeEvent?.x,
    event.screenX,
    event.nativeEvent?.screenX,
  ];

  for (const candidate of candidates) {
    if (candidate !== undefined && Number.isFinite(candidate)) {
      return candidate;
    }
  }

  return 0;
}

function getScaleRectFromEventTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) {
    return null;
  }

  const scale = target.closest('[role="group"]');
  return scale?.getBoundingClientRect() ?? null;
}

function isPresetButtonTarget(target: EventTarget | null) {
  return target instanceof Element && target.closest('button') !== null;
}

export function ProgressScale({
  ariaLabel,
  percent,
  onSelectPercent,
  onPreviewPercent,
  onPreviewEnd,
  disabled = false,
  animatedStop,
  animationToken,
  previewPercent,
}: ProgressScaleProps) {
  const [localAnimatedStop, setLocalAnimatedStop] = useState<number | null>(null);
  const [localAnimationToken, setLocalAnimationToken] = useState(0);
  const [dragPercent, setDragPercent] = useState<number | null>(null);
  const [dragPointerId, setDragPointerId] = useState<number | null>(null);
  const dragPercentRef = useRef<number | null>(null);
  const dragMovedRef = useRef(false);
  const effectiveAnimatedStop = animatedStop ?? localAnimatedStop;
  const effectiveAnimationToken = animationToken ?? localAnimationToken;
  const numericPercent = dragPercent ?? Number(previewPercent ?? percent);
  const exactPercent = Number.isFinite(numericPercent)
    ? Math.min(100, Math.max(0, numericPercent))
    : 0;

  const updateDragPercent = (
    clientX: number,
    rect: DOMRect | Pick<DOMRect, 'left' | 'width'>,
  ) => {
    const nextPercent = percentFromClientX(clientX, rect);
    dragPercentRef.current = nextPercent;
    setDragPercent(nextPercent);
    onPreviewPercent?.(Math.round(nextPercent));
    return nextPercent;
  };

  const resetDragState = (shouldNotifyPreviewEnd = false) => {
    dragPercentRef.current = null;
    dragMovedRef.current = false;
    setDragPercent(null);
    setDragPointerId(null);
    if (shouldNotifyPreviewEnd) {
      onPreviewEnd?.();
    }
  };

  return (
    <Box
      data-testid="progress-scale-segments"
      sx={{
        width: '100%',
        minWidth: 0,
      }}
    >
      <ToggleButtonGroup
        value={null}
        aria-label={ariaLabel}
        onPointerDown={(event) => {
          if (disabled) {
            return;
          }

          dragMovedRef.current = false;
          setDragPointerId(event.pointerId);
        }}
        onPointerMove={(event) => {
          if (disabled || dragPointerId !== event.pointerId) {
            return;
          }

          if ('setPointerCapture' in event.currentTarget) {
            event.currentTarget.setPointerCapture(event.pointerId);
          }
          dragMovedRef.current = true;
          const rect = getScaleRectFromEventTarget(event.target) ?? event.currentTarget.getBoundingClientRect();
          updateDragPercent(getPointerClientX(event), rect);
        }}
        onPointerUp={(event) => {
          if (disabled || dragPointerId !== event.pointerId) {
            return;
          }

          const shouldCommit = dragMovedRef.current && dragPercentRef.current !== null;
          const nextPercent = dragPercentRef.current;
          resetDragState(true);

          if ('releasePointerCapture' in event.currentTarget) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }

          if (shouldCommit && nextPercent !== null) {
            onSelectPercent(Math.round(nextPercent));
          }
        }}
        onPointerCancel={(event) => {
          if (dragPointerId !== event.pointerId) {
            return;
          }

          resetDragState(true);
          if ('releasePointerCapture' in event.currentTarget) {
            event.currentTarget.releasePointerCapture(event.pointerId);
          }
        }}
        sx={{
          display: 'flex',
          gap: exchangeTokens.spacing.controlGap,
          width: '100%',
          minWidth: 0,
          '& .MuiToggleButtonGroup-grouped': {
            margin: 0,
            borderRadius: exchangeTokens.geometry.percentButtonRadius,
            border: `1px solid ${exchangeTokens.colors.border}`,
          },
          '& .MuiToggleButtonGroup-grouped:not(:first-of-type)': {
            borderLeft: `1px solid ${exchangeTokens.colors.border}`,
          },
        }}
      >
        {percentStops.map((stop, index) => {
          const segmentStart = index * 25;
          const segmentFill = Math.max(
            0,
            Math.min(100, ((exactPercent - segmentStart) / 25) * 100),
          );
          const isFilled = segmentFill > 0;
          const isFullyFilled = segmentFill === 100;
          const shouldAnimate =
            dragPercent === null && effectiveAnimationToken > 0 && effectiveAnimatedStop === stop;
          const segmentBackgroundColor = disabled
            ? exchangeTokens.colors.presetDisabledSurface
            : isFullyFilled
              ? exchangeTokens.colors.presetActiveSurface
              : exchangeTokens.colors.presetInactiveSurface;
          const segmentBorderColor = isFilled
            ? exchangeTokens.colors.presetActiveBorder
            : disabled
              ? exchangeTokens.colors.presetDisabledBorder
              : exchangeTokens.colors.presetInactiveBorder;

          return (
            <ToggleButton
              key={stop}
              value={stop}
              aria-label={`${stop}%`}
              onClick={() => {
                if (dragMovedRef.current) {
                  return;
                }
                if (animationToken === undefined) {
                  setLocalAnimatedStop(stop);
                  setLocalAnimationToken((currentToken) => currentToken + 1);
                }
                onSelectPercent(stop);
              }}
              disabled={disabled}
              sx={{
                flex: 1,
                minWidth: 0,
                height: exchangeTokens.geometry.percentButtonHeight,
                px: 0,
                position: 'relative',
                borderRadius: exchangeTokens.geometry.percentButtonRadius,
                fontFamily: exchangeTokens.typography.fontFamily,
                fontSize: exchangeTokens.typography.percent.fontSize,
                lineHeight: exchangeTokens.typography.percent.lineHeight,
                fontWeight: exchangeTokens.typography.percent.fontWeight,
                textTransform: 'none',
                color: exchangeTokens.colors.textSecondary,
                backgroundColor: segmentBackgroundColor,
                border: `1px solid ${segmentBorderColor}`,
                overflow: 'hidden',
                '&:hover': {
                  backgroundColor: segmentBackgroundColor,
                  border: `1px solid ${segmentBorderColor}`,
                },
                '&.Mui-selected': {
                  color: exchangeTokens.colors.textSecondary,
                  backgroundColor: segmentBackgroundColor,
                  border: `1px solid ${segmentBorderColor}`,
                },
                '&.Mui-selected:hover': {
                  backgroundColor: segmentBackgroundColor,
                  border: `1px solid ${segmentBorderColor}`,
                },
                '&.Mui-disabled': {
                  color: exchangeTokens.colors.textDisabled,
                  opacity: 1,
                },
              }}
            >
              <Box
                aria-hidden="true"
                data-testid={`progress-scale-fill-${stop}`}
                style={{
                  width: `${segmentFill.toFixed(2)}%`,
                  transition: shouldAnimate ? 'width 160ms ease' : 'none',
                }}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: disabled
                    ? exchangeTokens.colors.presetDisabledFill
                    : exchangeTokens.colors.presetActiveFill,
                }}
              />
              <Box
                component="span"
                aria-hidden="true"
                data-testid={`progress-scale-label-base-${stop}`}
                style={{ clipPath: `inset(0 0 0 ${segmentFill.toFixed(2)}%)` }}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 1,
                  color: disabled
                    ? exchangeTokens.colors.textDisabled
                    : exchangeTokens.colors.textSecondary,
                  pointerEvents: 'none',
                }}
              >
                {stop}%
              </Box>
              <Box
                component="span"
                aria-hidden="true"
                data-testid={`progress-scale-label-fill-${stop}`}
                style={{ clipPath: `inset(0 ${(100 - segmentFill).toFixed(2)}% 0 0)` }}
                sx={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  zIndex: 2,
                  color: exchangeTokens.colors.textOnAccent,
                  pointerEvents: 'none',
                }}
              >
                {stop}%
              </Box>
            </ToggleButton>
          );
        })}
      </ToggleButtonGroup>
    </Box>
  );
}
