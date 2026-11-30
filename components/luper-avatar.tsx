'use client';

import { useAuiState } from '@assistant-ui/react';
import { LuperAvatarArt } from './luper-avatar-art';

export function LuperAvatar({ size = 44, interactive = false }: { size?: number; interactive?: boolean }) {
  const mood = useAuiState(state => {
    const last = state.thread.messages.at(-1);
    if (state.thread.isRunning) {
      const hasReply = last?.role === 'assistant' && last.content.some(part => part.type === 'text' && part.text.trim());
      return hasReply ? 'replying' : 'thinking';
    }
    if (state.composer.text.trim()) return 'typing';
    if (last?.role === 'assistant' && last.status.type === 'incomplete' && last.status.reason === 'error') return 'error';
    return 'idle';
  });
  return <LuperAvatarArt size={size} interactive={interactive} mood={mood}/>;
}
