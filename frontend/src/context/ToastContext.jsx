import { useCallback, useMemo, useRef, useState } from "react";

import { ToastContext } from "./toast-context";

let nextId = 0;

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const timers = useRef(new Map());

    const dismiss = useCallback((id) => {
        setToasts((current) => current.filter((toast) => toast.id !== id));

        const timer = timers.current.get(id);
        if (timer) {
            clearTimeout(timer);
            timers.current.delete(id);
        }
    }, []);

    const showToast = useCallback(
        (message, { type = "success", duration = 4000 } = {}) => {
            const id = ++nextId;

            setToasts((current) => [...current, { id, message, type }]);

            const timer = setTimeout(() => {
                setToasts((current) => current.filter((toast) => toast.id !== id));
                timers.current.delete(id);
            }, duration);

            timers.current.set(id, timer);

            return id;
        },
        []
    );

    const value = useMemo(
        () => ({ toasts, showToast, dismiss }),
        [toasts, showToast, dismiss]
    );

    return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export default ToastProvider;
