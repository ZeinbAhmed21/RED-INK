// A hash router. No history API, so the game works when it is opened from a file too.

import React, { useEffect, useState } from '../vendor/react';

// Where the player was before the current route. The room uses it so that coming back
// from her own notes is not counted as a new visit to the flat.
export let previousPath = '/';
// The path the app is showing right now, kept outside React so the hashchange listener can
// read it without closing over a stale state value.
let currentPath = typeof window !== 'undefined' ? window.location.hash.replace(/^#/, '') || '/' : '/';

export function usePath(): string {
    const read = () => window.location.hash.replace(/^#/, '') || '/';
    const [path, setPath] = useState(read);
    useEffect(() => {
        const onHash = () => {
            const next = read();
            previousPath = currentPath;
            currentPath = next;
            setPath(next);
        };
        window.addEventListener('hashchange', onHash);
        return () => window.removeEventListener('hashchange', onHash);
    }, []);
    return path;
}

export function navigate(to: string): void {
    const now = window.location.hash.replace(/^#/, '') || '/';
    if (now === to) return;
    // Recorded here, before the hash changes, so the next screen knows where it came from
    // even if it mounts before the hashchange listener runs.
    previousPath = now;
    currentPath = to;
    window.location.hash = to;
}

type RouteProps = { path: string; element: React.ReactNode };

export function Route(props: RouteProps) {
    return <>{props.element}</>;
}

export function Routes({ children }: { children: React.ReactNode }) {
    const path = usePath();
    const list = React.Children.toArray(children) as React.ReactElement<RouteProps>[];
    const exact = list.filter((c) => c.props.path === path)[0];
    const fallback = list.filter((c) => c.props.path === '*')[0];
    return <>{exact ? exact.props.element : fallback ? fallback.props.element : null}</>;
}

type LinkProps = {
    to: string;
    className?: string;
    onClick?: (e: React.MouseEvent) => void;
    children?: React.ReactNode;
    [key: string]: unknown;
};

export function Link({ to, className, onClick, children, ...rest }: LinkProps) {
    return (
        <a
            href={'#' + to}
            className={className}
            onClick={(e) => {
                e.preventDefault();
                if (onClick) onClick(e);
                navigate(to);
            }}
            {...rest}
        >
            {children}
        </a>
    );
}
