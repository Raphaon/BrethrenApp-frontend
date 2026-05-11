import { useState, useCallback } from 'react';

interface ConfirmState {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}

const defaultState: ConfirmState = {
  open: false,
  title: '',
  message: '',
  onConfirm: () => undefined,
};

export function useConfirm() {
  const [state, setState] = useState<ConfirmState>(defaultState);

  const confirm = useCallback(
    (opts: Omit<ConfirmState, 'open'>) => {
      setState({ ...opts, open: true });
    },
    []
  );

  const handleClose = useCallback(() => setState((s) => ({ ...s, open: false })), []);

  const handleConfirm = useCallback(() => {
    state.onConfirm();
    setState((s) => ({ ...s, open: false }));
  }, [state]);

  return { confirmState: state, confirm, handleClose, handleConfirm };
}
