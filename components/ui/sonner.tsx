'use client';

import { useTheme } from 'next-themes';
import { Toaster as Sonner } from 'sonner';

import { useIsDesktop } from '@/hooks/useIsDesktop';

type ToasterProps = React.ComponentProps<typeof Sonner>;

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = 'system' } = useTheme();
  const isDesktop = useIsDesktop();

  return (
    <Sonner
      theme={theme as ToasterProps['theme']}
      className="toaster group"
      // The bottom of a phone's screen has the tab bar and the main button of every dialog.
      position={isDesktop ? 'bottom-right' : 'top-center'}
      toastOptions={{
        classNames: {
          toast:
            'group toast group-[.toaster]:rounded-xl group-[.toaster]:bg-popover group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg',
          description: 'group-[.toast]:text-muted-foreground',
          actionButton:
            'group-[.toast]:bg-primary group-[.toast]:text-primary-foreground',
          cancelButton:
            'group-[.toast]:bg-muted group-[.toast]:text-muted-foreground',
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
