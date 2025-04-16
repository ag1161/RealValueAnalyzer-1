import { useEffect } from 'react';

/**
 * Hook to set the document title
 * @param title Title to set
 */
export function useTitle(title: string) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    
    return () => {
      document.title = previousTitle;
    };
  }, [title]);
}