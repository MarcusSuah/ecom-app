import { router } from '@inertiajs/react';
import type { Method, RequestPayload } from '@inertiajs/core';
import { toast } from 'sonner';

type Options = {
    method?: Method;
    data?: RequestPayload;
    loading: string;
    error?: string;
};

const classNames = {
    toast: 'border shadow-lg',

    loading:
        'border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-200',

    error: 'border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200',
};

/**
 * Sends a request with a loading toast. On success the loading toast goes
 * away and the controller's flashed status message is shown in its place;
 * on failure the loading toast turns into the error.
 */
export function promiseAction(
    url: string,
    { method = 'post', data = {}, loading, error }: Options,
) {
    const toastId = toast.loading(loading, { classNames });

    const promise = new Promise<void>((resolve, reject) => {
        router.visit(url, {
            method,
            data,
            preserveScroll: true,

            onSuccess: () => {
                toast.dismiss(toastId);
                resolve();
            },

            onError: (errors: Record<string, string>) => {
                toast.error(errors?.user ?? error ?? 'Something went wrong.', {
                    id: toastId,
                    classNames,
                });
                reject(errors);
            },
        });
    });

    // The toast reports failures, so callers need not handle the rejection.
    promise.catch(() => undefined);

    return promise;
}
