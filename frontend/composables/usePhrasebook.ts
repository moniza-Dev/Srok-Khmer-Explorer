export function usePhrasebook() {
  const open = useState<boolean>('phrasebook-open', () => false);

  return {
    open,
    openPhrasebook: () => {
      open.value = true;
    },
    closePhrasebook: () => {
      open.value = false;
    },
  };
}
