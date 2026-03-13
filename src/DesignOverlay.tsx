import { useEffect, useState } from 'react';
import { Box, Button, Paper, Slider, Stack, Typography } from '@mui/material';

const defaultOpacity = 0.5;
const overlayShortcutKey = 'o';

export function DesignOverlay() {
  const [isVisible, setIsVisible] = useState(true);
  const [opacity, setOpacity] = useState(defaultOpacity);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isToggleShortcut =
        event.ctrlKey && event.shiftKey && event.key.toLowerCase() === overlayShortcutKey;

      if (!isToggleShortcut) {
        return;
      }

      event.preventDefault();
      setIsVisible((currentValue) => !currentValue);
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <>
      {isVisible && (
        <Box
          component="img"
          alt="Design overlay"
          src="/maket.png"
          sx={{
            position: 'fixed',
            top: 0,
            left: 0,
            width: '380px',
            height: 'auto',
            opacity,
            pointerEvents: 'none',
            zIndex: 9999,
          }}
        />
      )}

      <Paper
        data-testid="design-overlay-panel"
        elevation={3}
        sx={{
          position: 'fixed',
          bottom: 12,
          right: 12,
          zIndex: 10000,
          px: 1.5,
          py: 1,
        }}
      >
        <Stack spacing={1.5} sx={{ minWidth: 200 }}>
          <Button
            variant="contained"
            size="small"
            onClick={() => setIsVisible((currentValue) => !currentValue)}
          >
            {isVisible ? 'Hide overlay' : 'Show overlay'}
          </Button>

          <Stack spacing={0.5}>
            <Typography variant="caption" component="label" id="design-overlay-opacity-label">
              Overlay opacity
            </Typography>
            <Slider
              aria-labelledby="design-overlay-opacity-label"
              aria-label="Overlay opacity"
              min={0}
              max={1}
              step={0.01}
              value={opacity}
              onChange={(_, nextValue) => {
                setOpacity(Array.isArray(nextValue) ? nextValue[0] ?? defaultOpacity : nextValue);
              }}
            />
          </Stack>
        </Stack>
      </Paper>
    </>
  );
}
