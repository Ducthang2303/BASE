import {
  useState,
  useCallback,
  useMemo,
  type ReactNode,
  type FC,
} from "react";
import { createPortal } from "react-dom";
import { LoadingContext } from './LoadingContext';

interface Props {
  children: ReactNode;
}

export const LoadingProvider: FC<Props> = ({ children }) => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | undefined>(undefined);

  const showLoading = useCallback((msg?: string) => {
    setLoading(true);
    setMessage(msg);
  }, []);
  const hideLoading = useCallback(() => {
    setLoading(false);
    setMessage(undefined);
  }, []);

  const loadingContextValue = useMemo(
    () => ({ showLoading, hideLoading }),
    [showLoading, hideLoading],
  );


  return (
    <LoadingContext.Provider value={loadingContextValue}>
      {children}
      {loading &&
        createPortal(
          <div className="loading-app">
            {message && <div className="loading-app-message">{message}</div>}
          </div>,
          document.body,
        )}
    </LoadingContext.Provider>
  );
};
